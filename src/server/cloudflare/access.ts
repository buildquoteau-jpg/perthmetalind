import { headers } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'

export interface CloudflareAccessUser {
  email: string | null
  authenticatedViaAccess: boolean
}

const DEFAULT_TEAM_DOMAIN = 'https://super-band-416b.cloudflareaccess.com'
const DEFAULT_POLICY_AUD = '0207f8ff151630055d880b55db5969f8f5f753cbfa95da22e4cfff1f31a6099f'

interface JwkKey extends JsonWebKey {
  kid?: string
}

interface JwksCacheEntry {
  keys: JwkKey[]
  fetchedAt: number
}

const JWKS_TTL_MS = 10 * 60 * 1000
let jwksCache: JwksCacheEntry | null = null

function getAccessConfig() {
  const teamDomain = (process.env.CF_ACCESS_TEAM_DOMAIN || DEFAULT_TEAM_DOMAIN).replace(/\/+$/, '')
  const policyAud = (process.env.CF_ACCESS_AUD || DEFAULT_POLICY_AUD).trim()
  return { teamDomain, policyAud }
}

function base64UrlToBytes(input: string): Uint8Array {
  const normalized = input.replace(/-/g, '+').replace(/_/g, '/')
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4)
  const binary = atob(padded)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes
}

function decodeBase64UrlJson<T>(segment: string): T | null {
  try {
    const text = new TextDecoder().decode(base64UrlToBytes(segment))
    return JSON.parse(text) as T
  } catch {
    return null
  }
}

async function getJwksKeys(teamDomain: string, forceRefresh = false): Promise<JwkKey[]> {
  const now = Date.now()
  if (!forceRefresh && jwksCache && now - jwksCache.fetchedAt < JWKS_TTL_MS) {
    return jwksCache.keys
  }
  const res = await fetch(`${teamDomain}/cdn-cgi/access/certs`, {
    headers: { Accept: 'application/json' },
  })
  if (!res.ok) {
    throw new Error(`Failed to fetch Cloudflare Access JWKS (${res.status})`)
  }
  const data = (await res.json()) as { keys?: JwkKey[] }
  const keys = Array.isArray(data?.keys) ? data.keys : []
  jwksCache = { keys, fetchedAt: now }
  return keys
}

export async function verifyCloudflareAccessJwt(
  token: string
): Promise<{ valid: boolean; email: string | null }> {
  if (!token) return { valid: false, email: null }
  const parts = token.split('.')
  if (parts.length !== 3) return { valid: false, email: null }

  const [headerB64, payloadB64, sigB64] = parts
  const header = decodeBase64UrlJson<{ alg?: string; kid?: string }>(headerB64)
  const payload = decodeBase64UrlJson<{
    iss?: string
    aud?: string | string[]
    exp?: number
    nbf?: number
    email?: string
  }>(payloadB64)

  if (!header || !payload || header.alg !== 'RS256' || !header.kid) {
    return { valid: false, email: null }
  }

  const { teamDomain, policyAud } = getAccessConfig()
  const iss = typeof payload.iss === 'string' ? payload.iss.replace(/\/+$/, '') : ''
  if (iss !== teamDomain) {
    return { valid: false, email: null }
  }

  const audList = Array.isArray(payload.aud)
    ? payload.aud
    : typeof payload.aud === 'string'
      ? [payload.aud]
      : []
  if (policyAud && !audList.includes(policyAud)) {
    return { valid: false, email: null }
  }

  const nowSec = Math.floor(Date.now() / 1000)
  if (typeof payload.exp !== 'number' || payload.exp <= nowSec) {
    return { valid: false, email: null }
  }
  if (typeof payload.nbf === 'number' && payload.nbf > nowSec + 60) {
    return { valid: false, email: null }
  }

  try {
    let keys = await getJwksKeys(teamDomain, false)
    let jwk = keys.find((k) => k.kid === header.kid)
    if (!jwk) {
      keys = await getJwksKeys(teamDomain, true)
      jwk = keys.find((k) => k.kid === header.kid)
    }
    if (!jwk) return { valid: false, email: null }

    const cryptoKey = await crypto.subtle.importKey(
      'jwk',
      jwk,
      { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
      false,
      ['verify']
    )

    const signingInput = new TextEncoder().encode(`${headerB64}.${payloadB64}`)
    const signature = base64UrlToBytes(sigB64)
    const verified = await crypto.subtle.verify(
      'RSASSA-PKCS1-v1_5',
      cryptoKey,
      signature.buffer as ArrayBuffer,
      signingInput
    )

    if (!verified) return { valid: false, email: null }
    return {
      valid: true,
      email: typeof payload.email === 'string' ? payload.email : null,
    }
  } catch (err) {
    console.error('Cloudflare Access JWT verification error:', err)
    return { valid: false, email: null }
  }
}

export type AdminAccessResult =
  | { ok: true; email: string | null }
  | { ok: false; response: NextResponse }

/**
 * Protects admin-only API routes using Cloudflare Access cryptographic JWT verification.
 * Accepts either the `Cf-Access-Jwt-Assertion` header or the domain-wide `CF_Authorization` cookie
 * set when David or Melia signs in at `/admin`.
 */
export async function requireAdminAccess(req: NextRequest): Promise<AdminAccessResult> {
  const host = (req.nextUrl.hostname || '').toLowerCase()
  if (process.env.NODE_ENV !== 'production' && (host === 'localhost' || host === '127.0.0.1')) {
    return { ok: true, email: 'local-dev@hoodee.com.au' }
  }

  const token =
    req.headers.get('cf-access-jwt-assertion') ||
    req.cookies.get('CF_Authorization')?.value ||
    ''

  const verified = await verifyCloudflareAccessJwt(token)
  if (!verified.valid) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Unauthorized — please sign in at /admin first.' },
        { status: 401, headers: { 'Cache-Control': 'no-store' } }
      ),
    }
  }

  return { ok: true, email: verified.email }
}

/**
 * Reads the verified user email injected by Cloudflare Access (Zero Trust)
 * when `/admin` is protected by an Access Application ($0 free up to 50 users).
 */
export async function getCloudflareAccessUser(): Promise<CloudflareAccessUser> {
  try {
    const h = await headers()
    const email = h.get('cf-access-authenticated-user-email')
    return {
      email: email || null,
      authenticatedViaAccess: Boolean(email),
    }
  } catch {
    return { email: null, authenticatedViaAccess: false }
  }
}

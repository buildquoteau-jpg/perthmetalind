import { headers } from 'next/headers'

export interface CloudflareAccessUser {
  email: string | null
  authenticatedViaAccess: boolean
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

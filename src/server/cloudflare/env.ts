import { getCloudflareContext } from '@opennextjs/cloudflare'

/**
 * Safely reads runtime Variables and Secrets on BOTH Cloudflare Workers
 * (`getCloudflareContext().env`) and Node.js / local dev (`process.env`).
 */
export async function getServerEnv(name: string): Promise<string | undefined> {
  try {
    const ctx = await getCloudflareContext({ async: true })
    const env = ctx?.env as unknown as Record<string, unknown> | undefined
    const cfVal = env?.[name]
    if (typeof cfVal === 'string' && cfVal.trim().length > 0) {
      return cfVal.trim()
    }
  } catch {
    // Running outside Cloudflare Workers (e.g. local Node dev)
  }
  const nodeVal = process.env[name]
  return typeof nodeVal === 'string' && nodeVal.trim().length > 0 ? nodeVal.trim() : undefined
}

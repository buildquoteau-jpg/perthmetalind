import { getCloudflareContext } from '@opennextjs/cloudflare'

export interface D1PreparedStatementLike {
  bind(...values: unknown[]): D1PreparedStatementLike
  first<T = Record<string, unknown>>(colName?: string): Promise<T | null>
  all<T = Record<string, unknown>>(): Promise<{ results?: T[]; success: boolean }>
  run(): Promise<{ success: boolean; meta?: { changes?: number } }>
}

export interface D1DatabaseLike {
  prepare(query: string): D1PreparedStatementLike
  batch<T = unknown>(statements: D1PreparedStatementLike[]): Promise<T[]>
  exec(query: string): Promise<unknown>
}

interface CloudflareEnvLike {
  DB?: D1DatabaseLike
}

let tablesInitialized = false

/**
 * Safely retrieves the Cloudflare D1 `DB` binding when running inside
 * Cloudflare Workers / Wrangler (via @opennextjs/cloudflare).
 * Returns null in standard Node dev / Vercel preview so local fallback works seamlessly.
 */
export async function getD1Database(): Promise<D1DatabaseLike | null> {
  try {
    const ctx = await getCloudflareContext({ async: true })
    const env = ctx?.env as CloudflareEnvLike | undefined
    const db = env?.DB ?? null
    if (!db) return null

    if (!tablesInitialized) {
      await ensureD1Tables(db)
      tablesInitialized = true
    }
    return db
  } catch {
    return null
  }
}

async function ensureD1Tables(db: D1DatabaseLike): Promise<void> {
  await db.batch([
    db.prepare(`
      CREATE TABLE IF NOT EXISTS projects (
        id TEXT PRIMARY KEY,
        reference_code TEXT NOT NULL UNIQUE,
        client_name TEXT NOT NULL,
        company_name TEXT,
        email TEXT,
        phone TEXT,
        whatsapp_number TEXT,
        site_address TEXT,
        suburb_state TEXT NOT NULL DEFAULT 'Perth, WA',
        postcode TEXT,
        lead_source TEXT NOT NULL DEFAULT 'website_enquiry',
        enquiry_type TEXT NOT NULL DEFAULT 'homeowner_retail',
        status TEXT NOT NULL DEFAULT 'new_enquiry',
        priority TEXT NOT NULL DEFAULT 'normal',
        window_count INTEGER NOT NULL DEFAULT 1,
        profile_summary TEXT NOT NULL DEFAULT '',
        finish_summary TEXT NOT NULL DEFAULT '',
        estimated_total_aud INTEGER NOT NULL DEFAULT 0,
        deposit_paid_aud INTEGER NOT NULL DEFAULT 0,
        stripe_checkout_session_id TEXT,
        xero_invoice_id TEXT,
        next_action TEXT NOT NULL DEFAULT '',
        next_action_due TEXT,
        enquiry_date TEXT NOT NULL,
        quote_sent_date TEXT,
        deposit_paid_date TEXT,
        shop_drawings_due TEXT,
        fabrication_due TEXT,
        powder_coat_due TEXT,
        target_dispatch_date TEXT,
        last_contacted_at TEXT,
        referred_by TEXT,
        notes TEXT,
        attachments_json TEXT NOT NULL DEFAULT '[]',
        messages_json TEXT NOT NULL DEFAULT '[]',
        activity_log_json TEXT NOT NULL DEFAULT '[]',
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      )
    `),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_projects_status ON projects(status)`),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_projects_created_at ON projects(created_at DESC)`),
    db.prepare(`
      CREATE TABLE IF NOT EXISTS cms_config (
        id TEXT PRIMARY KEY,
        config_json TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        updated_by TEXT NOT NULL DEFAULT 'David / Melia'
      )
    `),
    db.prepare(`
      CREATE TABLE IF NOT EXISTS analytics_events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        event_type TEXT NOT NULL,
        path TEXT NOT NULL,
        device_type TEXT,
        meta_json TEXT NOT NULL DEFAULT '{}',
        created_at TEXT NOT NULL
      )
    `),
    db.prepare(`CREATE INDEX IF NOT EXISTS idx_analytics_created_at ON analytics_events(created_at DESC)`),
    db.prepare(`
      CREATE TABLE IF NOT EXISTS app_meta (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      )
    `),
  ])
}

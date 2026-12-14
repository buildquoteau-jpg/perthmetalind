-- ============================================================================
-- HOODEE (hoodee.com.au) — CLOUDFLARE D1 (SQLite) PRODUCTION SCHEMA
-- Included at $0 extra inside Cloudflare Workers Paid ($5 USD / ~A$7.50/mo)
-- 30-day automatic Time Travel point-in-time backups built in!
--
-- Apply locally:  npx wrangler d1 migrations apply hoodee-db --local
-- Apply to prod:  npx wrangler d1 migrations apply hoodee-db --remote
-- ============================================================================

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
);

CREATE INDEX IF NOT EXISTS idx_projects_status ON projects(status);
CREATE INDEX IF NOT EXISTS idx_projects_source ON projects(lead_source);
CREATE INDEX IF NOT EXISTS idx_projects_created_at ON projects(created_at DESC);

CREATE TABLE IF NOT EXISTS cms_config (
  id TEXT PRIMARY KEY,
  config_json TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  updated_by TEXT NOT NULL DEFAULT 'David / Melia'
);

CREATE TABLE IF NOT EXISTS analytics_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event_type TEXT NOT NULL,
  path TEXT NOT NULL,
  device_type TEXT,
  meta_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_analytics_created_at ON analytics_events(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_event_type ON analytics_events(event_type);

CREATE TABLE IF NOT EXISTS app_meta (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

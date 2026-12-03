-- =============================================================================
-- HOODEE (hoodee.com.au) — PRODUCTION POSTGRES SCHEMA (SUPABASE · SYDNEY)
-- Perth Metal Industries · ABN 43 695 924 095
-- Follows Supabase Postgres Best Practices:
--   * RLS enabled on every public table
--   * Role checks use app_metadata (NEVER user_metadata) & TO authenticated
--   * UPDATE policies enforce both USING and WITH CHECK
--   * Proper indexes on status, source, dates, and foreign keys
--   * Views use security_invoker = true
-- =============================================================================

-- 1. PROJECTS & LEADS CRM (David's Project Cards)
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique,
  client_name text not null,
  company_name text,
  email text,
  phone text,
  whatsapp_number text,
  suburb_state text not null default 'Perth, WA',
  postcode text,

  -- Classification & Funnel Tracking
  lead_source text not null check (
    lead_source in (
      '3d_estimator',
      'whatsapp',
      'website_enquiry',
      'architect_referral',
      'builder_referral',
      'phone_direct',
      'google_seo',
      'instagram_social'
    )
  ),
  enquiry_type text not null check (
    enquiry_type in (
      'homeowner_retail',
      'custom_architectural',
      'wa_builder_modular',
      'commercial_multires',
      'sample_box_trade'
    )
  ),
  status text not null default 'new_enquiry' check (
    status in (
      'new_enquiry',
      'shop_drawings',
      'quote_sent',
      'deposit_paid',
      'fabrication',
      'powder_coating',
      'ready_dispatch',
      'completed',
      'on_hold',
      'lost'
    )
  ),
  priority text not null default 'normal' check (priority in ('low', 'normal', 'high', 'urgent')),

  -- Hood Summary & Financials (stored in cents AUD for exact accounting)
  window_count integer not null default 1 check (window_count >= 0),
  profile_summary text,
  finish_summary text,
  estimated_total_cents bigint not null default 0 check (estimated_total_cents >= 0),
  deposit_paid_cents bigint not null default 0 check (deposit_paid_cents >= 0),
  stripe_checkout_session_id text,
  xero_invoice_id text,

  -- Next Action & Production Timeline Dates
  next_action text not null default 'Review enquiry & call/WhatsApp client',
  next_action_due date,
  enquiry_date date not null default current_date,
  quote_sent_date date,
  deposit_paid_date date,
  shop_drawings_due date,      -- 2-3 days
  fabrication_due date,        -- +2 weeks
  powder_coat_due date,        -- +1-2 weeks
  target_dispatch_date date,
  last_contacted_at timestamptz,

  -- Referrer / Architect / Builder attribution, attachments (photos/quote PDFs) & WhatsApp/Email thread
  referred_by text,
  notes text,
  attachments jsonb not null default '[]'::jsonb,
  messages jsonb not null default '[]'::jsonb,
  private_r2_keys jsonb not null default '[]'::jsonb,
  activity_log jsonb not null default '[]'::jsonb,

  -- Optional owner link for future B2B Builder / Trade Portal logins
  trade_user_id uuid references auth.users (id) on delete set null,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_projects_status on public.projects (status);
create index if not exists idx_projects_lead_source on public.projects (lead_source);
create index if not exists idx_projects_enquiry_type on public.projects (enquiry_type);
create index if not exists idx_projects_created_at on public.projects (created_at desc);
create index if not exists idx_projects_trade_user on public.projects (trade_user_id) where trade_user_id is not null;

alter table public.projects enable row level security;

create policy "Admins full select on projects"
  on public.projects for select
  to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admins insert projects"
  on public.projects for insert
  to authenticated
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admins update projects"
  on public.projects for update
  to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admins delete projects"
  on public.projects for delete
  to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Future Builder / Trade Portal: trade users can read ONLY their own projects
create policy "Trade users read own projects"
  on public.projects for select
  to authenticated
  using ((select auth.uid()) = trade_user_id);


-- 2. QUOTES & MULTI-WINDOW SCHEDULES (Authoritative Server-Verified Snapshots)
create table if not exists public.quotes (
  id uuid primary key default gen_random_uuid(),
  project_id uuid references public.projects (id) on delete cascade,
  share_token text not null unique,
  profile_code text not null,
  finish_code text not null,
  flange_type text not null,
  front_edge text not null,
  windows_json jsonb not null default '[]'::jsonb,
  subtotal_ex_gst_cents bigint not null check (subtotal_ex_gst_cents >= 0),
  freight_ex_gst_cents bigint not null default 0 check (freight_ex_gst_cents >= 0),
  gst_cents bigint not null check (gst_cents >= 0),
  total_inc_gst_cents bigint not null check (total_inc_gst_cents >= 0),
  deposit_50_cents bigint not null check (deposit_50_cents >= 0),
  pdf_r2_key text,
  po_r2_key text,
  created_at timestamptz not null default now()
);

create index if not exists idx_quotes_project_id on public.quotes (project_id);
create index if not exists idx_quotes_created_at on public.quotes (created_at desc);

alter table public.quotes enable row level security;

create policy "Admins manage quotes"
  on public.quotes for all
  to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');


-- 3. FIRST-PARTY WEBSITE ANALYTICS EVENTS (Feeds David's Analytics Tab)
create table if not exists public.analytics_events (
  id bigint generated always as identity primary key,
  session_id text not null,
  event_type text not null check (
    event_type in (
      'page_view',
      'estimator_open',
      'profile_select',
      'finish_select',
      'taper_toggle',
      'blade_6mm_toggle',
      'sun_calc_run',
      'dwg_download',
      'whatsapp_click',
      'quote_submitted',
      'checkout_started'
    )
  ),
  path text not null,
  referrer text,
  utm_source text,
  device_type text not null default 'desktop' check (device_type in ('desktop', 'mobile', 'tablet')),
  meta jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_analytics_created_at on public.analytics_events (created_at desc);
create index if not exists idx_analytics_event_type on public.analytics_events (event_type, created_at desc);

alter table public.analytics_events enable row level security;

-- Public visitors can insert anonymous telemetry events; ONLY admins can read analytics
create policy "Public insert analytics events"
  on public.analytics_events for insert
  to anon, authenticated
  with check (true);

create policy "Admins read analytics events"
  on public.analytics_events for select
  to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');


-- 4. LIVE CLICK-TO-EDIT CMS CONTENT (Draft / Publish + Rollback History)
create table if not exists public.cms_content (
  key text primary key,
  draft_json jsonb not null default '{}'::jsonb,
  published_json jsonb not null default '{}'::jsonb,
  updated_by text,
  published_at timestamptz,
  updated_at timestamptz not null default now()
);

alter table public.cms_content enable row level security;

create policy "Public read published cms content"
  on public.cms_content for select
  to anon, authenticated
  using (true);

create policy "Admins manage cms content"
  on public.cms_content for all
  to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');


-- 5. PRICING & LEAD-TIME SETTINGS (David's Live /admin Controls)
create table if not exists public.pricing_settings (
  id text primary key default 'default',
  config_json jsonb not null default '{}'::jsonb,
  updated_by text,
  updated_at timestamptz not null default now()
);

alter table public.pricing_settings enable row level security;

create policy "Public read pricing settings"
  on public.pricing_settings for select
  to anon, authenticated
  using (true);

create policy "Admins update pricing settings"
  on public.pricing_settings for update
  to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');


-- 6. PIPELINE SUMMARY VIEW (security_invoker = true so RLS is always respected)
create or replace view public.project_pipeline_summary
with (security_invoker = true) as
select
  status,
  count(*) as project_count,
  coalesce(sum(estimated_total_cents), 0) as total_pipeline_cents,
  coalesce(sum(deposit_paid_cents), 0) as total_deposits_cents
from public.projects
group by status;

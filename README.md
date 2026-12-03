# Hoodee Australia (`hoodee.com.au`) — Production Platform

Locally made architectural aluminium sun hoods & window shrouds by **Perth Metal Industries** (Belmont, WA · ABN `43 695 924 095`).

## Production Tech Stack (Signed Off)
- **Framework & Hosting:** Next.js App Router (TypeScript + Tailwind v4) on **Vercel (Sydney `syd1`)**
- **Database & Auth:** **Supabase Postgres (Sydney `ap-southeast-2`)** with strict Row-Level Security (`supabase/schemas/01_hoodee_schema.sql`)
- **Zero-Egress Document & Media Storage:** **Cloudflare R2** (`hoodee-public` CDN + `hoodee-private` 15-min signed URLs for customer house plans, Quote PDFs & POs)
- **Australian Payments:** **Stripe Australia** (Cards, Apple/Google Pay, **PayTo / BECS Direct Debit capped at $3.50**, 50% Deposit flow, Xero sync)
- **Australian Comms:** **Google Workspace** (`sales@hoodee.com.au`), **Resend** transactional email + inbound email capture, **ClickSend Perth** SMS (`HOODEE` ACMA-registered Sender ID), and **WhatsApp Business Cloud API**
- **Analytics:** First-party conversion funnel telemetry + **Microsoft Clarity** ($0/mo click heatmaps & session replays)

## Clean Repository Tree
```text
src/
├── app/
│   ├── (marketing)/              # / (Homepage + Live Edit), /trade (WA Builders)
│   ├── (tools)/                  # /configure (3D Estimator), /sun-calculator
│   ├── (admin)/admin/            # Owner Portal (Projects CRM Cards, Analytics, Workshop POs, Pricing, Live Editor)
│   ├── api/
│   │   ├── projects/             # CRUD + file upload onto Customer Lead Cards
│   │   ├── analytics/            # First-party event tracking & Analytics tab data
│   │   ├── quotes/               # Server-authoritative multi-window pricing + lead creation
│   │   ├── checkout/             # Stripe AU 50% deposit checkout (server-verified)
│   │   ├── uploads/presign/      # Direct-to-Cloudflare R2 signed PUT URLs (50MB+ plans)
│   │   ├── cms/                  # Live Click-to-Edit persistence
│   │   └── webhooks/
│   │       ├── stripe/           # Verified deposit payment -> moves card to deposit_paid
│   │       ├── whatsapp/         # Meta WhatsApp Business inbound messages & site photos -> Lead Cards
│   │       └── email/            # Inbound/forwarded client emails -> Lead Cards
│   ├── sitemap.ts & robots.ts    # Australian SEO sitemap & crawler rules
├── domain/
│   ├── types.ts                  # Core TypeScript domain models
│   ├── pricing/engine.ts         # Single source of truth: 3mm/5mm/6mm blade, taper, >2m joins, AU freight
│   └── crm/workflows.ts          # Pipeline stages, recommended Next Actions, 2-3d/2w/1-2w timelines
├── server/
│   ├── supabase/                 # SSR + server-only admin clients
│   ├── storage/r2.ts             # Cloudflare R2 public + private signed URL helpers
│   ├── payments/stripe.ts        # Stripe AU 50% deposit & PayTo/BECS helper
│   ├── comms/                    # Resend Email, ClickSend Perth SMS & Meta WhatsApp Cloud API
│   └── repos/projectsRepo.ts     # Supabase repo with seamless local JSON fallback in dev
└── components/
    ├── marketing/                # HomeClient (Live Click-to-Edit) & WallFixingDetailsLibrary (DTL-01..08 + DWG)
    ├── tools/                    # SunCalculatorClient
    └── admin/                    # AdminPortalClient, ProjectsCrmTab (Lead Cards) & AnalyticsTab
```

## Quick Start (Local Development)
```bash
npm install
cp .env.example .env.local
npm run dev
```
- Public Homepage (with **Edit Website Mode**): `http://localhost:3000/`
- 3D Window Hood Configurator: `http://localhost:3000/configure`
- Australian Sun Calculator: `http://localhost:3000/sun-calculator`
- WA Trade & Builders Page: `http://localhost:3000/trade`
- **David’s Owner Portal (Projects CRM + Website Analytics + POs):** `http://localhost:3000/admin`

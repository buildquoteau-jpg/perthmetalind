export type LeadSource =
  | '3d_estimator'
  | 'whatsapp'
  | 'website_enquiry'
  | 'architect_referral'
  | 'builder_referral'
  | 'phone_direct'
  | 'google_seo'
  | 'instagram_social'

export type EnquiryType =
  | 'homeowner_retail'
  | 'custom_architectural'
  | 'wa_builder_modular'
  | 'commercial_multires'
  | 'sample_box_trade'

export type ProjectStatus =
  | 'new_enquiry'
  | 'shop_drawings'
  | 'quote_sent'
  | 'deposit_paid'
  | 'fabrication'
  | 'powder_coating'
  | 'ready_dispatch'
  | 'completed'
  | 'on_hold'
  | 'lost'

export type ProjectPriority = 'low' | 'normal' | 'high' | 'urgent'

export interface ProjectActivityEntry {
  id: string
  at: string
  actor: string
  note: string
}

export type AttachmentKind = 'site_photo' | 'quote_pdf' | 'shop_drawing' | 'house_plan' | 'workshop_po'

export interface LeadAttachment {
  id: string
  kind: AttachmentKind
  filename: string
  url: string
  contentType: string
  sizeBytes?: number
  source: 'manual' | 'whatsapp' | 'email' | '3d_estimator'
  uploadedAt: string
  note?: string
}

export interface LeadMessage {
  id: string
  channel: 'whatsapp' | 'email' | 'sms' | 'phone_note'
  direction: 'inbound' | 'outbound'
  fromLabel: string
  subject?: string
  body: string
  at: string
  attachmentIds?: string[]
}

export interface ProjectLead {
  id: string
  referenceCode: string
  clientName: string
  companyName?: string
  email?: string
  phone?: string
  whatsappNumber?: string
  siteAddress?: string
  suburbState: string
  postcode?: string

  leadSource: LeadSource
  enquiryType: EnquiryType
  status: ProjectStatus
  priority: ProjectPriority

  windowCount: number
  profileSummary: string
  finishSummary: string
  estimatedTotalAud: number
  depositPaidAud: number
  stripeCheckoutSessionId?: string
  xeroInvoiceId?: string

  nextAction: string
  nextActionDue?: string
  enquiryDate: string
  quoteSentDate?: string
  depositPaidDate?: string
  shopDrawingsDue?: string
  fabricationDue?: string
  powderCoatDue?: string
  targetDispatchDate?: string
  lastContactedAt?: string

  referredBy?: string
  notes?: string
  attachments: LeadAttachment[]
  messages: LeadMessage[]
  activityLog: ProjectActivityEntry[]
  createdAt: string
  updatedAt: string
}

export interface WebsiteAnalyticsSummary {
  periodLabel: string
  clarityConfigured: boolean
  clarityProjectId?: string
  kpis: {
    uniqueVisitors: number
    estimatorOpens: number
    sunCalcRuns: number
    quotesSubmitted: number
    whatsappClicks: number
    dwgDownloads: number
    conversionRatePct: number
    avgQuoteValueAud: number
  }
  funnel: {
    stage: string
    count: number
    pctOfVisitors: number
  }[]
  leadSourceBreakdown: {
    source: LeadSource
    label: string
    leads: number
    pipelineValueAud: number
    conversionPct: number
  }[]
  topProfiles: { name: string; sharePct: number }[]
  topFinishes: { name: string; hex: string; sharePct: number }[]
  topLocations: { city: string; sharePct: number }[]
  deviceSplit: { mobilePct: number; desktopPct: number; tabletPct: number }
}

export interface HoodWindowSpec {
  id: string
  label: string
  winW: number
  winH: number
  hoodW: number
  hoodH: number
  depth: number
  taperEnabled?: boolean
  dTL?: number
  dTR?: number
  dBL?: number
  dBR?: number
  qty: number
}

export interface PricingFormulaConfig {
  base3mm: number
  area3mm: number
  base5mm: number
  area5mm: number
  premMultPct: number
  blade6mmSurchargePct: number
  joinCost: number
  gussetCost: number
  shopDrawingsDays: string
  fabricationWeeks: string
  powderCoatWeeks: string
}

export interface TeaserEditConfig {
  texts: Record<string, string>
  images: Record<string, string>
  sectionOrder: string[]
  hiddenSections: string[]
  customVideoUrl?: string
  updatedAt?: string
  updatedBy?: string
}

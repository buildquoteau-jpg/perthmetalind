import type { EnquiryType, LeadSource, ProjectStatus } from '../types'

export const LEAD_SOURCE_META: Record<LeadSource, { label: string; badgeClass: string }> = {
  '3d_estimator': { label: '3D Estimator', badgeClass: 'bg-sky-50 text-sky-800 border-sky-200' },
  whatsapp: { label: 'WhatsApp Enquiry', badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  website_enquiry: { label: 'Website Form', badgeClass: 'bg-zinc-100 text-zinc-800 border-zinc-300' },
  architect_referral: { label: 'Architect Referral', badgeClass: 'bg-purple-50 text-purple-800 border-purple-200' },
  builder_referral: { label: 'Builder Referral', badgeClass: 'bg-amber-50 text-amber-900 border-amber-200' },
  phone_direct: { label: 'Phone / Direct', badgeClass: 'bg-indigo-50 text-indigo-800 border-indigo-200' },
  google_seo: { label: 'Google / SEO', badgeClass: 'bg-blue-50 text-blue-800 border-blue-200' },
  instagram_social: { label: 'Instagram / Social', badgeClass: 'bg-rose-50 text-rose-800 border-rose-200' },
}

export const ENQUIRY_TYPE_META: Record<EnquiryType, { label: string; short: string }> = {
  homeowner_retail: { label: 'Homeowner · Retail Order', short: 'Homeowner' },
  custom_architectural: { label: 'Custom Architectural Spec', short: 'Architectural' },
  wa_builder_modular: { label: 'WA Builder / Modular Pre-Start', short: 'WA Builder' },
  commercial_multires: { label: 'Commercial / Multi-Res', short: 'Commercial' },
  sample_box_trade: { label: 'Trade Sample Box / Spec Pack', short: 'Sample Pack' },
}

export const PROJECT_STATUS_META: Record<
  ProjectStatus,
  { label: string; pillClass: string; order: number; recommendedNextAction: string }
> = {
  new_enquiry: {
    label: 'New Enquiry',
    pillClass: 'bg-amber-100 text-amber-900 border-amber-300',
    order: 1,
    recommendedNextAction: 'Call or WhatsApp client within 2 hrs & confirm window schedule / substrate',
  },
  shop_drawings: {
    label: 'Shop Drawings (2–3d)',
    pillClass: 'bg-sky-100 text-sky-900 border-sky-300',
    order: 2,
    recommendedNextAction: 'Issue SolidWorks approval drawings for client sign-off (target 2–3 business days)',
  },
  quote_sent: {
    label: 'Quote Sent',
    pillClass: 'bg-indigo-100 text-indigo-900 border-indigo-300',
    order: 3,
    recommendedNextAction: 'Follow up quote & send Stripe 50% Deposit Link (PayTo $3.50 cap / EFT)',
  },
  deposit_paid: {
    label: '50% Deposit Paid',
    pillClass: 'bg-emerald-100 text-emerald-900 border-emerald-300',
    order: 4,
    recommendedNextAction: 'Generate Belmont Workshop Cut/Fold PO & lock into 2-week fabrication queue',
  },
  fabrication: {
    label: 'Fabrication (2w)',
    pillClass: 'bg-orange-100 text-orange-900 border-orange-300',
    order: 5,
    recommendedNextAction: 'Complete CNC cut, fold & dry-fit check; book powder-coater batch',
  },
  powder_coating: {
    label: 'Powder Coating (1–2w)',
    pillClass: 'bg-purple-100 text-purple-900 border-purple-300',
    order: 6,
    recommendedNextAction: 'Send 50% final balance invoice (Xero/Stripe) & confirm freight/pickup date',
  },
  ready_dispatch: {
    label: 'Ready / Dispatched',
    pillClass: 'bg-teal-100 text-teal-900 border-teal-300',
    order: 7,
    recommendedNextAction: 'Send SMS + WhatsApp tracking link & flat-pack install checklist',
  },
  completed: {
    label: 'Completed',
    pillClass: 'bg-zinc-900 text-white border-zinc-900',
    order: 8,
    recommendedNextAction: 'Request installed site photo + Google Review for Hoodee gallery',
  },
  on_hold: {
    label: 'On Hold',
    pillClass: 'bg-zinc-100 text-zinc-700 border-zinc-300',
    order: 9,
    recommendedNextAction: 'Schedule gentle check-in reminder in 14 days',
  },
  lost: {
    label: 'Closed / Lost',
    pillClass: 'bg-rose-50 text-rose-700 border-rose-200',
    order: 10,
    recommendedNextAction: 'Log loss reason (price / timing / design) for pricing insights',
  },
}

/**
 * Calculates David's exact standard production milestones from an approval/start date:
 *   - Shop Drawings: +3 days
 *   - Fabrication (Belmont WA): +14 days after drawings
 *   - Powder Coating: +10 days after fabrication (1-2 weeks)
 *   - Target Dispatch: +2 days after powder coating
 */
export function calculateProductionTimeline(startDateIso: string) {
  const base = new Date(startDateIso)
  const addDays = (d: Date, days: number) => {
    const next = new Date(d)
    next.setDate(next.getDate() + days)
    return next.toISOString().slice(0, 10)
  }
  return {
    shopDrawingsDue: addDays(base, 3),
    fabricationDue: addDays(base, 17),
    powderCoatDue: addDays(base, 27),
    targetDispatchDate: addDays(base, 29),
  }
}

export function buildWhatsAppLink(phone: string | undefined, message: string): string {
  const digits = String(phone || process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '61400000000').replace(/\D/g, '')
  const normalized = digits.startsWith('0') ? `61${digits.slice(1)}` : digits
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`
}

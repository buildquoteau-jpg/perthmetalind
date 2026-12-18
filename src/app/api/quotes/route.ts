import { NextRequest, NextResponse } from 'next/server'
import {
  calculateWindowPrice,
  estimateAustraliaFreightExGst,
  type FrontEdgeType,
  type HoodProfileId,
} from '@/domain/pricing/engine'
import type { HoodWindowSpec } from '@/domain/types'
import { createProject } from '@/server/repos/projectsRepo'
import { sendHoodeeEmail } from '@/server/comms/email'
import { sendAustraliaSms } from '@/server/comms/sms'
import { getServerEnv } from '@/server/cloudflare/env'

export const dynamic = 'force-dynamic'

/**
 * Authoritative Server-Side Quote Engine:
 * Re-calculates every cent server-side (never trusts client-submitted totals!),
 * creates a Customer Lead Card in David's Projects CRM, and fires Email/SMS alerts.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const profile: HoodProfileId = ['U', 'B', 'L', 'J', 'R'].includes(body?.profile) ? body.profile : 'U'
    const frontEdge: FrontEdgeType = body?.frontEdge === 'no-fold' ? 'no-fold' : 'fold40'
    const isPremiumFinish = Boolean(body?.isPremiumFinish)
    const windows: HoodWindowSpec[] = Array.isArray(body?.windows) ? body.windows : []

    if (windows.length === 0) {
      return NextResponse.json({ error: 'At least one window is required' }, { status: 400 })
    }

    let subtotalExGst = 0
    let totalWeightKg = 0
    let totalUnits = 0

    const breakdown = windows.map((win) => {
      const calc = calculateWindowPrice({ win, profile, frontEdge, isPremiumFinish })
      subtotalExGst += calc.lineSubtotalExGstAud
      totalWeightKg += calc.weightKg * Math.max(1, win.qty || 1)
      totalUnits += Math.max(1, win.qty || 1)
      return { label: win.label, qty: win.qty, ...calc }
    })

    const freight = estimateAustraliaFreightExGst(totalWeightKg, body?.postcode)
    const grandExGst = subtotalExGst + freight.costAud
    const gstAud = Math.round(grandExGst * 0.1)
    const totalIncGstAud = grandExGst + gstAud
    const deposit50Aud = Math.round(totalIncGstAud * 0.5)

    let project = null
    if (body?.clientName) {
      project = await createProject({
        clientName: String(body.clientName),
        companyName: body.companyName ? String(body.companyName) : undefined,
        email: body.email ? String(body.email) : undefined,
        phone: body.phone ? String(body.phone) : undefined,
        suburbState: body.suburbState ? String(body.suburbState) : 'Perth, WA',
        postcode: body.postcode ? String(body.postcode) : undefined,
        leadSource: '3d_estimator',
        enquiryType: totalUnits >= 8 ? 'wa_builder_modular' : 'homeowner_retail',
        status: 'quote_sent',
        windowCount: totalUnits,
        profileSummary: `${profile}-Hood (${frontEdge === 'no-fold' ? '6mm Blade' : '40mm Fold'})`,
        finishSummary: String(body.finishName || 'Colorbond Monument Matt'),
        estimatedTotalAud: totalIncGstAud,
      })

      // Fire non-blocking notification alerts if configured
      const notifyEmail = await getServerEnv('HOODEE_NOTIFY_EMAIL')
      if (notifyEmail) {
        await sendHoodeeEmail({
          to: notifyEmail,
          subject: `New Hoodee 3D Quote ${project.referenceCode} — $${totalIncGstAud.toLocaleString()} (${project.clientName})`,
          html: `<p>New 3D Estimator quote from <strong>${project.clientName}</strong> (${project.suburbState}) for ${totalUnits} hood(s). Total inc GST: <strong>$${totalIncGstAud.toLocaleString()} AUD</strong>.</p>`,
        }).catch(() => {})
      }
      const smsNumber = await getServerEnv('HOODEE_ALERT_SMS_NUMBER')
      if (smsNumber) {
        await sendAustraliaSms({
          to: smsNumber,
          body: `HOODEE Quote ${project.referenceCode}: ${project.clientName} (${project.suburbState}) — ${totalUnits} hoods, $${totalIncGstAud.toLocaleString()} inc GST.`,
        }).catch(() => {})
      }
    }

    return NextResponse.json({
      subtotalExGstAud: subtotalExGst,
      freight,
      gstAud,
      totalIncGstAud,
      deposit50Aud,
      totalWeightKg: Math.round(totalWeightKg),
      breakdown,
      project,
    })
  } catch (err) {
    console.error('POST /api/quotes error:', err)
    return NextResponse.json({ error: 'Failed to calculate quote' }, { status: 500 })
  }
}

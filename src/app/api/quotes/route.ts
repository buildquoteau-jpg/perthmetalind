import { NextRequest, NextResponse } from 'next/server'
import {
  calculateWindowPrice,
  estimateAustraliaFreightExGst,
  type FrontEdgeType,
  type HoodProfileId,
} from '@/domain/pricing/engine'
import type { HoodWindowSpec, LeadAttachment } from '@/domain/types'
import { createProject, recordAnalyticsEvent } from '@/server/repos/projectsRepo'
import { sendHoodeeEmail } from '@/server/comms/email'
import { sendAustraliaSms } from '@/server/comms/sms'
import { getServerEnv } from '@/server/cloudflare/env'

export const dynamic = 'force-dynamic'

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function inferSuburbState(postcode?: string, freightMode?: string): string {
  if (freightMode === 'pickup') return 'Booragoon Pickup, WA'
  const pc = String(postcode || '').trim()
  if (/^6[01]\d\d$/.test(pc)) return `Perth Metro, WA ${pc}`
  if (/^6[2-9]\d\d$/.test(pc)) return `Regional WA ${pc}`
  if (/^2\d\d\d$/.test(pc)) return `NSW / ACT ${pc}`
  if (/^3\d\d\d$/.test(pc)) return `VIC ${pc}`
  if (/^4\d\d\d$/.test(pc)) return `QLD ${pc}`
  if (/^5\d\d\d$/.test(pc)) return `SA ${pc}`
  if (/^7\d\d\d$/.test(pc)) return `TAS ${pc}`
  if (/^0[89]\d\d$/.test(pc)) return `NT ${pc}`
  return pc ? `Australia ${pc}` : 'Perth, WA'
}

const VALID_ORIENTATIONS = ['open-bottom', 'open-left', 'open-right', 'top-left', 'top-right'] as const
type OrientationId = (typeof VALID_ORIENTATIONS)[number]

/**
 * Authoritative Server-Side Quote & Plans Engine:
 * - Re-calculates every cent server-side (never trusts client-submitted totals!)
 * - Creates a Customer Lead Card in David's Cloudflare D1 Projects CRM
 * - Sends an itemised Resend email to David (with Reply-To set to the customer)
 * - Sends a confirmation email with Quote Reference to the customer
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const submissionType: '3d_quote' | 'plan_upload' =
      body?.submissionType === 'plan_upload' ? 'plan_upload' : '3d_quote'

    const clientName = typeof body?.clientName === 'string' ? body.clientName.trim() : ''
    const clientEmail = typeof body?.email === 'string' ? body.email.trim() : ''
    const clientPhone = typeof body?.phone === 'string' ? body.phone.trim() : ''
    const companyName = typeof body?.companyName === 'string' ? body.companyName.trim() : ''
    const postcode = typeof body?.postcode === 'string' ? body.postcode.trim() : ''
    const freightMode: 'deliver' | 'pickup' = body?.freightMode === 'pickup' ? 'pickup' : 'deliver'
    const residentialTailgate = Boolean(body?.residentialTailgate)
    const userNotes = typeof body?.notes === 'string' ? body.notes.trim() : ''
    const siteUrl = (await getServerEnv('NEXT_PUBLIC_SITE_URL')) || 'https://hoodee.com.au'

    // Handle optional uploaded plan file (capped at 1.8 MB inline in D1)
    const attachments: LeadAttachment[] = []
    let largePlanNote = ''
    if (body?.planAttachment && typeof body.planAttachment === 'object') {
      const att = body.planAttachment as {
        filename?: string
        contentType?: string
        sizeBytes?: number
        dataUrl?: string
      }
      const filename = String(att.filename || 'architectural-plans.pdf').slice(0, 120)
      const sizeBytes = Number(att.sizeBytes || 0)
      const dataUrl = typeof att.dataUrl === 'string' ? att.dataUrl : ''
      if (dataUrl && dataUrl.startsWith('data:') && dataUrl.length <= 2_500_000) {
        attachments.push({
          id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          kind: 'house_plan',
          filename,
          url: dataUrl,
          contentType: String(att.contentType || 'application/octet-stream'),
          sizeBytes: sizeBytes || undefined,
          source: '3d_estimator',
          uploadedAt: new Date().toISOString(),
          note: 'Uploaded by customer via 3D Estimator Plans modal',
        })
      } else if (filename) {
        const mb = sizeBytes ? ` (${(sizeBytes / (1024 * 1024)).toFixed(1)} MB)` : ''
        largePlanNote = `Customer selected plan file "${filename}"${mb} — ask customer to reply to confirmation email with large file.`
      }
    }

    if (submissionType === 'plan_upload') {
      if (!clientName || !clientEmail || !clientEmail.includes('@')) {
        return NextResponse.json(
          { error: 'Please enter your name and a valid email address.' },
          { status: 400 }
        )
      }

      const now = new Date().toISOString()
      const notesCombined = [
        'Architectural Plans / Window Schedule submitted via 3D Estimator.',
        userNotes ? `Customer notes: ${userNotes}` : '',
        largePlanNote,
      ]
        .filter(Boolean)
        .join('\n')

      const project = await createProject({
        clientName,
        companyName: companyName || undefined,
        email: clientEmail,
        phone: clientPhone || undefined,
        suburbState: body?.suburbState ? String(body.suburbState) : inferSuburbState(postcode, freightMode),
        postcode: postcode || undefined,
        leadSource: 'website_enquiry',
        enquiryType: 'custom_architectural',
        status: 'new_enquiry',
        priority: 'high',
        windowCount: 1,
        profileSummary: 'Architectural Plans / Custom Window Schedule',
        finishSummary: 'To be confirmed from plans',
        estimatedTotalAud: 0,
        notes: notesCombined,
        attachments,
        messages: [
          {
            id: `msg-${Date.now()}`,
            channel: 'email',
            direction: 'inbound',
            fromLabel: `${clientName} (${clientEmail})`,
            subject: 'Architectural Plans / Window Schedule Quote Request',
            body: notesCombined,
            at: now,
            attachmentIds: attachments.map((a) => a.id),
          },
        ],
      })

      await recordAnalyticsEvent({
        eventType: 'quote_submitted',
        path: '/prototype/index.html',
        meta: { submissionType: 'plan_upload', referenceCode: project.referenceCode },
      }).catch(() => {})

      const notifyEmail = (await getServerEnv('HOODEE_NOTIFY_EMAIL')) || 'perthmetalindustries@gmail.com'
      const ownerEmailRes = await sendHoodeeEmail({
        to: notifyEmail,
        replyTo: clientEmail,
        subject: `New Hoodee Plans Enquiry ${project.referenceCode} — ${clientName}`,
        html: `
          <div style="font-family:Arial,sans-serif;max-width:640px;color:#111;line-height:1.5">
            <h2 style="margin:0 0 8px">New Architectural Plans / Schedule Request (${escapeHtml(project.referenceCode)})</h2>
            <p style="margin:0 0 12px"><strong>${escapeHtml(clientName)}</strong> submitted plans for custom quoting on <strong>hoodee.com.au</strong>.</p>
            <table style="width:100%;border-collapse:collapse;margin-bottom:16px;font-size:14px">
              <tr><td style="padding:6px 0;color:#555;width:140px">Email</td><td><a href="mailto:${escapeHtml(clientEmail)}">${escapeHtml(clientEmail)}</a></td></tr>
              ${clientPhone ? `<tr><td style="padding:6px 0;color:#555">Phone / Builder</td><td>${escapeHtml(clientPhone)}</td></tr>` : ''}
              ${attachments.length ? `<tr><td style="padding:6px 0;color:#555">Attached File</td><td>${escapeHtml(attachments[0].filename)} (saved in CRM card)</td></tr>` : ''}
            </table>
            ${notesCombined ? `<p style="background:#f5f5f5;padding:12px;border-radius:8px;white-space:pre-line;font-size:13px">${escapeHtml(notesCombined)}</p>` : ''}
            <p style="margin-top:18px">
              <a href="${escapeHtml(siteUrl)}/admin" style="display:inline-block;background:#d68c67;color:#0b0c0e;font-weight:700;padding:10px 18px;border-radius:8px;text-decoration:none">
                Open ${escapeHtml(project.referenceCode)} in Owner Portal →
              </a>
            </p>
            <p style="font-size:12px;color:#666;margin-top:16px">Tip: Hit Reply to respond directly to ${escapeHtml(clientName)}.</p>
          </div>
        `,
      }).catch((err) => ({ sent: false, reason: String(err) }))

      const clientEmailRes = await sendHoodeeEmail({
        to: clientEmail,
        replyTo: 'sales@hoodee.com.au',
        subject: `Hoodee Quote Request Received — Ref ${project.referenceCode}`,
        html: `
          <div style="font-family:Arial,sans-serif;max-width:640px;color:#111;line-height:1.5">
            <h2 style="margin:0 0 8px">Thanks ${escapeHtml(clientName)} — we've received your plans!</h2>
            <p>Your enquiry has been logged as reference <strong>${escapeHtml(project.referenceCode)}</strong> with David at Perth Metal Industries (Hoodee Australia).</p>
            ${largePlanNote ? `<p style="background:#fff7ed;border:1px solid #fed7aa;padding:10px 12px;border-radius:8px;font-size:13px">Your plan file was over 1.8 MB — simply <strong>reply to this email</strong> and attach the PDF/DWG directly so it lands straight in David's inbox.</p>` : ''}
            <p>We review all architectural schedules within 1 business day and will reply with itemised pricing and 2–3 day SolidWorks shop-drawing turnaround details.</p>
            <hr style="border:none;border-top:1px solid #e5e7eb;margin:18px 0" />
            <p style="font-size:12px;color:#555">
              <strong>Hoodee · Perth Metal Industries</strong><br/>
              19A Shields Crescent, Booragoon WA · 0493 717 553 · sales@hoodee.com.au · ABN 43 695 924 095
            </p>
          </div>
        `,
      }).catch((err) => ({ sent: false, reason: String(err) }))

      return NextResponse.json({
        ok: true,
        referenceCode: project.referenceCode,
        project,
        emailSentToOwner: Boolean(ownerEmailRes?.sent),
        emailSentToClient: Boolean(clientEmailRes?.sent),
      })
    }

    // Standard 3D Multi-Window Quote
    const profile: HoodProfileId = ['U', 'B', 'L', 'J', 'R'].includes(body?.profile) ? body.profile : 'U'
    const orientation: OrientationId = VALID_ORIENTATIONS.includes(body?.orientation)
      ? body.orientation
      : 'open-bottom'
    const flange: 'toe-out' | 'toe-in' = body?.flange === 'toe-in' ? 'toe-in' : 'toe-out'
    const frontEdge: FrontEdgeType = body?.frontEdge === 'no-fold' ? 'no-fold' : 'fold40'
    const finishName = String(body?.finishName || 'Colorbond Monument Matt').trim()
    const isPremiumFinish = Boolean(body?.isPremiumFinish)
    const windows: HoodWindowSpec[] = Array.isArray(body?.windows) ? body.windows : []

    if (windows.length === 0) {
      return NextResponse.json({ error: 'At least one window is required' }, { status: 400 })
    }

    let subtotalExGst = 0
    let totalWeightKg = 0
    let totalUnits = 0

    const breakdown = windows.map((win, index) => {
      const calc = calculateWindowPrice({
        win,
        profile,
        orientation,
        frontEdge,
        isPremiumFinish,
      })
      const qty = Math.max(1, Math.round(win.qty || 1))
      subtotalExGst += calc.lineSubtotalExGstAud
      totalWeightKg += calc.weightKg * qty
      totalUnits += qty
      const effHoodH =
        profile === 'B' ? win.winH : profile === 'J' ? (frontEdge === 'no-fold' ? 6 : 40) : win.hoodH
      return {
        label: win.label || `Window ${index + 1}`,
        winW: win.winW,
        winH: win.winH,
        hoodW: win.hoodW,
        hoodH: effHoodH,
        depth: win.depth,
        qty,
        ...calc,
      }
    })

    const freight = estimateAustraliaFreightExGst(totalWeightKg, postcode || undefined, {
      freightMode,
      residentialTailgate,
    })
    const grandExGst = subtotalExGst + freight.costAud
    const gstAud = Math.round(grandExGst * 0.1)
    const totalIncGstAud = grandExGst + gstAud
    const deposit50Aud = Math.round(totalIncGstAud * 0.5)

    let project = null
    let emailSentToOwner = false
    let emailSentToClient = false

    if (clientName) {
      const now = new Date().toISOString()
      const flangeLabel = flange === 'toe-in' ? '70mm Toe-In' : '70mm Toe-Out'
      const edgeLabel = frontEdge === 'no-fold' ? '6mm Blade (No Fold)' : '40mm Front Fold'
      const scheduleTextLines = breakdown.map(
        (b) =>
          `• ${b.label}: Window ${b.winW}×${b.winH}mm → Hood ${b.hoodW}W × ${b.hoodH}Drop × ${b.effDepth}Proj (${b.thicknessMm}mm ${b.windClass}${b.isTapered ? ', Tapered' : ''}) × ${b.qty} = $${b.lineSubtotalExGstAud.toLocaleString()} ex GST`
      )
      const fullScheduleText = [
        `Style: ${profile}-Hood (${orientation}) · ${edgeLabel} · ${flangeLabel} · ${finishName}`,
        `Delivery: ${freight.label} (Postcode: ${postcode || 'N/A'})`,
        `Est. Weight: ${Math.round(totalWeightKg)} kg`,
        '',
        ...scheduleTextLines,
        '',
        `Hoods Subtotal (ex GST): $${subtotalExGst.toLocaleString()}`,
        `Freight (ex GST): $${freight.costAud.toLocaleString()}`,
        `GST (10%): $${gstAud.toLocaleString()}`,
        `Indicative Total (inc GST): $${totalIncGstAud.toLocaleString()} AUD (50% Deposit: $${deposit50Aud.toLocaleString()})`,
        userNotes ? `\nCustomer Notes: ${userNotes}` : '',
      ]
        .filter((line) => line !== undefined)
        .join('\n')

      const suburbState = body?.suburbState
        ? String(body.suburbState)
        : inferSuburbState(postcode, freightMode)

      project = await createProject({
        clientName,
        companyName: companyName || undefined,
        email: clientEmail || undefined,
        phone: clientPhone || undefined,
        suburbState,
        postcode: postcode || undefined,
        leadSource: '3d_estimator',
        enquiryType: totalUnits >= 8 ? 'wa_builder_modular' : 'homeowner_retail',
        status: 'quote_sent',
        priority: totalIncGstAud >= 5000 ? 'high' : 'normal',
        windowCount: totalUnits,
        profileSummary: `${profile}-Hood (${edgeLabel} · ${flangeLabel})`,
        finishSummary: finishName,
        estimatedTotalAud: totalIncGstAud,
        quoteSentDate: now.slice(0, 10),
        notes: fullScheduleText,
        attachments,
        messages: [
          {
            id: `msg-${Date.now()}`,
            channel: 'email',
            direction: 'inbound',
            fromLabel: `${clientName}${clientEmail ? ` (${clientEmail})` : ''}`,
            subject: `3D Estimator Formal Quote Request — ${totalUnits} Hood${totalUnits > 1 ? 's' : ''}`,
            body: fullScheduleText,
            at: now,
          },
        ],
      })

      await recordAnalyticsEvent({
        eventType: 'quote_submitted',
        path: '/prototype/index.html',
        meta: {
          referenceCode: project.referenceCode,
          profile,
          finishName,
          totalUnits,
          totalIncGstAud,
        },
      }).catch(() => {})

      const scheduleRowsHtml = breakdown
        .map(
          (b) => `
            <tr>
              <td style="padding:8px;border-bottom:1px solid #e5e7eb"><strong>${escapeHtml(b.label)}</strong></td>
              <td style="padding:8px;border-bottom:1px solid #e5e7eb;font-family:monospace">${b.winW}×${b.winH} mm</td>
              <td style="padding:8px;border-bottom:1px solid #e5e7eb;font-family:monospace">${b.hoodW}W × ${b.hoodH}Drop × ${b.effDepth}Proj<br/><span style="color:#666;font-size:12px">${b.thicknessMm}mm (${b.windClass})${b.isTapered ? ' · Tapered' : ''}</span></td>
              <td style="padding:8px;border-bottom:1px solid #e5e7eb;text-align:right;font-family:monospace">${b.qty}</td>
              <td style="padding:8px;border-bottom:1px solid #e5e7eb;text-align:right;font-family:monospace"><strong>$${b.lineSubtotalExGstAud.toLocaleString()}</strong></td>
            </tr>
          `
        )
        .join('')

      const summaryTableHtml = `
        <p style="font-size:13px;color:#444;margin:12px 0">
          <strong>Style:</strong> ${escapeHtml(profile)}-Hood (${escapeHtml(edgeLabel)} · ${escapeHtml(flangeLabel)}) ·
          <strong>Finish:</strong> ${escapeHtml(finishName)} ·
          <strong>Est. Weight:</strong> ${Math.round(totalWeightKg)} kg
        </p>
        <table style="width:100%;border-collapse:collapse;font-size:13px;margin-bottom:14px">
          <thead>
            <tr style="background:#f3f4f6;text-align:left">
              <th style="padding:8px;border-bottom:1px solid #d1d5db">Window</th>
              <th style="padding:8px;border-bottom:1px solid #d1d5db">Window Size</th>
              <th style="padding:8px;border-bottom:1px solid #d1d5db">Hood Spec</th>
              <th style="padding:8px;border-bottom:1px solid #d1d5db;text-align:right">Qty</th>
              <th style="padding:8px;border-bottom:1px solid #d1d5db;text-align:right">Subtotal</th>
            </tr>
          </thead>
          <tbody>${scheduleRowsHtml}</tbody>
        </table>
        <table style="width:100%;border-collapse:collapse;font-size:13px;background:#f9fafb;border:1px solid #e5e7eb;border-radius:8px">
          <tr><td style="padding:7px 12px">All Hoods Subtotal (ex GST)</td><td style="padding:7px 12px;text-align:right;font-family:monospace">$${subtotalExGst.toLocaleString()}</td></tr>
          <tr><td style="padding:7px 12px;color:#555">${escapeHtml(freight.label)}</td><td style="padding:7px 12px;text-align:right;font-family:monospace">$${freight.costAud.toLocaleString()}</td></tr>
          <tr><td style="padding:7px 12px;color:#555">GST (10%)</td><td style="padding:7px 12px;text-align:right;font-family:monospace">$${gstAud.toLocaleString()}</td></tr>
          <tr style="border-top:1px solid #d1d5db;font-size:15px">
            <td style="padding:10px 12px"><strong>Indicative Total (inc GST)</strong></td>
            <td style="padding:10px 12px;text-align:right;font-family:monospace"><strong>$${totalIncGstAud.toLocaleString()} AUD</strong></td>
          </tr>
        </table>
      `

      // 1) Notify David (owner) with Reply-To = customer email
      const notifyEmail = (await getServerEnv('HOODEE_NOTIFY_EMAIL')) || 'perthmetalindustries@gmail.com'
      const ownerRes = await sendHoodeeEmail({
        to: notifyEmail,
        replyTo: clientEmail || undefined,
        subject: `New Hoodee 3D Quote ${project.referenceCode} — $${totalIncGstAud.toLocaleString()} (${clientName})`,
        html: `
          <div style="font-family:Arial,sans-serif;max-width:680px;color:#111;line-height:1.5">
            <h2 style="margin:0 0 6px">New Formal Quote Request · ${escapeHtml(project.referenceCode)}</h2>
            <p style="margin:0 0 12px">Submitted via the live 3D Estimator on <strong>hoodee.com.au</strong>.</p>
            <table style="width:100%;border-collapse:collapse;margin-bottom:12px;font-size:14px">
              <tr><td style="padding:4px 0;color:#555;width:130px">Customer</td><td><strong>${escapeHtml(clientName)}</strong></td></tr>
              ${clientEmail ? `<tr><td style="padding:4px 0;color:#555">Email</td><td><a href="mailto:${escapeHtml(clientEmail)}">${escapeHtml(clientEmail)}</a></td></tr>` : ''}
              ${clientPhone ? `<tr><td style="padding:4px 0;color:#555">Phone / Builder</td><td>${escapeHtml(clientPhone)}</td></tr>` : ''}
              <tr><td style="padding:4px 0;color:#555">Location</td><td>${escapeHtml(suburbState)}</td></tr>
              <tr><td style="padding:4px 0;color:#555">50% Deposit</td><td><strong>$${deposit50Aud.toLocaleString()} AUD</strong></td></tr>
            </table>
            ${summaryTableHtml}
            <p style="margin-top:18px">
              <a href="${escapeHtml(siteUrl)}/admin" style="display:inline-block;background:#d68c67;color:#0b0c0e;font-weight:700;padding:10px 18px;border-radius:8px;text-decoration:none">
                Open ${escapeHtml(project.referenceCode)} in Owner Portal →
              </a>
            </p>
            <p style="font-size:12px;color:#666;margin-top:14px">Hit Reply to email ${escapeHtml(clientName)} directly.</p>
          </div>
        `,
      }).catch((err) => ({ sent: false, reason: String(err) }))
      emailSentToOwner = Boolean(ownerRes?.sent)

      // 2) Send confirmation email to customer if email provided
      if (clientEmail && clientEmail.includes('@')) {
        const clientRes = await sendHoodeeEmail({
          to: clientEmail,
          replyTo: 'sales@hoodee.com.au',
          subject: `Your Hoodee Architectural Window Hood Quote — Ref ${project.referenceCode}`,
          html: `
            <div style="font-family:Arial,sans-serif;max-width:680px;color:#111;line-height:1.5">
              <h2 style="margin:0 0 8px">Thanks ${escapeHtml(clientName)} — your Hoodee quote is in!</h2>
              <p>We've received your window schedule under reference <strong>${escapeHtml(project.referenceCode)}</strong>. David from Perth Metal Industries (Booragoon WA) will review your dimensions and confirm formal sign-off shortly.</p>
              ${summaryTableHtml}
              <p style="font-size:13px;color:#333;margin-top:14px">
                <strong>Next steps:</strong> Once confirmed, a 50% deposit (<strong>$${deposit50Aud.toLocaleString()} AUD</strong>) initiates SolidWorks shop drawings (2–3 business days), followed by CNC fabrication (2 weeks) and powder-coating (1–2 weeks).
              </p>
              <hr style="border:none;border-top:1px solid #e5e7eb;margin:18px 0" />
              <p style="font-size:12px;color:#555">
                <strong>Hoodee · Perth Metal Industries</strong><br/>
                19A Shields Crescent, Booragoon WA · 0493 717 553 · sales@hoodee.com.au · ABN 43 695 924 095
              </p>
            </div>
          `,
        }).catch((err) => ({ sent: false, reason: String(err) }))
        emailSentToClient = Boolean(clientRes?.sent)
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
      ok: true,
      referenceCode: project?.referenceCode || null,
      subtotalExGstAud: subtotalExGst,
      freight,
      gstAud,
      totalIncGstAud,
      deposit50Aud,
      totalWeightKg: Math.round(totalWeightKg),
      breakdown,
      project,
      emailSentToOwner,
      emailSentToClient,
    })
  } catch (err) {
    console.error('POST /api/quotes error:', err)
    return NextResponse.json({ error: 'Failed to submit formal quote' }, { status: 500 })
  }
}

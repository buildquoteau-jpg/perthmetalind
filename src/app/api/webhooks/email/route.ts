import { NextRequest, NextResponse } from 'next/server'
import { createProject, listProjects, updateProject } from '@/server/repos/projectsRepo'

export const dynamic = 'force-dynamic'

/**
 * Inbound Email Webhook (e.g. Resend Inbound / Gmail Forward -> leads@inbound.hoodee.com.au)
 * David simply forwards or CCs any client email (with plans/PDFs/photos) and it automatically
 * matches the customer's Lead Card by email address — or creates a fresh Lead Card!
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const fromEmail = String(body?.fromEmail || body?.from || '').trim().toLowerCase()
    const fromName = String(body?.fromName || fromEmail.split('@')[0] || 'Email Enquiry').trim()
    const subject = String(body?.subject || 'Hoodee Email Enquiry').trim()
    const text = String(body?.text || body?.body || '').trim()

    if (!fromEmail) {
      return NextResponse.json({ error: 'fromEmail is required' }, { status: 400 })
    }

    const { projects } = await listProjects()
    const match = projects.find((p) => p.email?.toLowerCase() === fromEmail)

    const msgEntry = {
      id: `em-${Date.now()}`,
      channel: 'email' as const,
      direction: 'inbound' as const,
      fromLabel: `${fromName} (${fromEmail})`,
      subject,
      body: text.slice(0, 3000) || '(Email body attached)',
      at: new Date().toISOString(),
    }

    if (match) {
      await updateProject(match.id, { appendMessage: msgEntry })
      return NextResponse.json({ ok: true, matchedProjectId: match.id })
    }

    const created = await createProject({
      clientName: fromName,
      email: fromEmail,
      leadSource: 'website_enquiry',
      enquiryType: /architect|design|drawing|dwg/i.test(`${subject} ${text}`)
        ? 'custom_architectural'
        : /builder|modular|schedule/i.test(`${subject} ${text}`)
          ? 'wa_builder_modular'
          : 'homeowner_retail',
      status: 'new_enquiry',
      profileSummary: subject.slice(0, 80),
      finishSummary: 'TBC',
      messages: [msgEntry],
      notes: `Auto-imported from email forward (${fromEmail})`,
    })

    return NextResponse.json({ ok: true, createdProjectId: created.id }, { status: 201 })
  } catch (err) {
    console.error('Inbound email webhook error:', err)
    return NextResponse.json({ error: 'Email webhook error' }, { status: 500 })
  }
}

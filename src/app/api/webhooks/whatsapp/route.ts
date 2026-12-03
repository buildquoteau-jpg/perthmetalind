import { NextRequest, NextResponse } from 'next/server'
import { createProject, listProjects, updateProject } from '@/server/repos/projectsRepo'

export const dynamic = 'force-dynamic'

/**
 * Meta WhatsApp Business Cloud API Verification Handshake (GET)
 */
export async function GET(req: NextRequest) {
  const mode = req.nextUrl.searchParams.get('hub.mode')
  const token = req.nextUrl.searchParams.get('hub.verify_token')
  const challenge = req.nextUrl.searchParams.get('hub.challenge')

  if (mode === 'subscribe' && token && token === process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN) {
    return new NextResponse(challenge || '', { status: 200 })
  }
  return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
}

/**
 * Inbound WhatsApp Business Webhook (POST)
 * Automatically matches incoming customer phone numbers to an existing Customer Lead Card
 * (or auto-creates a new WhatsApp Enquiry Lead Card) and logs the message + site photo!
 */
export async function POST(req: NextRequest) {
  try {
    const payload = await req.json()
    const entry = payload?.entry?.[0]
    const change = entry?.changes?.[0]?.value
    const message = change?.messages?.[0]
    if (!message) {
      return NextResponse.json({ ok: true, ignored: true })
    }

    const fromDigits = String(message.from || '').replace(/\D/g, '')
    const contactName = String(change?.contacts?.[0]?.profile?.name || `WhatsApp ${fromDigits}`)
    const textBody =
      message?.text?.body ||
      message?.image?.caption ||
      (message?.type === 'image' ? '[Site photo received via WhatsApp Business]' : `[${message?.type} received]`)

    const { projects } = await listProjects()
    const match = projects.find((p) => {
      const pWa = String(p.whatsappNumber || p.phone || '').replace(/\D/g, '')
      return pWa && fromDigits && pWa.slice(-9) === fromDigits.slice(-9)
    })

    const msgEntry = {
      id: `wa-${Date.now()}`,
      channel: 'whatsapp' as const,
      direction: 'inbound' as const,
      fromLabel: `${contactName} (WhatsApp)`,
      body: String(textBody).slice(0, 2000),
      at: new Date().toISOString(),
    }

    if (match) {
      await updateProject(match.id, { appendMessage: msgEntry })
      return NextResponse.json({ ok: true, matchedProjectId: match.id })
    }

    const created = await createProject({
      clientName: contactName,
      phone: `+${fromDigits}`,
      whatsappNumber: `+${fromDigits}`,
      leadSource: 'whatsapp',
      enquiryType: 'homeowner_retail',
      status: 'new_enquiry',
      priority: 'high',
      profileSummary: 'Incoming WhatsApp Enquiry',
      finishSummary: 'TBC',
      messages: [msgEntry],
      notes: `Auto-created from WhatsApp Business message: "${textBody}"`,
    })

    return NextResponse.json({ ok: true, createdProjectId: created.id }, { status: 201 })
  } catch (err) {
    console.error('WhatsApp webhook error:', err)
    return NextResponse.json({ error: 'Webhook processing error' }, { status: 500 })
  }
}

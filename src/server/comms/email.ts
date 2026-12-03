import { Resend } from 'resend'

let _resend: Resend | null = null

function getResend(): Resend | null {
  const key = process.env.RESEND_API_KEY
  if (!key) return null
  if (!_resend) _resend = new Resend(key)
  return _resend
}

export async function sendHoodeeEmail(params: {
  to: string | string[]
  subject: string
  html: string
  replyTo?: string
}) {
  const resend = getResend()
  if (!resend) {
    return { sent: false, reason: 'RESEND_API_KEY not configured (logged locally)' }
  }
  const from = process.env.RESEND_FROM_EMAIL || 'Hoodee Australia <quotes@hoodee.com.au>'
  const result = await resend.emails.send({
    from,
    to: params.to,
    subject: params.subject,
    html: params.html,
    replyTo: params.replyTo || process.env.HOODEE_NOTIFY_EMAIL || 'sales@hoodee.com.au',
  })
  return { sent: true, id: result.data?.id }
}

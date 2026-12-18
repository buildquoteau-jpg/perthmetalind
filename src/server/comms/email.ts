import { Resend } from 'resend'
import { getServerEnv } from '@/server/cloudflare/env'

let _resend: Resend | null = null
let _resendKey: string | null = null

async function getResend(): Promise<Resend | null> {
  const key = await getServerEnv('RESEND_API_KEY')
  if (!key) return null
  if (!_resend || _resendKey !== key) {
    _resend = new Resend(key)
    _resendKey = key
  }
  return _resend
}

export async function sendHoodeeEmail(params: {
  to: string | string[]
  subject: string
  html: string
  replyTo?: string
}) {
  const resend = await getResend()
  if (!resend) {
    return { sent: false, reason: 'RESEND_API_KEY not configured (logged locally)' }
  }
  const from =
    (await getServerEnv('RESEND_FROM_EMAIL')) || 'Hoodee Australia <quotes@hoodee.com.au>'
  const replyTo =
    params.replyTo || (await getServerEnv('HOODEE_NOTIFY_EMAIL')) || 'sales@hoodee.com.au'

  const result = await resend.emails.send({
    from,
    to: params.to,
    subject: params.subject,
    html: params.html,
    replyTo,
  })
  if (result.error) {
    console.error('Resend send error:', result.error)
    return { sent: false, reason: result.error.message || 'Resend rejected email' }
  }
  return { sent: true, id: result.data?.id }
}

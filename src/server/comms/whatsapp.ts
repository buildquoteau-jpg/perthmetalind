/**
 * Meta WhatsApp Business Cloud API Helper (Direct — $0 middleman markup)
 * Sends status notifications & handles inbound WhatsApp messages + site photos
 * directly onto David's Customer Lead Cards!
 */
export async function sendWhatsAppText(params: { toPhoneE164: string; text: string }) {
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID
  const token = process.env.WHATSAPP_ACCESS_TOKEN
  if (!phoneId || !token) {
    return { sent: false, reason: 'WHATSAPP_ACCESS_TOKEN not configured' }
  }

  const digits = params.toPhoneE164.replace(/\D/g, '')
  const res = await fetch(`https://graph.facebook.com/v22.0/${phoneId}/messages`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      to: digits,
      type: 'text',
      text: { body: params.text.slice(0, 1000) },
    }),
  })

  return { sent: res.ok, status: res.status }
}

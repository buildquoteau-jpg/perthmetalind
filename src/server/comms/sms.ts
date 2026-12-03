/**
 * ClickSend Australia (Perth, WA) SMS Helper
 * Uses ACMA-registered alphanumeric Sender ID "HOODEE" under PMI ABN 43 695 924 095.
 */
export async function sendAustraliaSms(params: { to: string; body: string }) {
  const username = process.env.CLICKSEND_USERNAME
  const apiKey = process.env.CLICKSEND_API_KEY
  if (!username || !apiKey) {
    return { sent: false, reason: 'CLICKSEND credentials not configured' }
  }

  const senderId = process.env.CLICKSEND_SENDER_ID || 'HOODEE'
  const auth = Buffer.from(`${username}:${apiKey}`).toString('base64')
  const res = await fetch('https://rest.clicksend.com/v3/sms/send', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      messages: [
        {
          source: 'hoodee-web',
          from: senderId,
          to: params.to,
          body: params.body.slice(0, 600),
        },
      ],
    }),
  })

  return { sent: res.ok, status: res.status }
}

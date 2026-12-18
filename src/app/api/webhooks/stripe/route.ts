import { NextRequest, NextResponse } from 'next/server'
import { getStripeClient } from '@/server/payments/stripe'
import { updateProject } from '@/server/repos/projectsRepo'
import { getServerEnv } from '@/server/cloudflare/env'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  const stripe = await getStripeClient()
  const webhookSecret = await getServerEnv('STRIPE_WEBHOOK_SECRET')
  if (!stripe || !webhookSecret) {
    return NextResponse.json({ error: 'Stripe webhook not configured' }, { status: 503 })
  }

  const sig = req.headers.get('stripe-signature')
  if (!sig) return NextResponse.json({ error: 'Missing signature' }, { status: 400 })

  try {
    const rawBody = await req.text()
    const event = await stripe.webhooks.constructEventAsync(rawBody, sig, webhookSecret)

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object
      const projectId = session.metadata?.projectId
      const paidAud = Math.round((session.amount_total || 0) / 100)
      if (projectId) {
        await updateProject(projectId, {
          status: 'deposit_paid',
          depositPaidAud: paidAud,
          depositPaidDate: new Date().toISOString().slice(0, 10),
          stripeCheckoutSessionId: session.id,
          logNote: `Stripe AU 50% deposit paid ($${paidAud.toLocaleString()} AUD) — ready for Booragoon Workshop PO`,
        })
      }
    }

    return NextResponse.json({ received: true })
  } catch (err) {
    console.error('Stripe webhook verification failed:', err)
    return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 400 })
  }
}

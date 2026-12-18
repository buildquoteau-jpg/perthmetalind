import Stripe from 'stripe'
import { getServerEnv } from '@/server/cloudflare/env'

let _stripe: Stripe | null = null
let _stripeKey: string | null = null

export async function getStripeClient(): Promise<Stripe | null> {
  const key = await getServerEnv('STRIPE_SECRET_KEY')
  if (!key) return null
  if (!_stripe || _stripeKey !== key) {
    _stripe = new Stripe(key, {
      httpClient: Stripe.createFetchHttpClient(),
    })
    _stripeKey = key
  }
  return _stripe
}

/**
 * Creates a server-verified Stripe Australia Checkout session.
 * Uses Stripe Dashboard payment methods (Cards, Apple/Google Pay, and PayTo/BECS once enabled).
 */
export async function createHoodeeDepositCheckout(params: {
  referenceCode: string
  clientEmail?: string
  description: string
  depositAmountCentsAud: number
  projectId: string
  successUrl: string
  cancelUrl: string
}) {
  const stripe = await getStripeClient()
  if (!stripe) return null

  return stripe.checkout.sessions.create({
    mode: 'payment',
    currency: 'aud',
    customer_email: params.clientEmail || undefined,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: 'aud',
          unit_amount: params.depositAmountCentsAud,
          product_data: {
            name: `Hoodee 50% Fabrication Deposit — ${params.referenceCode}`,
            description: params.description,
          },
        },
      },
    ],
    metadata: {
      projectId: params.projectId,
      referenceCode: params.referenceCode,
      abn: '43 695 924 095',
    },
    success_url: params.successUrl,
    cancel_url: params.cancelUrl,
  })
}

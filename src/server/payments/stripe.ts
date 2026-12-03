import Stripe from 'stripe'

let _stripe: Stripe | null = null

export function getStripeClient(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY
  if (!key) return null
  if (!_stripe) {
    _stripe = new Stripe(key)
  }
  return _stripe
}

/**
 * Creates a server-verified Stripe Australia Checkout session.
 * Enables domestic cards + Apple/Google Pay + AU BECS Direct Debit ($3.50 cap).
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
  const stripe = getStripeClient()
  if (!stripe) return null

  return stripe.checkout.sessions.create({
    mode: 'payment',
    currency: 'aud',
    customer_email: params.clientEmail || undefined,
    payment_method_types: ['card', 'au_becs_debit'],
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

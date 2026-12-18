import { NextRequest, NextResponse } from 'next/server'
import { createHoodeeDepositCheckout } from '@/server/payments/stripe'
import { listProjects } from '@/server/repos/projectsRepo'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const projectId = String(body?.projectId || '').trim()
    if (!projectId) {
      return NextResponse.json({ error: 'projectId is required' }, { status: 400 })
    }

    const { projects } = await listProjects()
    const project = projects.find((p) => p.id === projectId)
    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 })
    }

    // Server-side deposit authority: 50% of stored estimatedTotalAud
    const depositCents = Math.max(5000, Math.round(project.estimatedTotalAud * 0.5 * 100))
    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '')

    const session = await createHoodeeDepositCheckout({
      referenceCode: project.referenceCode,
      clientEmail: project.email,
      description: `${project.windowCount}× ${project.profileSummary} (${project.finishSummary})`,
      depositAmountCentsAud: depositCents,
      projectId: project.id,
      successUrl: `${siteUrl}/admin?payment=success&ref=${project.referenceCode}`,
      cancelUrl: `${siteUrl}/admin?payment=cancelled&ref=${project.referenceCode}`,
    })

    if (!session) {
      return NextResponse.json(
        {
          demoMode: true,
          message:
            'STRIPE_SECRET_KEY not configured yet. Once added in Cloudflare Workers, this creates a live Stripe AU Checkout link (Card + Apple/Google Pay + $3.50-capped PayTo/BECS).',
          depositAud: Math.round(depositCents / 100),
          referenceCode: project.referenceCode,
        },
        { status: 200 }
      )
    }

    return NextResponse.json({ checkoutUrl: session.url, sessionId: session.id })
  } catch (err) {
    console.error('POST /api/checkout error:', err)
    return NextResponse.json({ error: 'Failed to create Stripe checkout' }, { status: 500 })
  }
}

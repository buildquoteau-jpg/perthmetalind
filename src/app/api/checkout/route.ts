import { NextRequest, NextResponse } from 'next/server'
import { createHoodeeDepositCheckout } from '@/server/payments/stripe'
import { listProjects } from '@/server/repos/projectsRepo'
import { getServerEnv } from '@/server/cloudflare/env'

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
    const siteUrl = (
      (await getServerEnv('NEXT_PUBLIC_SITE_URL')) ||
      req.nextUrl.origin ||
      'https://hoodee.com.au'
    ).replace(/\/$/, '')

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
            'STRIPE_SECRET_KEY not configured in Cloudflare Workers Variables & Secrets yet.',
          depositAud: Math.round(depositCents / 100),
          referenceCode: project.referenceCode,
        },
        { status: 200 }
      )
    }

    return NextResponse.json({ checkoutUrl: session.url, sessionId: session.id })
  } catch (err) {
    console.error('POST /api/checkout error:', err)
    const detail = err instanceof Error ? err.message : 'Failed to create Stripe checkout'
    return NextResponse.json({ error: detail }, { status: 500 })
  }
}

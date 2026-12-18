import { NextRequest, NextResponse } from 'next/server'
import { getAnalyticsSummary, recordAnalyticsEvent } from '@/server/repos/projectsRepo'
import { requireAdminAccess } from '@/server/cloudflare/access'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const auth = await requireAdminAccess(req)
  if (!auth.ok) return auth.response
  try {
    const summary = await getAnalyticsSummary()
    return NextResponse.json(summary, { headers: { 'Cache-Control': 'no-store' } })
  } catch (err) {
    console.error('GET /api/analytics error:', err)
    return NextResponse.json({ error: 'Failed to load analytics' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    await recordAnalyticsEvent({
      eventType: String(body?.eventType || 'page_view').slice(0, 60),
      path: String(body?.path || '/').slice(0, 200),
      deviceType: String(body?.deviceType || 'desktop').slice(0, 20),
      meta: body?.meta && typeof body.meta === 'object' ? body.meta : {},
    })
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 })
  }
}

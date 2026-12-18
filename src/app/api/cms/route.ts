import { NextRequest, NextResponse } from 'next/server'
import { getCmsConfig, saveCmsConfig } from '@/server/repos/projectsRepo'
import { requireAdminAccess } from '@/server/cloudflare/access'
import type { TeaserEditConfig } from '@/domain/types'

export const dynamic = 'force-dynamic'

export async function GET() {
  const config = await getCmsConfig()
  return NextResponse.json({ config }, { headers: { 'Cache-Control': 'no-store' } })
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminAccess(req)
  if (!auth.ok) return auth.response
  try {
    const body = await req.json()
    if (body?.reset === true) {
      await saveCmsConfig(null)
      return NextResponse.json({ config: null })
    }
    const config: TeaserEditConfig = {
      texts: body?.texts && typeof body.texts === 'object' ? body.texts : {},
      images: body?.images && typeof body.images === 'object' ? body.images : {},
      sectionOrder: Array.isArray(body?.sectionOrder) ? body.sectionOrder.map(String) : [],
      hiddenSections: Array.isArray(body?.hiddenSections) ? body.hiddenSections.map(String) : [],
      customVideoUrl: typeof body?.customVideoUrl === 'string' ? body.customVideoUrl : undefined,
      updatedAt: new Date().toISOString(),
      updatedBy: auth.email || String(body?.updatedBy || 'David / Melia'),
    }
    const saved = await saveCmsConfig(config)
    return NextResponse.json({ config: saved })
  } catch (err) {
    console.error('POST /api/cms error:', err)
    return NextResponse.json({ error: 'Failed to save CMS edits' }, { status: 500 })
  }
}

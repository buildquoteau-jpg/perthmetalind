import { NextRequest, NextResponse } from 'next/server'
import { createPresignedUploadUrl, isR2Configured } from '@/server/storage/r2'
import { requireAdminAccess } from '@/server/cloudflare/access'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  const auth = await requireAdminAccess(req)
  if (!auth.ok) return auth.response
  try {
    const body = await req.json()
    const filename = String(body?.filename || 'upload.pdf').replace(/[^a-zA-Z0-9._-]/g, '_')
    const contentType = String(body?.contentType || 'application/octet-stream')
    const bucket: 'public' | 'private' = body?.bucket === 'public' ? 'public' : 'private'

    if (!isR2Configured()) {
      return NextResponse.json({
        configured: false,
        fallbackEndpoint: '/api/projects/upload',
        message: 'Cloudflare R2 credentials not set yet — use /api/projects/upload for local dev.',
      })
    }

    const key = `${bucket === 'public' ? 'media' : 'client-docs'}/${Date.now()}-${filename}`
    const presigned = await createPresignedUploadUrl({ bucket, key, contentType })
    return NextResponse.json({ configured: true, ...presigned })
  } catch (err) {
    console.error('POST /api/uploads/presign error:', err)
    return NextResponse.json({ error: 'Failed to create presigned upload URL' }, { status: 500 })
  }
}

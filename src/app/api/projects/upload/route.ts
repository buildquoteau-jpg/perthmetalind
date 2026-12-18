import { NextRequest, NextResponse } from 'next/server'
import { promises as fs } from 'node:fs'
import path from 'node:path'
import type { AttachmentKind, LeadAttachment } from '@/domain/types'
import { updateProject } from '@/server/repos/projectsRepo'
import { requireAdminAccess } from '@/server/cloudflare/access'

export const dynamic = 'force-dynamic'

const ALLOWED_KINDS: AttachmentKind[] = [
  'site_photo',
  'quote_pdf',
  'shop_drawing',
  'house_plan',
  'workshop_po',
]

export async function POST(req: NextRequest) {
  const auth = await requireAdminAccess(req)
  if (!auth.ok) return auth.response
  try {
    const form = await req.formData()
    const file = form.get('file')
    const projectId = String(form.get('projectId') || '').trim()
    const rawKind = String(form.get('kind') || 'site_photo') as AttachmentKind
    const kind: AttachmentKind = ALLOWED_KINDS.includes(rawKind) ? rawKind : 'site_photo'
    const source = (String(form.get('source') || 'manual') as LeadAttachment['source']) || 'manual'
    const note = String(form.get('note') || '').trim().slice(0, 240) || undefined

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 })
    }
    if (file.size > 4.2 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'File exceeds 4.2MB direct limit (use R2 presigned upload for larger plans).' },
        { status: 413 }
      )
    }

    const safeName = (file.name || 'attachment').replace(/[^a-zA-Z0-9._-]/g, '_')
    const id = `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
    const buffer = Buffer.from(await file.arrayBuffer())
    const contentType = file.type || 'application/octet-stream'

    let url: string
    const isLocalDev =
      process.env.NODE_ENV !== 'production' &&
      !process.env.VERCEL &&
      (req.nextUrl.hostname === 'localhost' || req.nextUrl.hostname === '127.0.0.1')

    if (!isLocalDev) {
      // Serverless/Cloudflare Workers fallback before R2 keys are wired: inline base64 data URI
      if (buffer.length > 1.8 * 1024 * 1024) {
        return NextResponse.json(
          { error: 'Direct upload limit is 1.8MB until Cloudflare R2 bucket is connected.' },
          { status: 413 }
        )
      }
      url = `data:${contentType};base64,${buffer.toString('base64')}`
    } else {
      const uploadsDir = path.join(process.cwd(), 'public', 'uploads', 'leads')
      await fs.mkdir(uploadsDir, { recursive: true })
      const outFile = `${id}-${safeName}`
      await fs.writeFile(path.join(uploadsDir, outFile), buffer)
      url = `/uploads/leads/${outFile}`
    }

    const attachment: LeadAttachment = {
      id,
      kind,
      filename: file.name || safeName,
      url,
      contentType,
      sizeBytes: buffer.length,
      source,
      uploadedAt: new Date().toISOString(),
      note,
    }

    if (projectId) {
      const updated = await updateProject(projectId, { appendAttachment: attachment })
      return NextResponse.json({ attachment, project: updated }, { status: 201 })
    }

    return NextResponse.json({ attachment }, { status: 201 })
  } catch (err) {
    console.error('POST /api/projects/upload error:', err)
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 })
  }
}

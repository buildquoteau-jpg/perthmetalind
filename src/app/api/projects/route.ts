import { NextRequest, NextResponse } from 'next/server'
import {
  createProject,
  deleteProject,
  listProjects,
  updateProject,
} from '@/server/repos/projectsRepo'
import { requireAdminAccess } from '@/server/cloudflare/access'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const auth = await requireAdminAccess(req)
  if (!auth.ok) return auth.response
  try {
    const data = await listProjects()
    return NextResponse.json(data, { headers: { 'Cache-Control': 'no-store' } })
  } catch (err) {
    console.error('GET /api/projects error:', err)
    return NextResponse.json({ error: 'Failed to load projects' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminAccess(req)
  if (!auth.ok) return auth.response
  try {
    const body = await req.json()
    if (!body?.clientName || typeof body.clientName !== 'string') {
      return NextResponse.json({ error: 'clientName is required' }, { status: 400 })
    }
    const created = await createProject(body)
    return NextResponse.json({ project: created }, { status: 201 })
  } catch (err) {
    console.error('POST /api/projects error:', err)
    return NextResponse.json({ error: 'Failed to create project lead' }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAdminAccess(req)
  if (!auth.ok) return auth.response
  try {
    const body = await req.json()
    const id = String(body?.id || '').trim()
    if (!id) {
      return NextResponse.json({ error: 'Project id is required' }, { status: 400 })
    }
    const updated = await updateProject(id, body)
    if (!updated) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 })
    }
    return NextResponse.json({ project: updated })
  } catch (err) {
    console.error('PATCH /api/projects error:', err)
    return NextResponse.json({ error: 'Failed to update project lead' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAdminAccess(req)
  if (!auth.ok) return auth.response
  try {
    const id = req.nextUrl.searchParams.get('id') || ''
    if (!id) return NextResponse.json({ error: 'Project id is required' }, { status: 400 })
    const removed = await deleteProject(id)
    if (!removed) return NextResponse.json({ error: 'Project not found' }, { status: 404 })
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('DELETE /api/projects error:', err)
    return NextResponse.json({ error: 'Failed to delete project' }, { status: 500 })
  }
}

import type { Metadata } from 'next'
import AdminPortalClient from '@/components/admin/AdminPortalClient'
import { getCloudflareAccessUser } from '@/server/cloudflare/access'
import { getAnalyticsSummary, listProjects } from '@/server/repos/projectsRepo'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Owner Portal · Projects CRM & Website Analytics',
  robots: { index: false, follow: false },
}

export default async function AdminPage() {
  const [{ projects, mode }, analytics, accessUser] = await Promise.all([
    listProjects(),
    getAnalyticsSummary(),
    getCloudflareAccessUser(),
  ])

  return (
    <AdminPortalClient
      initialProjects={projects}
      initialMode={mode}
      initialAnalytics={analytics}
      authenticatedEmail={accessUser.email}
    />
  )
}

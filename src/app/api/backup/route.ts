import { NextRequest, NextResponse } from 'next/server'
import { requireAdminAccess } from '@/server/cloudflare/access'
import {
  getAnalyticsSummary,
  getCmsConfig,
  listProjects,
} from '@/server/repos/projectsRepo'

export const dynamic = 'force-dynamic'

function csvEscape(val: unknown): string {
  const s = val == null ? '' : String(val)
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`
  }
  return s
}

export async function GET(req: NextRequest) {
  const auth = await requireAdminAccess(req)
  if (!auth.ok) return auth.response

  try {
    const format = (req.nextUrl.searchParams.get('format') || 'json').toLowerCase()
    const dateStamp = new Date().toISOString().slice(0, 10)
    const { projects, mode } = await listProjects()

    if (format === 'csv') {
      const headers = [
        'Reference',
        'Client Name',
        'Company',
        'Email',
        'Phone',
        'WhatsApp',
        'Site Address',
        'Suburb / State',
        'Postcode',
        'Lead Source',
        'Enquiry Type',
        'Status',
        'Priority',
        'Window Count',
        'Profile Summary',
        'Finish Summary',
        'Estimated Total (AUD)',
        'Deposit Paid (AUD)',
        'Enquiry Date',
        'Quote Sent Date',
        'Deposit Paid Date',
        'Target Dispatch Date',
        'Next Action',
        'Next Action Due',
        'Referred By',
        'Notes',
        'Attachments',
        'Messages',
        'Created At',
        'Updated At',
      ]

      const rows = projects.map((p) =>
        [
          p.referenceCode,
          p.clientName,
          p.companyName || '',
          p.email || '',
          p.phone || '',
          p.whatsappNumber || '',
          p.siteAddress || '',
          p.suburbState,
          p.postcode || '',
          p.leadSource,
          p.enquiryType,
          p.status,
          p.priority,
          p.windowCount,
          p.profileSummary,
          p.finishSummary,
          p.estimatedTotalAud,
          p.depositPaidAud,
          p.enquiryDate,
          p.quoteSentDate || '',
          p.depositPaidDate || '',
          p.targetDispatchDate || '',
          p.nextAction,
          p.nextActionDue || '',
          p.referredBy || '',
          p.notes || '',
          p.attachments.length,
          p.messages.length,
          p.createdAt,
          p.updatedAt,
        ]
          .map(csvEscape)
          .join(',')
      )

      // UTF-8 BOM ensures Excel opens accented characters / AU dollar symbols cleanly
      const csv = '\uFEFF' + [headers.map(csvEscape).join(','), ...rows].join('\r\n')
      return new NextResponse(csv, {
        status: 200,
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="hoodee-crm-leads-${dateStamp}.csv"`,
          'Cache-Control': 'no-store',
        },
      })
    }

    const [cmsConfig, analytics] = await Promise.all([
      getCmsConfig(),
      getAnalyticsSummary(),
    ])

    const payload = {
      exportedAt: new Date().toISOString(),
      exportedBy: auth.email || 'admin',
      site: 'https://hoodee.com.au',
      storageMode: mode,
      projectCount: projects.length,
      projects,
      cmsConfig,
      analytics,
    }

    return new NextResponse(JSON.stringify(payload, null, 2), {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Disposition': `attachment; filename="hoodee-full-backup-${dateStamp}.json"`,
        'Cache-Control': 'no-store',
      },
    })
  } catch (err) {
    console.error('GET /api/backup error:', err)
    return NextResponse.json({ error: 'Backup export failed' }, { status: 500 })
  }
}

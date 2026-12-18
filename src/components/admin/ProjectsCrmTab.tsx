'use client'

import React, { useMemo, useState } from 'react'
import {
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  CreditCard,
  FileText,
  Filter,
  Image as ImageIcon,
  Mail,
  MapPin,
  MessageCircle,
  Paperclip,
  Phone,
  Plus,
  Search,
  Send,
  Sparkles,
  Upload,
  UserPlus,
  X,
} from 'lucide-react'
import type {
  AttachmentKind,
  EnquiryType,
  LeadSource,
  ProjectLead,
  ProjectPriority,
  ProjectStatus,
} from '@/domain/types'
import {
  ENQUIRY_TYPE_META,
  LEAD_SOURCE_META,
  PROJECT_STATUS_META,
  buildWhatsAppLink,
} from '@/domain/crm/workflows'

interface ProjectsCrmTabProps {
  projects: ProjectLead[]
  storageMode: string
  onRefresh: () => Promise<void>
  onOpenPoForProject: (project: ProjectLead) => void
}

export default function ProjectsCrmTab({
  projects,
  storageMode,
  onRefresh,
  onOpenPoForProject,
}: ProjectsCrmTabProps) {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [sourceFilter, setSourceFilter] = useState<string>('all')
  const [typeFilter, setTypeFilter] = useState<string>('all')
  const [expandedId, setExpandedId] = useState<string | null>(projects[0]?.id || null)
  const [showNewModal, setShowNewModal] = useState(false)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  // Quick log message state per expanded card
  const [msgChannel, setMsgChannel] = useState<'whatsapp' | 'email' | 'sms' | 'phone_note'>('whatsapp')
  const [msgDirection, setMsgDirection] = useState<'inbound' | 'outbound'>('inbound')
  const [msgSubject, setMsgSubject] = useState('')
  const [msgBody, setMsgBody] = useState('')
  const [uploadKind, setUploadKind] = useState<AttachmentKind>('site_photo')

  // New Lead form state
  const [form, setForm] = useState({
    clientName: '',
    companyName: '',
    email: '',
    phone: '',
    whatsappNumber: '',
    suburbState: 'Perth, WA',
    postcode: '6104',
    leadSource: 'whatsapp' as LeadSource,
    enquiryType: 'homeowner_retail' as EnquiryType,
    priority: 'normal' as ProjectPriority,
    windowCount: 4,
    profileSummary: 'U-Hood · 3mm Folded Alu',
    finishSummary: 'Colorbond Monument Matt',
    estimatedTotalAud: 4800,
    referredBy: '',
    notes: '',
  })

  function showToast(msg: string) {
    setToast(msg)
    setTimeout(() => setToast(null), 4000)
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return projects.filter((p) => {
      if (statusFilter !== 'all' && p.status !== statusFilter) return false
      if (sourceFilter !== 'all' && p.leadSource !== sourceFilter) return false
      if (typeFilter !== 'all' && p.enquiryType !== typeFilter) return false
      if (!q) return true
      return (
        p.clientName.toLowerCase().includes(q) ||
        p.referenceCode.toLowerCase().includes(q) ||
        (p.companyName || '').toLowerCase().includes(q) ||
        p.suburbState.toLowerCase().includes(q) ||
        p.profileSummary.toLowerCase().includes(q) ||
        (p.referredBy || '').toLowerCase().includes(q)
      )
    })
  }, [projects, search, statusFilter, sourceFilter, typeFilter])

  const stats = useMemo(() => {
    const active = projects.filter((p) => p.status !== 'completed' && p.status !== 'lost')
    const pipelineAud = active.reduce((s, p) => s + p.estimatedTotalAud, 0)
    const depositsAud = projects.reduce((s, p) => s + p.depositPaidAud, 0)
    const whatsappCount = projects.filter((p) => p.leadSource === 'whatsapp').length
    return { activeCount: active.length, pipelineAud, depositsAud, whatsappCount }
  }, [projects])

  async function handleStatusChange(projectId: string, nextStatus: ProjectStatus) {
    setBusyId(projectId)
    try {
      await fetch('/api/projects', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: projectId, status: nextStatus }),
      })
      await onRefresh()
      showToast(`Stage updated → ${PROJECT_STATUS_META[nextStatus].label}`)
    } finally {
      setBusyId(null)
    }
  }

  async function handleCreateLead(e: React.FormEvent) {
    e.preventDefault()
    if (!form.clientName.trim()) return
    setBusyId('create')
    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (res.ok) {
        const data = await res.json()
        setShowNewModal(false)
        setExpandedId(data.project?.id || null)
        setForm({ ...form, clientName: '', companyName: '', email: '', phone: '', whatsappNumber: '', notes: '', referredBy: '' })
        await onRefresh()
        showToast(`Created Customer Lead Card ${data.project?.referenceCode}`)
      }
    } finally {
      setBusyId(null)
    }
  }

  async function handleUploadAttachment(projectId: string, file: File) {
    setBusyId(projectId)
    try {
      const fd = new FormData()
      fd.append('file', file)
      fd.append('projectId', projectId)
      fd.append('kind', uploadKind)
      fd.append('source', 'manual')
      const res = await fetch('/api/projects/upload', { method: 'POST', body: fd })
      if (res.ok) {
        await onRefresh()
        showToast(`Attached ${file.name} to lead card`)
      } else {
        const err = await res.json().catch(() => ({}))
        alert(err.error || 'Upload failed')
      }
    } finally {
      setBusyId(null)
    }
  }

  async function handleLogMessage(project: ProjectLead) {
    if (!msgBody.trim()) return
    setBusyId(project.id)
    try {
      await fetch('/api/projects', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: project.id,
          appendMessage: {
            id: `msg-${Date.now()}`,
            channel: msgChannel,
            direction: msgDirection,
            fromLabel:
              msgDirection === 'inbound'
                ? `${project.clientName} (${msgChannel.toUpperCase()})`
                : `David Borg (${msgChannel.toUpperCase()})`,
            subject: msgChannel === 'email' && msgSubject.trim() ? msgSubject.trim() : undefined,
            body: msgBody.trim(),
            at: new Date().toISOString(),
          },
        }),
      })
      setMsgBody('')
      setMsgSubject('')
      await onRefresh()
      showToast(`Logged ${msgChannel.toUpperCase()} message on ${project.referenceCode}`)
    } finally {
      setBusyId(null)
    }
  }

  async function handleGenerateStripeDeposit(project: ProjectLead) {
    setBusyId(project.id)
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId: project.id }),
      })
      const data = await res.json()
      if (data.checkoutUrl) {
        window.open(data.checkoutUrl, '_blank', 'noopener,noreferrer')
        showToast(`Stripe 50% Deposit Checkout opened for ${project.referenceCode}!`)
      } else {
        showToast(
          data.error ||
            data.message ||
            `50% Deposit ($${Math.round(project.estimatedTotalAud * 0.5).toLocaleString()} AUD) ready — add STRIPE_SECRET_KEY in Cloudflare Workers Settings → Variables and secrets.`
        )
      }
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-6">
      {toast && (
        <div className="rounded-xl bg-emerald-600 text-white px-4 py-2.5 text-xs font-semibold flex items-center justify-between shadow-lg">
          <span>✓ {toast}</span>
          <button type="button" onClick={() => setToast(null)}><X className="w-4 h-4" /></button>
        </div>
      )}

      {/* Top KPI Summary Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-zinc-200 bg-white p-4">
          <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-500">Active Leads &amp; Projects</div>
          <div className="text-2xl font-bold text-zinc-900 mt-1">{stats.activeCount}</div>
          <div className="text-[11px] text-zinc-500 mt-0.5">{projects.length} total cards in CRM</div>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-white p-4">
          <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-500">Active Quote Pipeline</div>
          <div className="text-2xl font-bold text-zinc-900 mt-1 font-mono">
            ${stats.pipelineAud.toLocaleString()}
          </div>
          <div className="text-[11px] text-zinc-500 mt-0.5">AUD inc. GST</div>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4">
          <div className="text-[11px] font-mono uppercase tracking-wider text-emerald-700">Deposits Collected</div>
          <div className="text-2xl font-bold text-emerald-900 mt-1 font-mono">
            ${stats.depositsAud.toLocaleString()}
          </div>
          <div className="text-[11px] text-emerald-700 mt-0.5">Stripe PayTo / Bank EFT</div>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-white p-4">
          <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-500">WhatsApp &amp; Email Sync</div>
          <div className="text-sm font-bold text-zinc-900 mt-1.5 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            Webhooks Ready ({storageMode})
          </div>
          <div className="text-[11px] text-zinc-500 mt-0.5">
            {stats.whatsappCount} WhatsApp leads · CC <code>leads@inbound</code>
          </div>
        </div>
      </div>

      {/* WhatsApp Business & Email Auto-Sync Explainer Strip */}
      <div className="rounded-xl border border-zinc-200 bg-zinc-900 text-zinc-100 p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="space-y-0.5">
          <div className="font-semibold text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#e69a74]" />
            Direct WhatsApp Business &amp; Email Integration Ready
          </div>
          <p className="text-zinc-400">
            Incoming WhatsApp site photos &amp; messages sync via <code className="text-[#f2c3aa]">/api/webhooks/whatsapp</code>. Forward or CC any client email (with plans/Quote PDFs) to <code className="text-[#f2c3aa]">leads@inbound.hoodee.com.au</code> (<code className="text-zinc-300">/api/webhooks/email</code>) to auto-attach straight onto their card.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowNewModal(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#b8643c] hover:bg-[#9f512c] text-white font-semibold transition shrink-0"
        >
          <Plus className="w-4 h-4" />
          New Lead / Project Card
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="rounded-xl border border-zinc-200 bg-white p-3.5 flex flex-wrap items-center gap-2.5 text-xs">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search client, ref (HD-1041), suburb, company, referrer..."
            className="w-full pl-8 pr-3 py-2 rounded-lg border border-zinc-300 bg-zinc-50 text-zinc-900 focus:outline-none focus:border-zinc-900"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Filter className="w-3.5 h-3.5 text-zinc-400 hidden sm:block" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-2.5 py-2 rounded-lg border border-zinc-300 bg-white text-zinc-800"
          >
            <option value="all">All Stages</option>
            {Object.entries(PROJECT_STATUS_META).map(([k, v]) => (
              <option key={k} value={k}>{v.label}</option>
            ))}
          </select>
          <select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            className="px-2.5 py-2 rounded-lg border border-zinc-300 bg-white text-zinc-800"
          >
            <option value="all">All Lead Sources</option>
            {Object.entries(LEAD_SOURCE_META).map(([k, v]) => (
              <option key={k} value={k}>{v.label}</option>
            ))}
          </select>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-2.5 py-2 rounded-lg border border-zinc-300 bg-white text-zinc-800"
          >
            <option value="all">All Enquiry Types</option>
            {Object.entries(ENQUIRY_TYPE_META).map(([k, v]) => (
              <option key={k} value={k}>{v.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* INDIVIDUAL CUSTOMER LEAD & PROJECT CARDS */}
      <div className="space-y-4">
        {filtered.map((proj) => {
          const isOpen = expandedId === proj.id
          const srcMeta = LEAD_SOURCE_META[proj.leadSource]
          const typeMeta = ENQUIRY_TYPE_META[proj.enquiryType]
          const statusMeta = PROJECT_STATUS_META[proj.status]
          const waHref = buildWhatsAppLink(
            proj.whatsappNumber || proj.phone,
            `Hi ${proj.clientName.split(' ')[0]}, David from Hoodee here regarding ${proj.referenceCode} (${proj.profileSummary}).`
          )
          const mailHref = proj.email
            ? `mailto:${proj.email}?cc=leads@inbound.hoodee.com.au&subject=${encodeURIComponent(
                `Hoodee ${proj.referenceCode} — ${proj.profileSummary}`
              )}`
            : undefined

          return (
            <article
              key={proj.id}
              className={`rounded-2xl border bg-white shadow-xs transition overflow-hidden ${
                proj.priority === 'urgent'
                  ? 'border-amber-400 ring-1 ring-amber-200'
                  : 'border-zinc-200'
              }`}
            >
              {/* Card Header & Key Meta */}
              <div className="p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-zinc-900 text-white">
                        {proj.referenceCode}
                      </span>
                      <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${srcMeta.badgeClass}`}>
                        Source: {srcMeta.label}
                      </span>
                      <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-zinc-100 text-zinc-700 border border-zinc-200">
                        {typeMeta.label}
                      </span>
                      {proj.priority === 'urgent' && (
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 border border-rose-200">
                          Urgent
                        </span>
                      )}
                      {proj.referredBy && (
                        <span className="text-[11px] text-purple-700 font-medium">
                          · Ref: {proj.referredBy}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-baseline gap-2">
                      <h3 className="text-lg font-bold text-zinc-900">{proj.clientName}</h3>
                      {proj.companyName && (
                        <span className="text-xs font-semibold text-zinc-500">({proj.companyName})</span>
                      )}
                      <span className="inline-flex items-center gap-1 text-xs text-zinc-500">
                        <MapPin className="w-3.5 h-3.5" />
                        {proj.siteAddress ? `${proj.siteAddress}, ` : ''}
                        {proj.suburbState} {proj.postcode || ''}
                      </span>
                    </div>

                    {/* Contact Details Bar (Direct 1-Click Call / Email / WhatsApp) */}
                    <div className="flex flex-wrap items-center gap-2 pt-0.5 text-xs">
                      {proj.phone && (
                        <a
                          href={`tel:${proj.phone.replace(/\s+/g, '')}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-50 border border-zinc-200 text-zinc-700 hover:bg-zinc-100"
                        >
                          <Phone className="w-3 h-3 text-zinc-500" />
                          {proj.phone}
                        </a>
                      )}
                      {mailHref && (
                        <a
                          href={mailHref}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-50 border border-zinc-200 text-zinc-700 hover:bg-zinc-100"
                          title="Reply via email (auto-CCs Hoodee CRM)"
                        >
                          <Mail className="w-3 h-3 text-sky-600" />
                          {proj.email}
                        </a>
                      )}
                      <a
                        href={waHref}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold hover:bg-emerald-100"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        WhatsApp Client
                      </a>
                    </div>
                  </div>

                  {/* Right Side: Financials + Live Stage Dropdown */}
                  <div className="flex flex-col items-end gap-2">
                    <div className="text-right">
                      <div className="text-xl font-bold font-mono text-zinc-900">
                        ${proj.estimatedTotalAud.toLocaleString()}
                      </div>
                      <div className="text-[11px] text-zinc-500 font-mono">
                        {proj.depositPaidAud > 0 ? (
                          <span className="text-emerald-700 font-semibold">
                            ✓ Deposit Paid: ${proj.depositPaidAud.toLocaleString()}
                          </span>
                        ) : (
                          <span>50% Deposit: ${Math.round(proj.estimatedTotalAud * 0.5).toLocaleString()}</span>
                        )}
                      </div>
                    </div>

                    <select
                      disabled={busyId === proj.id}
                      value={proj.status}
                      onChange={(e) => handleStatusChange(proj.id, e.target.value as ProjectStatus)}
                      className={`text-xs font-semibold px-3 py-1.5 rounded-lg border cursor-pointer ${statusMeta.pillClass}`}
                    >
                      {Object.entries(PROJECT_STATUS_META).map(([k, v]) => (
                        <option key={k} value={k} className="bg-white text-zinc-900">
                          {v.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Spec + Recommended Next Action Bar */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 text-xs">
                  <div className="lg:col-span-5 rounded-xl bg-zinc-50 border border-zinc-200 p-3 space-y-1">
                    <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">
                      Hood Scope ({proj.windowCount} Window{proj.windowCount === 1 ? '' : 's'})
                    </div>
                    <div className="font-semibold text-zinc-900">{proj.profileSummary}</div>
                    <div className="text-zinc-600">{proj.finishSummary}</div>
                  </div>

                  <div className="lg:col-span-7 rounded-xl bg-amber-50/70 border border-amber-200 p-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="text-[10px] font-mono uppercase tracking-wider text-amber-800 font-bold flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Recommended Next Action {proj.nextActionDue ? `· Due ${proj.nextActionDue}` : ''}
                      </div>
                      <div className="font-semibold text-zinc-900">{proj.nextAction}</div>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleGenerateStripeDeposit(proj)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-zinc-900 text-white font-semibold hover:bg-zinc-700 transition"
                      >
                        <CreditCard className="w-3.5 h-3.5" />
                        50% Deposit Link
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenPoForProject(proj)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-zinc-300 text-zinc-800 font-semibold hover:bg-zinc-100 transition"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        Workshop PO
                      </button>
                    </div>
                  </div>
                </div>

                {/* Production Dates & Timeline Strip (2-3d Drawings -> 2w Fab -> 1-2w Powder Coat) */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-[11px] pt-1">
                  <div className="rounded-lg border border-zinc-200 px-2.5 py-1.5 bg-zinc-50/60">
                    <span className="text-zinc-500 block text-[10px] font-mono">ENQUIRY</span>
                    <span className="font-mono font-semibold text-zinc-900">{proj.enquiryDate}</span>
                  </div>
                  <div className="rounded-lg border border-zinc-200 px-2.5 py-1.5 bg-zinc-50/60">
                    <span className="text-zinc-500 block text-[10px] font-mono">DRAWINGS (2–3D)</span>
                    <span className="font-mono font-semibold text-zinc-900">{proj.shopDrawingsDue || 'TBC'}</span>
                  </div>
                  <div className="rounded-lg border border-zinc-200 px-2.5 py-1.5 bg-zinc-50/60">
                    <span className="text-zinc-500 block text-[10px] font-mono">FAB DUE (2W)</span>
                    <span className="font-mono font-semibold text-zinc-900">{proj.fabricationDue || 'TBC'}</span>
                  </div>
                  <div className="rounded-lg border border-zinc-200 px-2.5 py-1.5 bg-zinc-50/60">
                    <span className="text-zinc-500 block text-[10px] font-mono">POWDER COAT (1–2W)</span>
                    <span className="font-mono font-semibold text-zinc-900">{proj.powderCoatDue || 'TBC'}</span>
                  </div>
                  <div className="rounded-lg border border-emerald-200 px-2.5 py-1.5 bg-emerald-50/40 col-span-2 sm:col-span-1">
                    <span className="text-emerald-700 block text-[10px] font-mono">TARGET DISPATCH</span>
                    <span className="font-mono font-bold text-emerald-900">{proj.targetDispatchDate || 'TBC'}</span>
                  </div>
                </div>

                {/* Expand Toggle Row */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-zinc-100 text-xs">
                  <div className="flex items-center gap-4 text-zinc-500">
                    <span className="inline-flex items-center gap-1">
                      <Paperclip className="w-3.5 h-3.5" />
                      <strong>{proj.attachments.length}</strong> Photos &amp; Quote PDFs
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MessageCircle className="w-3.5 h-3.5" />
                      <strong>{proj.messages.length}</strong> WhatsApp / Email Messages
                    </span>
                    <span className="hidden sm:inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      Last updated {new Date(proj.updatedAt).toLocaleDateString('en-AU')}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setExpandedId(isOpen ? null : proj.id)}
                    className="inline-flex items-center gap-1 font-semibold text-zinc-900 hover:text-[#9a4d2e]"
                  >
                    {isOpen ? 'Hide Photos, PDFs & Messages' : 'Open Photos, Quote PDFs & WhatsApp/Email Log'}
                    {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* EXPANDED CUSTOMER FILE: PHOTOS, QUOTE PDFs & WHATSAPP / EMAIL SYNC */}
              {isOpen && (
                <div className="border-t border-zinc-200 bg-zinc-50/70 p-5 grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs">
                  {/* LEFT: Stored Photos, Quote PDFs & House Plans */}
                  <div className="lg:col-span-6 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="font-bold text-zinc-900 flex items-center gap-1.5">
                        <ImageIcon className="w-4 h-4 text-[#9a4d2e]" />
                        Stored Site Photos, Quote PDFs &amp; Plans ({proj.attachments.length})
                      </div>
                      <div className="flex items-center gap-1.5">
                        <select
                          value={uploadKind}
                          onChange={(e) => setUploadKind(e.target.value as AttachmentKind)}
                          className="text-[11px] px-2 py-1 rounded border border-zinc-300 bg-white text-zinc-800"
                        >
                          <option value="site_photo">Site Photo</option>
                          <option value="quote_pdf">Quote PDF</option>
                          <option value="shop_drawing">Shop Drawing</option>
                          <option value="house_plan">House Plan</option>
                          <option value="workshop_po">Workshop PO</option>
                        </select>
                        <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-zinc-900 text-white font-semibold cursor-pointer hover:bg-zinc-700">
                          <Upload className="w-3 h-3" />
                          Attach File
                          <input
                            type="file"
                            accept="image/*,.pdf,.dwg,.xlsx"
                            className="hidden"
                            onChange={(e) => {
                              const f = e.target.files?.[0]
                              if (f) handleUploadAttachment(proj.id, f)
                              e.target.value = ''
                            }}
                          />
                        </label>
                      </div>
                    </div>

                    {proj.attachments.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-5 text-center text-zinc-500">
                        No photos or Quote PDFs attached yet. Upload files above, or they’ll auto-appear when sent via WhatsApp/Email.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {proj.attachments.map((att) => {
                          const isImg =
                            att.contentType.startsWith('image/') ||
                            /\.(png|jpe?g|webp|avif)$/i.test(att.url)
                          return (
                            <a
                              key={att.id}
                              href={att.url}
                              target="_blank"
                              rel="noreferrer"
                              className="rounded-xl border border-zinc-200 bg-white overflow-hidden hover:border-zinc-900 transition flex flex-col"
                            >
                              {isImg ? (
                                <div className="h-28 bg-zinc-100 overflow-hidden">
                                  {/* eslint-disable-next-line @next/next/no-img-element */}
                                  <img
                                    src={att.url}
                                    alt={att.filename}
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                              ) : (
                                <div className="h-28 bg-zinc-100 flex items-center justify-center text-zinc-500">
                                  <FileText className="w-8 h-8 text-[#9a4d2e]" />
                                </div>
                              )}
                              <div className="p-2.5 space-y-0.5">
                                <div className="flex items-center justify-between gap-1">
                                  <span className="text-[10px] font-mono uppercase font-bold text-[#9a4d2e]">
                                    {att.kind.replace('_', ' ')}
                                  </span>
                                  <span className="text-[10px] font-mono text-zinc-400">
                                    via {att.source}
                                  </span>
                                </div>
                                <div className="font-semibold text-zinc-900 truncate">{att.filename}</div>
                                {att.note && <div className="text-[11px] text-zinc-500 truncate">{att.note}</div>}
                              </div>
                            </a>
                          )
                        })}
                      </div>
                    )}

                    {proj.notes && (
                      <div className="rounded-xl border border-zinc-200 bg-white p-3 space-y-1">
                        <div className="text-[10px] font-mono uppercase text-zinc-500 font-bold">Project Notes</div>
                        <p className="text-zinc-700 leading-relaxed">{proj.notes}</p>
                      </div>
                    )}
                  </div>

                  {/* RIGHT: Unified WhatsApp Business, Email & SMS Conversation Timeline */}
                  <div className="lg:col-span-6 space-y-3">
                    <div className="font-bold text-zinc-900 flex items-center gap-1.5">
                      <MessageCircle className="w-4 h-4 text-emerald-700" />
                      WhatsApp Business, Email &amp; SMS Thread ({proj.messages.length})
                    </div>

                    <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                      {proj.messages.map((m) => (
                        <div
                          key={m.id}
                          className={`rounded-xl p-3 border space-y-1 ${
                            m.direction === 'inbound'
                              ? 'bg-white border-zinc-200'
                              : 'bg-emerald-50/60 border-emerald-200'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 text-[10px] font-mono">
                            <span className="font-bold uppercase text-zinc-700">
                              {m.channel} · {m.direction === 'inbound' ? 'IN' : 'OUT'} · {m.fromLabel}
                            </span>
                            <span className="text-zinc-400">
                              {new Date(m.at).toLocaleDateString('en-AU')}
                            </span>
                          </div>
                          {m.subject && <div className="font-bold text-zinc-900">{m.subject}</div>}
                          <p className="text-zinc-700 leading-relaxed">{m.body}</p>
                        </div>
                      ))}
                    </div>

                    {/* Quick Log WhatsApp / Email Form */}
                    <div className="rounded-xl border border-zinc-200 bg-white p-3 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          value={msgChannel}
                          onChange={(e) => setMsgChannel(e.target.value as typeof msgChannel)}
                          className="text-[11px] px-2 py-1 rounded border border-zinc-300 bg-zinc-50"
                        >
                          <option value="whatsapp">WhatsApp</option>
                          <option value="email">Email</option>
                          <option value="sms">SMS</option>
                          <option value="phone_note">Phone Call Note</option>
                        </select>
                        <select
                          value={msgDirection}
                          onChange={(e) => setMsgDirection(e.target.value as typeof msgDirection)}
                          className="text-[11px] px-2 py-1 rounded border border-zinc-300 bg-zinc-50"
                        >
                          <option value="inbound">Received from Client</option>
                          <option value="outbound">Sent by David</option>
                        </select>
                      </div>
                      {msgChannel === 'email' && (
                        <input
                          type="text"
                          value={msgSubject}
                          onChange={(e) => setMsgSubject(e.target.value)}
                          placeholder="Email subject..."
                          className="w-full px-2.5 py-1.5 rounded border border-zinc-300 text-xs"
                        />
                      )}
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={msgBody}
                          onChange={(e) => setMsgBody(e.target.value)}
                          placeholder="Paste or log a WhatsApp chat, email summary, or call note..."
                          className="flex-1 px-2.5 py-1.5 rounded border border-zinc-300 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => handleLogMessage(proj)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-zinc-900 text-white font-semibold hover:bg-zinc-700"
                        >
                          <Send className="w-3 h-3" /> Log
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </article>
          )
        })}
      </div>

      {/* NEW LEAD / PROJECT CARD MODAL */}
      {showNewModal && (
        <div
          onClick={() => setShowNewModal(false)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleCreateLead}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl border border-zinc-200 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
          >
            <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-zinc-900">
                <UserPlus className="w-4 h-4 text-[#9a4d2e]" />
                Add New Customer Lead / Project Card
              </div>
              <button type="button" onClick={() => setShowNewModal(false)}>
                <X className="w-5 h-5 text-zinc-500" />
              </button>
            </div>
            <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-zinc-700 mb-1">Client Name *</label>
                <input
                  required
                  value={form.clientName}
                  onChange={(e) => setForm({ ...form, clientName: e.target.value })}
                  placeholder="e.g. James & Sarah Walker"
                  className="w-full px-3 py-2 rounded-lg border border-zinc-300"
                />
              </div>
              <div>
                <label className="block font-semibold text-zinc-700 mb-1">Company / Architect / Builder</label>
                <input
                  value={form.companyName}
                  onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                  placeholder="Optional"
                  className="w-full px-3 py-2 rounded-lg border border-zinc-300"
                />
              </div>
              <div>
                <label className="block font-semibold text-zinc-700 mb-1">Email</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="client@example.com.au"
                  className="w-full px-3 py-2 rounded-lg border border-zinc-300"
                />
              </div>
              <div>
                <label className="block font-semibold text-zinc-700 mb-1">Phone / WhatsApp</label>
                <input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value, whatsappNumber: e.target.value })}
                  placeholder="0412 345 678"
                  className="w-full px-3 py-2 rounded-lg border border-zinc-300"
                />
              </div>
              <div>
                <label className="block font-semibold text-zinc-700 mb-1">Suburb &amp; State</label>
                <input
                  value={form.suburbState}
                  onChange={(e) => setForm({ ...form, suburbState: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-zinc-300"
                />
              </div>
              <div>
                <label className="block font-semibold text-zinc-700 mb-1">Postcode</label>
                <input
                  value={form.postcode}
                  onChange={(e) => setForm({ ...form, postcode: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-zinc-300"
                />
              </div>
              <div>
                <label className="block font-semibold text-zinc-700 mb-1">Lead Source</label>
                <select
                  value={form.leadSource}
                  onChange={(e) => setForm({ ...form, leadSource: e.target.value as LeadSource })}
                  className="w-full px-3 py-2 rounded-lg border border-zinc-300 bg-white"
                >
                  {Object.entries(LEAD_SOURCE_META).map(([k, v]) => (
                    <option key={k} value={k}>{v.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-zinc-700 mb-1">Enquiry Type</label>
                <select
                  value={form.enquiryType}
                  onChange={(e) => setForm({ ...form, enquiryType: e.target.value as EnquiryType })}
                  className="w-full px-3 py-2 rounded-lg border border-zinc-300 bg-white"
                >
                  {Object.entries(ENQUIRY_TYPE_META).map(([k, v]) => (
                    <option key={k} value={k}>{v.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-zinc-700 mb-1">Hood Profile Summary</label>
                <input
                  value={form.profileSummary}
                  onChange={(e) => setForm({ ...form, profileSummary: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-zinc-300"
                />
              </div>
              <div>
                <label className="block font-semibold text-zinc-700 mb-1">Est. Value (AUD inc GST)</label>
                <input
                  type="number"
                  value={form.estimatedTotalAud}
                  onChange={(e) => setForm({ ...form, estimatedTotalAud: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg border border-zinc-300 font-mono"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold text-zinc-700 mb-1">Referred By (Architect / Builder / Contact)</label>
                <input
                  value={form.referredBy}
                  onChange={(e) => setForm({ ...form, referredBy: e.target.value })}
                  placeholder="Optional"
                  className="w-full px-3 py-2 rounded-lg border border-zinc-300"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold text-zinc-700 mb-1">Notes</label>
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Wall substrate, upper storey wind note, special colour..."
                  className="w-full px-3 py-2 rounded-lg border border-zinc-300"
                />
              </div>
            </div>
            <div className="px-6 py-4 border-t border-zinc-200 flex justify-end gap-2 text-xs">
              <button
                type="button"
                onClick={() => setShowNewModal(false)}
                className="px-4 py-2 rounded-lg border border-zinc-300 text-zinc-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busyId === 'create'}
                className="px-5 py-2 rounded-lg bg-zinc-900 text-white font-semibold hover:bg-zinc-700"
              >
                Create Lead Card
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}

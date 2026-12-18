'use client'

import React, { useCallback, useState } from 'react'
import Link from 'next/link'
import {
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  Download,
  Edit3,
  ExternalLink,
  FolderKanban,
  Printer,
  RefreshCw,
  Sliders,
  Wrench,
} from 'lucide-react'
import type { ProjectLead, WebsiteAnalyticsSummary } from '@/domain/types'
import { DEFAULT_PRICING_CONFIG } from '@/domain/pricing/engine'
import ProjectsCrmTab from './ProjectsCrmTab'
import AnalyticsTab from './AnalyticsTab'

interface AdminPortalClientProps {
  initialProjects: ProjectLead[]
  initialMode: string
  initialAnalytics: WebsiteAnalyticsSummary
  authenticatedEmail?: string | null
}

type AdminTab = 'projects' | 'analytics' | 'workshop-po' | 'pricing' | 'editor'

export default function AdminPortalClient({
  initialProjects,
  initialMode,
  initialAnalytics,
  authenticatedEmail,
}: AdminPortalClientProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('projects')
  const [projects, setProjects] = useState<ProjectLead[]>(initialProjects)
  const [storageMode, setStorageMode] = useState(initialMode)
  const [analytics, setAnalytics] = useState<WebsiteAnalyticsSummary>(initialAnalytics)
  const [refreshing, setRefreshing] = useState(false)
  const [selectedPoProject, setSelectedPoProject] = useState<ProjectLead | null>(initialProjects[0] || null)
  const [pricing, setPricing] = useState(DEFAULT_PRICING_CONFIG)
  const [savedPricingToast, setSavedPricingToast] = useState(false)

  const refreshData = useCallback(async () => {
    setRefreshing(true)
    try {
      const [pRes, aRes] = await Promise.all([
        fetch('/api/projects', { cache: 'no-store' }),
        fetch('/api/analytics', { cache: 'no-store' }),
      ])
      if (pRes.ok) {
        const pd = await pRes.json()
        setProjects(pd.projects || [])
        setStorageMode(pd.mode || 'local-dev')
      }
      if (aRes.ok) {
        setAnalytics(await aRes.json())
      }
    } finally {
      setRefreshing(false)
    }
  }, [])

  function handleOpenPo(proj: ProjectLead) {
    setSelectedPoProject(proj)
    setActiveTab('workshop-po')
  }

  return (
    <div className="min-h-screen bg-[#f5f6f8] text-zinc-900">
      {/* Top Owner Portal Header */}
      <header className="no-print sticky top-0 z-40 bg-[#0b0c0e] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs text-zinc-300 hover:text-white border border-white/15 px-3 py-1.5 rounded-lg"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Live Website
            </Link>
            <div>
              <div className="text-sm font-bold tracking-wider uppercase">
                HOODEE · Owner Portal
              </div>
              <div className="text-[10px] font-mono text-[#e69a74]">
                Perth Metal Industries · Projects CRM, Analytics, Workshop POs &amp; CMS
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {authenticatedEmail && (
              <span className="hidden md:inline-flex items-center gap-1 text-[11px] font-mono px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                ✓ {authenticatedEmail}
              </span>
            )}
            <button
              type="button"
              onClick={refreshData}
              className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border border-white/20 text-zinc-200 hover:bg-white/10"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              Sync
            </button>
            <a
              href="/api/backup?format=csv"
              download
              title="Download all CRM leads as an Excel/Google Sheets CSV spreadsheet"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 text-emerald-200 hover:bg-emerald-500/20"
            >
              <Download className="w-3.5 h-3.5" />
              CSV
            </a>
            <a
              href="/api/backup?format=json"
              download
              title="Download full Hoodee database & website edits JSON backup"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border border-white/20 text-zinc-200 hover:bg-white/10"
            >
              <Download className="w-3.5 h-3.5" />
              Backup
            </a>
            <Link
              href="/?edit=1"
              className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-[#b8643c] text-white font-semibold hover:bg-[#9f512c]"
            >
              <Edit3 className="w-3.5 h-3.5" />
              Edit Live Website
            </Link>
            <Link
              href="/configure"
              className="hidden sm:inline-flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg bg-white text-zinc-900 font-semibold hover:bg-zinc-200"
            >
              3D Estimator <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex overflow-x-auto gap-1 border-t border-white/10 text-xs">
          {[
            { id: 'projects', label: `Projects & Leads CRM (${projects.length})`, icon: FolderKanban },
            { id: 'analytics', label: 'Website Analytics', icon: BarChart3 },
            { id: 'workshop-po', label: 'Booragoon Workshop POs', icon: Wrench },
            { id: 'pricing', label: 'Pricing & Lead Times', icon: Sliders },
            { id: 'editor', label: 'Live Website Editor', icon: Edit3 },
          ].map((tab) => {
            const Icon = tab.icon
            const active = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as AdminTab)}
                className={`inline-flex items-center gap-1.5 px-4 py-3 border-b-2 font-semibold whitespace-nowrap transition ${
                  active
                    ? 'border-[#e69a74] text-white'
                    : 'border-transparent text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            )
          })}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-7">
        {activeTab === 'projects' && (
          <ProjectsCrmTab
            projects={projects}
            storageMode={storageMode}
            onRefresh={refreshData}
            onOpenPoForProject={handleOpenPo}
          />
        )}

        {activeTab === 'analytics' && <AnalyticsTab summary={analytics} />}

        {activeTab === 'workshop-po' && (
          <div className="space-y-5">
            <div className="no-print flex flex-wrap items-center justify-between gap-3 bg-white border border-zinc-200 rounded-xl p-4">
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span className="font-bold text-zinc-900">Select Project for PO:</span>
                <select
                  value={selectedPoProject?.id || ''}
                  onChange={(e) =>
                    setSelectedPoProject(projects.find((p) => p.id === e.target.value) || null)
                  }
                  className="px-3 py-1.5 rounded-lg border border-zinc-300 bg-zinc-50 font-medium"
                >
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.referenceCode} — {p.clientName} ({p.suburbState})
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-zinc-900 text-white text-xs font-semibold hover:bg-zinc-700"
              >
                <Printer className="w-4 h-4" />
                Print / Save Booragoon Workshop PO
              </button>
            </div>

            {selectedPoProject && (
              <div className="bg-white border border-zinc-300 rounded-xl p-8 space-y-6 shadow-sm">
                <div className="flex items-start justify-between border-b-2 border-zinc-900 pb-4">
                  <div>
                    <div className="text-2xl font-bold tracking-[0.22em] uppercase">
                      HOODEE · WORKSHOP PO
                    </div>
                    <div className="text-xs text-zinc-500 mt-0.5">
                      Perth Metal Industries · 19A Shields Crescent, Booragoon WA · 0493 717 553 · ABN 43 695 924 095
                    </div>
                  </div>
                  <div className="text-right font-mono text-xs">
                    <div className="font-bold text-base">PO-{selectedPoProject.referenceCode}</div>
                    <div className="text-zinc-500">Target Fab Due: {selectedPoProject.fabricationDue || '2 Weeks'}</div>
                    <div className="text-zinc-500">Target Dispatch: {selectedPoProject.targetDispatchDate || 'TBC'}</div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="border border-zinc-200 rounded-lg p-3.5 space-y-1">
                    <div className="font-mono text-[10px] uppercase text-zinc-500">Client &amp; Delivery</div>
                    <div className="font-bold text-sm">{selectedPoProject.clientName}</div>
                    {selectedPoProject.companyName && <div>{selectedPoProject.companyName}</div>}
                    <div>{selectedPoProject.suburbState} {selectedPoProject.postcode}</div>
                    <div>{selectedPoProject.phone} · {selectedPoProject.email}</div>
                  </div>
                  <div className="border border-zinc-200 rounded-lg p-3.5 space-y-1">
                    <div className="font-mono text-[10px] uppercase text-zinc-500">Fabrication &amp; Powder-Coater Spec</div>
                    <div className="font-bold text-sm">{selectedPoProject.profileSummary}</div>
                    <div>Finish: <strong>{selectedPoProject.finishSummary}</strong></div>
                    <div>Units: <strong>{selectedPoProject.windowCount} Window Hoods</strong></div>
                    <div>Hardware: 316 SS M6 Corner Bolts + M8×90 Coach Screws &amp; Mungo Plugs</div>
                  </div>
                </div>

                {selectedPoProject.notes && (
                  <div className="border border-amber-200 bg-amber-50 rounded-lg p-3.5 text-xs">
                    <strong>Workshop Notes:</strong> {selectedPoProject.notes}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === 'pricing' && (
          <div className="bg-white border border-zinc-200 rounded-2xl p-6 space-y-5 max-w-3xl">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
              <div>
                <h2 className="text-lg font-bold text-zinc-900">Live Pricing &amp; Production Timeline Controls</h2>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Adjust aluminium rates, 6mm blade surcharge, and standard Booragoon WA turnaround times.
                </p>
              </div>
              {savedPricingToast && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 className="w-4 h-4" /> Saved
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
              {[
                { key: 'base3mm', label: '3mm Base / Panel ($)' },
                { key: 'area3mm', label: '3mm Area Rate ($/m²)' },
                { key: 'base5mm', label: '5mm Base / Panel ($)' },
                { key: 'area5mm', label: '5mm Area Rate ($/m²)' },
                { key: 'premMultPct', label: 'Premium Finish (+%)' },
                { key: 'blade6mmSurchargePct', label: '6mm No-Fold Blade (+%)' },
                { key: 'joinCost', label: 'Span Join Bracket ($)' },
                { key: 'gussetCost', label: 'Internal Gusset ($)' },
              ].map((field) => (
                <div key={field.key}>
                  <label className="block font-semibold text-zinc-600 mb-1">{field.label}</label>
                  <input
                    type="number"
                    value={pricing[field.key as keyof typeof pricing] as number}
                    onChange={(e) =>
                      setPricing({ ...pricing, [field.key]: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-zinc-300 font-mono"
                  />
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-zinc-100 text-xs">
              <div>
                <label className="block font-semibold text-zinc-600 mb-1">Shop Drawings Window</label>
                <input
                  value={pricing.shopDrawingsDays}
                  onChange={(e) => setPricing({ ...pricing, shopDrawingsDays: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-zinc-300 font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold text-zinc-600 mb-1">Fabrication Window</label>
                <input
                  value={pricing.fabricationWeeks}
                  onChange={(e) => setPricing({ ...pricing, fabricationWeeks: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-zinc-300 font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold text-zinc-600 mb-1">Powder Coating Window</label>
                <input
                  value={pricing.powderCoatWeeks}
                  onChange={(e) => setPricing({ ...pricing, powderCoatWeeks: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-zinc-300 font-mono"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  setSavedPricingToast(true)
                  setTimeout(() => setSavedPricingToast(false), 3000)
                }}
                className="px-5 py-2.5 rounded-lg bg-zinc-900 text-white text-xs font-semibold hover:bg-zinc-700"
              >
                Save Pricing &amp; Lead Times
              </button>
            </div>
          </div>
        )}

        {activeTab === 'editor' && (
          <div className="bg-white border border-zinc-200 rounded-2xl p-6 space-y-4 max-w-2xl">
            <h2 className="text-lg font-bold text-zinc-900">Built-In Live Click-to-Edit CMS ($0/mo)</h2>
            <p className="text-xs text-zinc-600 leading-relaxed">
              The top editor bar is completely hidden from public visitors on <strong>hoodee.com.au</strong>. Click below to open the live homepage with <strong>Edit Website Mode</strong> activated for you — click any text to edit inline, swap or upload photos, reorder or hide sections, and click <strong>Save Live Changes</strong>.
            </p>
            <Link
              href="/?edit=1"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#b8643c] text-white text-xs font-semibold hover:bg-[#9f512c]"
            >
              <Edit3 className="w-4 h-4" />
              Launch Live Website Editor
            </Link>
          </div>
        )}
      </main>
    </div>
  )
}

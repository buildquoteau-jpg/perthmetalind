'use client'

import React from 'react'
import {
  Activity,
  BarChart3,
  Download,
  ExternalLink,
  Eye,
  MapPin,
  MessageCircle,
  Monitor,
  Smartphone,
  Sun,
  TrendingUp,
} from 'lucide-react'
import type { WebsiteAnalyticsSummary } from '@/domain/types'

export default function AnalyticsTab({ summary }: { summary: WebsiteAnalyticsSummary }) {
  return (
    <div className="space-y-6">
      {/* Top KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="rounded-xl border border-zinc-200 bg-white p-4 space-y-1">
          <div className="text-[11px] font-mono uppercase text-zinc-500">Unique Visitors (30d)</div>
          <div className="text-2xl font-bold text-zinc-900 font-mono">
            {summary.kpis.uniqueVisitors.toLocaleString()}
          </div>
          <div className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" /> {summary.deviceSplit.mobilePct}% Mobile · {summary.deviceSplit.desktopPct}% Desktop
          </div>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-white p-4 space-y-1">
          <div className="text-[11px] font-mono uppercase text-zinc-500">3D Estimator &amp; Sun Calc</div>
          <div className="text-2xl font-bold text-zinc-900 font-mono">
            {summary.kpis.estimatorOpens} <span className="text-sm font-normal text-zinc-400">/ {summary.kpis.sunCalcRuns}</span>
          </div>
          <div className="text-[11px] text-zinc-500 flex items-center gap-1">
            <Sun className="w-3.5 h-3.5 text-amber-600" /> High interactive engagement
          </div>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 space-y-1">
          <div className="text-[11px] font-mono uppercase text-emerald-800">Leads, WhatsApp &amp; DWGs</div>
          <div className="text-2xl font-bold text-emerald-950 font-mono">
            {summary.kpis.quotesSubmitted + summary.kpis.whatsappClicks}
          </div>
          <div className="text-[11px] text-emerald-700 font-semibold">
            {summary.kpis.conversionRatePct}% visit-to-lead · {summary.kpis.dwgDownloads} DWG specs
          </div>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-white p-4 space-y-1">
          <div className="text-[11px] font-mono uppercase text-zinc-500">Avg. Quote Value</div>
          <div className="text-2xl font-bold text-zinc-900 font-mono">
            ${summary.kpis.avgQuoteValueAud.toLocaleString()}
          </div>
          <div className="text-[11px] text-zinc-500">AUD inc. GST (multi-window)</div>
        </div>
      </div>

      {/* Conversion Funnel + Microsoft Clarity Heatmaps */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-[#9a4d2e] font-bold">
                Conversion Funnel · Drop-Off Tracker
              </div>
              <h3 className="text-base font-bold text-zinc-900">
                Visitor → 3D Configurator → Lead → 50% Deposit
              </h3>
            </div>
            <BarChart3 className="w-5 h-5 text-zinc-400" />
          </div>

          <div className="space-y-3">
            {summary.funnel.map((step) => (
              <div key={step.stage} className="space-y-1 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-zinc-800">{step.stage}</span>
                  <span className="font-mono text-zinc-600">
                    <strong>{step.count.toLocaleString()}</strong> ({step.pctOfVisitors}%)
                  </span>
                </div>
                <div className="w-full h-3 rounded-full bg-zinc-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-zinc-900 to-[#b8643c]"
                    style={{ width: `${Math.max(4, step.pctOfVisitors)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Microsoft Clarity Session Replays & Heatmaps Card */}
        <div className="lg:col-span-5 rounded-2xl border border-zinc-200 bg-zinc-900 text-white p-5 sm:p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 text-[10px] font-mono uppercase tracking-wider text-[#e69a74]">
              <Eye className="w-3.5 h-3.5" />
              Free UX Heatmaps &amp; Session Replays
            </div>
            <h3 className="text-lg font-bold">Microsoft Clarity Live Integration</h3>
            <p className="text-xs text-zinc-300 leading-relaxed">
              Watch real anonymised click heatmaps and screen recordings showing exactly where homeowners tap inside the 3D Configurator, which CAD details architects zoom into, and where visitors hesitate.
            </p>
            <div className="rounded-xl bg-white/5 border border-white/10 p-3 text-xs space-y-1.5 font-mono">
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">Status:</span>
                <span className={summary.clarityConfigured ? 'text-emerald-400 font-bold' : 'text-amber-300'}>
                  {summary.clarityConfigured ? `Connected (${summary.clarityProjectId})` : 'Ready — Add NEXT_PUBLIC_CLARITY_PROJECT_ID'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">Cost:</span>
                <span className="text-emerald-400">$0 / month forever</span>
              </div>
            </div>
          </div>

          <a
            href="https://clarity.microsoft.com/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-white text-zinc-900 text-xs font-semibold hover:bg-zinc-200 transition"
          >
            Open Microsoft Clarity Heatmaps <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Lead Source ROI Table */}
      <div className="rounded-2xl border border-zinc-200 bg-white overflow-hidden">
        <div className="px-5 py-3.5 border-b border-zinc-200 flex items-center justify-between">
          <h3 className="text-sm font-bold text-zinc-900 flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#9a4d2e]" />
            Lead Source &amp; Pipeline Performance (Synced With Projects CRM)
          </h3>
          <span className="text-[11px] font-mono text-zinc-500">{summary.periodLabel}</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-zinc-50 border-b border-zinc-200 text-[10px] font-mono uppercase text-zinc-500">
              <tr>
                <th className="py-2.5 px-5">Lead Source</th>
                <th className="py-2.5 px-5">Active Cards</th>
                <th className="py-2.5 px-5">Pipeline Value (AUD)</th>
                <th className="py-2.5 px-5">Close Rate Benchmark</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {summary.leadSourceBreakdown.map((row) => (
                <tr key={row.source}>
                  <td className="py-2.5 px-5 font-semibold text-zinc-900">{row.label}</td>
                  <td className="py-2.5 px-5 font-mono">{row.leads}</td>
                  <td className="py-2.5 px-5 font-mono font-semibold text-zinc-900">
                    ${row.pipelineValueAud.toLocaleString()}
                  </td>
                  <td className="py-2.5 px-5 font-mono text-emerald-700 font-semibold">
                    {row.conversionPct}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom 3 Insight Cards: Top Profiles, Top Finishes, Top AU Locations */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs">
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 space-y-3">
          <h4 className="font-bold text-zinc-900">Most Configured Profiles (3D)</h4>
          <div className="space-y-2">
            {summary.topProfiles.map((p) => (
              <div key={p.name} className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-zinc-700">{p.name}</span>
                  <span className="font-mono font-semibold">{p.sharePct}%</span>
                </div>
                <div className="h-2 rounded-full bg-zinc-100 overflow-hidden">
                  <div className="h-full bg-zinc-900 rounded-full" style={{ width: `${p.sharePct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-5 space-y-3">
          <h4 className="font-bold text-zinc-900">Top Selected Finishes</h4>
          <div className="space-y-2">
            {summary.topFinishes.map((f) => (
              <div key={f.name} className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className="w-4 h-4 rounded border border-zinc-300 shrink-0"
                    style={{ backgroundColor: f.hex }}
                  />
                  <span className="text-zinc-700">{f.name}</span>
                </div>
                <span className="font-mono font-semibold">{f.sharePct}%</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-5 space-y-3">
          <h4 className="font-bold text-zinc-900 flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#9a4d2e]" />
            Visitor Locations (Australia)
          </h4>
          <div className="space-y-2">
            {summary.topLocations.map((loc) => (
              <div key={loc.city} className="flex items-center justify-between gap-2">
                <span className="text-zinc-700">{loc.city}</span>
                <span className="font-mono font-semibold">{loc.sharePct}%</span>
              </div>
            ))}
          </div>
          <div className="pt-2 border-t border-zinc-100 flex items-center justify-between text-[11px] text-zinc-500">
            <span className="inline-flex items-center gap-1"><Smartphone className="w-3 h-3" /> Mobile {summary.deviceSplit.mobilePct}%</span>
            <span className="inline-flex items-center gap-1"><Monitor className="w-3 h-3" /> Desktop {summary.deviceSplit.desktopPct}%</span>
            <span className="inline-flex items-center gap-1"><MessageCircle className="w-3 h-3" /> {summary.kpis.whatsappClicks} WA</span>
            <span className="inline-flex items-center gap-1"><Download className="w-3 h-3" /> {summary.kpis.dwgDownloads} DWG</span>
          </div>
        </div>
      </div>
    </div>
  )
}

'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight, Box, Check, Clock, MapPin, Palette, Truck } from 'lucide-react'
import SiteHeader from './SiteHeader'
import SiteFooter from './SiteFooter'
import {
  AUSTRALIA_POSTAGE_REGIONS,
  COMPANY,
  FINISHES,
  PERTH_REGIONS,
  PRODUCTION_TIMELINE,
} from './siteData'

export default function FinishesClient() {
  const [activeFinish, setActiveFinish] = useState<(typeof FINISHES)[number]>(FINISHES[0])

  return (
    <div className="min-h-screen bg-[#0b0c0e] text-[#f3f3f1] flex flex-col">
      <SiteHeader />

      <main className="flex-1">
        {/* Header */}
        <section className="border-b border-white/10 bg-[#101215] py-14 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.22em] text-[#e69a74]">
                <Palette className="w-3.5 h-3.5" />
                Colours · Lead Times · Australia-Wide Delivery
              </div>
              <h1 className="text-3xl sm:text-5xl font-light tracking-tight text-white">
                Architectural finishes.{' '}
                <span className="font-semibold text-zinc-300">Delivered nationwide.</span>
              </h1>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Explore our Dulux, Colorbond, and Weathered Corten range, transparent production
                timelines from {COMPANY.address}, and flat-pack shipping across Australia.
              </p>
            </div>
            <Link
              href="/configure"
              className="inline-flex items-center gap-2 px-6 py-3.5 text-xs uppercase tracking-[0.15em] font-semibold bg-white text-[#0b0c0e] hover:bg-zinc-200 transition"
            >
              <Box className="w-4 h-4" />
              Preview Colours in 3D
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </section>

        {/* Interactive Finishes Palette */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 border-b border-white/10 space-y-8">
          <div className="space-y-1">
            <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#e69a74]">
              01 · Architectural Colour Palette
            </div>
            <h2 className="text-2xl sm:text-3xl font-light text-white">
              Dulux, Colorbond &amp; <span className="font-semibold">Weathered Corten</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-3">
              {FINISHES.map((fin) => {
                const selected = fin.name === activeFinish.name
                return (
                  <button
                    key={fin.name}
                    type="button"
                    onClick={() => setActiveFinish(fin)}
                    className={`text-left border p-4 transition flex flex-col justify-between gap-4 ${
                      selected
                        ? 'border-[#e69a74] bg-[#191614] ring-1 ring-[#e69a74]/60'
                        : 'border-white/10 bg-[#14161a] hover:border-white/30'
                    }`}
                  >
                    <div
                      className="w-full h-16 border border-white/15 shadow-inner"
                      style={{ backgroundColor: fin.hex }}
                    />
                    <div>
                      <div className="text-sm font-semibold text-white">{fin.name}</div>
                      <div className="text-[10px] font-mono text-zinc-400 mt-0.5">{fin.range}</div>
                    </div>
                  </button>
                )
              })}
            </div>

            <div className="lg:col-span-5 border border-white/15 bg-[#14161a] p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div
                  className="w-full h-32 border border-white/20 shadow-lg"
                  style={{ backgroundColor: activeFinish.hex }}
                />
                <div className="space-y-1">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-[#e69a74]">
                    {activeFinish.code}
                  </div>
                  <h3 className="text-2xl font-semibold text-white">{activeFinish.name}</h3>
                  <div className="text-xs text-zinc-400">{activeFinish.range}</div>
                </div>
                <p className="text-sm text-zinc-300 leading-relaxed">{activeFinish.notes}</p>
                <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-white/5 border border-white/15 text-xs text-zinc-200">
                  <Check className="w-3.5 h-3.5 text-[#e69a74]" />
                  {activeFinish.warranty} · BAL-40 Non-Combustible Aluminium
                </div>
              </div>
              <Link
                href="/configure"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 text-xs uppercase tracking-[0.15em] font-semibold bg-[#b8643c] text-white hover:bg-[#9f512c] transition"
              >
                Configure a Hood in {activeFinish.name}
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* Estimated Production Lead Times */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 border-b border-white/10 space-y-8">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.2em] text-[#e69a74]">
              <Clock className="w-3.5 h-3.5" />
              02 · Estimated Production Time
            </div>
            <h2 className="text-2xl sm:text-3xl font-light text-white">
              Transparent local fabrication —{' '}
              <span className="font-semibold">{COMPANY.madeIn}.</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {PRODUCTION_TIMELINE.map((stage) => (
              <div
                key={stage.step}
                className="border border-white/15 bg-[#14161a] p-6 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-zinc-500">STAGE {stage.step}</span>
                  <span className="px-2.5 py-1 text-xs font-mono font-bold bg-[#b8643c]/25 text-[#f2c3aa] border border-[#e69a74]/40">
                    {stage.duration}
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-white">{stage.title}</h3>
                <p className="text-xs text-zinc-400 leading-relaxed">{stage.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Service Areas — Perth WA + Australia-Wide Flat-Pack Delivery */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 space-y-8">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.2em] text-[#e69a74]">
              <Truck className="w-3.5 h-3.5" />
              03 · Service Areas &amp; Nationwide Flat-Pack Postage
            </div>
            <h2 className="text-2xl sm:text-3xl font-light text-white">
              All of Perth WA. <span className="font-semibold">Shipped Australia-wide.</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="border border-white/15 bg-[#14161a] p-6 sm:p-7 space-y-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <MapPin className="w-4 h-4 text-[#e69a74]" />
                All Perth Metro &amp; Western Australia
              </div>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Local collection from our Booragoon WA headquarters ({COMPANY.address}) or direct
                delivery across Perth metro and regional WA.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                {PERTH_REGIONS.map((area) => (
                  <div
                    key={area}
                    className="flex items-center gap-2 text-xs text-zinc-200 bg-white/5 border border-white/10 px-3 py-2"
                  >
                    <Check className="w-3.5 h-3.5 text-[#e69a74] shrink-0" />
                    {area}
                  </div>
                ))}
              </div>
            </div>

            <div className="border border-white/15 bg-[#14161a] p-6 sm:p-7 space-y-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-white">
                <Truck className="w-4 h-4 text-[#e69a74]" />
                Interstate Flat-Pack Postage — Major Cities &amp; States
              </div>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Interlocking flat-pack kits ship affordably and safely via insured interstate
                freight straight to site or regional depot.
              </p>
              <div className="space-y-2.5 pt-2">
                {AUSTRALIA_POSTAGE_REGIONS.map((r) => (
                  <div
                    key={r.state}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs bg-white/5 border border-white/10 px-3.5 py-2.5"
                  >
                    <span className="font-mono font-bold text-[#f2c3aa]">{r.state}</span>
                    <span className="text-zinc-300">{r.cities}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}

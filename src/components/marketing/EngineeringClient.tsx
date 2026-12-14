'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight, Box, Layers, Printer, ShieldCheck, X } from 'lucide-react'
import SiteHeader from './SiteHeader'
import SiteFooter from './SiteFooter'
import WallFixingDetailsLibrary from './WallFixingDetailsLibrary'
import { COMPANY, MEDIA } from './siteData'

export default function EngineeringClient() {
  const [lightbox, setLightbox] = useState<{ src: string; title: string; subtitle: string } | null>(null)
  const [showPamphlet, setShowPamphlet] = useState(false)

  return (
    <div className="min-h-screen bg-[#0b0c0e] text-[#f3f3f1] flex flex-col">
      <SiteHeader />

      <main className="flex-1">
        {/* Page Header */}
        <section className="border-b border-white/10 bg-[#101215] py-14 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.22em] text-[#e69a74]">
                <Layers className="w-3.5 h-3.5" />
                Engineering · Connections · Original CAD Library
              </div>
              <h1 className="text-3xl sm:text-5xl font-light tracking-tight text-white">
                Interlocking precision.{' '}
                <span className="font-semibold text-zinc-300">Built to specify.</span>
              </h1>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Inspect our folded corner joints, concealed wide-span splices, redacted elevation
                CAD assemblies, and all 8 downloadable vector DWG wall fixing details.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setShowPamphlet(true)}
                className="inline-flex items-center gap-2 px-5 py-3.5 text-xs uppercase tracking-[0.15em] font-semibold border border-white/25 text-white hover:bg-white/10 transition"
              >
                <Printer className="w-4 h-4" />
                Printable PDF Pamphlet
              </button>
              <Link
                href="/configure"
                className="inline-flex items-center gap-2 px-6 py-3.5 text-xs uppercase tracking-[0.15em] font-semibold bg-white text-[#0b0c0e] hover:bg-zinc-200 transition"
              >
                <Box className="w-4 h-4" />
                Configure in 3D
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* Interlocking Connection Details */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 border-b border-white/10 space-y-8">
          <div className="space-y-1">
            <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#e69a74]">
              01 · Interlocking System Architecture
            </div>
            <h2 className="text-2xl sm:text-3xl font-light text-white">
              Clean bolted assembly — <span className="font-semibold">zero site welding.</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                code: 'CONN-01',
                title: 'Flush Corner Lap & Folded Joint',
                desc: 'Precision laser-slotted corner tabs bolt flush on site using 316 stainless steel hardware for razor-clean architectural lines.',
                img: MEDIA.cadCornerJoint,
              },
              {
                code: 'CONN-02',
                title: 'Concealed >2m Span Join & Gussets',
                desc: 'Spans over 2,000mm split cleanly with a concealed underside splice bar and internal bolt-in gussets @ 1,200mm centres.',
                img: MEDIA.cadPanelJointGusset,
              },
              {
                code: 'CONN-03',
                title: '6mm Architectural Blade (No Fold)',
                desc: 'Optional 6mm marine aluminium plate eliminates the 40mm front lip for an ultra-minimal razor blade edge up to 450mm projection.',
                img: MEDIA.cadNoFrontFold6mm,
              },
            ].map((card) => (
              <div
                key={card.code}
                onClick={() =>
                  setLightbox({ src: card.img, title: card.title, subtitle: card.desc })
                }
                className="border border-white/15 bg-[#14161a] overflow-hidden cursor-zoom-in group hover:border-[#e69a74]/60 transition flex flex-col justify-between"
              >
                <div className="aspect-[16/10] bg-white p-4 flex items-center justify-center overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={card.img}
                    alt={card.title}
                    className="w-full h-full object-contain transition duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="p-5 space-y-2">
                  <div className="text-[10px] font-mono font-bold text-[#e69a74]">{card.code}</div>
                  <h3 className="text-base font-semibold text-white">{card.title}</h3>
                  <p className="text-xs text-zinc-400 leading-relaxed">{card.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Light Specifier & CAD Library Band */}
        <section className="bg-[#f4f3ef] text-zinc-900 py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-1.5 max-w-2xl">
                <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.2em] text-[#9a4d2e] font-bold">
                  <ShieldCheck className="w-4 h-4" />
                  02 · Redacted Assembly CAD &amp; Wall Fixing Details
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold text-zinc-900">
                  Original Perth Metal Industries CAD Library
                </h2>
                <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
                  Inspect standard Box &amp; Tapered L assembly sheets and download all 8 vector
                  DWG substrate wall fixing details below.
                </p>
              </div>
            </div>

            {/* 2 Clean Assembly CAD Plates */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {[
                {
                  header: 'CAD PLATE 01 · FULL BOX WINDOW HOOD ASSEMBLY',
                  footer: '1° Fall · 40mm Front Fold · Bolt-Together Box Corners',
                  img: MEDIA.cadBoxSheetClean,
                  title: 'Hoodee Box Window Hood — Standard Assembly CAD',
                },
                {
                  header: 'CAD PLATE 02 · TAPERED L-HOOD & SPAN JOINT ASSEMBLY',
                  footer: '500→350mm Taper · 5mm Alu · Concealed Joint Bracket',
                  img: MEDIA.cadTaperedLSheetClean,
                  title: 'Tapered L-Hood Main Assembly & Span Join CAD',
                },
              ].map((plate) => (
                <div
                  key={plate.header}
                  onClick={() =>
                    setLightbox({ src: plate.img, title: plate.title, subtitle: plate.footer })
                  }
                  className="bg-white border border-zinc-300 p-4 sm:p-5 shadow-sm space-y-3 cursor-zoom-in group"
                >
                  <div className="flex items-center justify-between text-[11px] font-mono text-zinc-500 border-b border-zinc-200 pb-2">
                    <span>{plate.header}</span>
                    <span>SCALE NTS · MM</span>
                  </div>
                  <div className="overflow-hidden bg-white">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={plate.img}
                      alt={plate.title}
                      className="w-full h-auto object-contain transition duration-300 group-hover:scale-[1.02]"
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-mono text-zinc-600 pt-2 border-t border-zinc-200">
                    <span>{plate.footer}</span>
                    <span className="text-[#9a4d2e] font-semibold">Click to Inspect</span>
                  </div>
                </div>
              ))}
            </div>

            {/* David's 8 Vector DWG Wall Fixing Details Library */}
            <WallFixingDetailsLibrary />
          </div>
        </section>
      </main>

      <SiteFooter />

      {/* Full-Size Image Lightbox */}
      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-5xl w-full bg-white border border-zinc-300 shadow-2xl overflow-hidden text-zinc-900"
          >
            <div className="px-5 py-3 bg-[#141619] text-white flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-semibold">{lightbox.title}</div>
                <div className="text-xs text-zinc-400">{lightbox.subtitle}</div>
              </div>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                className="p-1 text-zinc-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 bg-white flex justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={lightbox.src}
                alt={lightbox.title}
                className="max-h-[78vh] w-auto object-contain"
              />
            </div>
          </div>
        </div>
      )}

      {/* Printable Specifier Pamphlet Modal (Updated to Booragoon HQ & 0493 717 553) */}
      {showPamphlet && (
        <div
          onClick={() => setShowPamphlet(false)}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-4xl w-full bg-white text-zinc-900 shadow-2xl overflow-hidden my-6"
          >
            <div className="no-print px-5 py-3 bg-[#141619] text-white flex items-center justify-between gap-3 text-xs">
              <span className="font-semibold">Hoodee Technical Specifier Pamphlet (A4 Printable)</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#b8643c] text-white font-semibold hover:bg-[#9f512c]"
                >
                  <Printer className="w-3.5 h-3.5" /> Print / Save PDF
                </button>
                <button
                  type="button"
                  onClick={() => setShowPamphlet(false)}
                  className="p-1 text-zinc-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-8 space-y-6">
              <div className="flex items-start justify-between border-b-2 border-zinc-900 pb-4">
                <div>
                  <div className="text-2xl font-bold tracking-[0.2em] uppercase">HOODEE</div>
                  <div className="text-xs uppercase tracking-[0.18em] text-zinc-500 mt-1">
                    {COMPANY.madeIn} · Technical Specifier Guide
                  </div>
                </div>
                <div className="text-right text-[11px] font-mono text-zinc-600">
                  <div>{COMPANY.fabricator.toUpperCase()}</div>
                  <div>{COMPANY.address}</div>
                  <div>
                    {COMPANY.phoneDisplay} · {COMPANY.email} · ABN {COMPANY.abn}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-12 gap-6 items-start text-xs">
                <div className="col-span-7 space-y-2">
                  <div className="font-bold uppercase tracking-[0.16em] text-[#9a4d2e]">
                    Engineering Specification Summary
                  </div>
                  <table className="w-full border-collapse">
                    <tbody className="divide-y divide-zinc-200">
                      <tr>
                        <td className="py-1.5 text-zinc-500">Material &amp; Wind</td>
                        <td className="py-1.5 font-semibold text-right">3mm (N2 ≤400) · 5mm (N3 &gt;400) · 6mm Blade</td>
                      </tr>
                      <tr>
                        <td className="py-1.5 text-zinc-500">Profiles</td>
                        <td className="py-1.5 font-semibold text-right">U, B (Box), L, J (Top), R (Chamfer) + Taper</td>
                      </tr>
                      <tr>
                        <td className="py-1.5 text-zinc-500">Drainage &amp; Flange</td>
                        <td className="py-1.5 font-semibold text-right">1° Fall · 75mm Wall Upturn Flange</td>
                      </tr>
                      <tr>
                        <td className="py-1.5 text-zinc-500">Wide Spans</td>
                        <td className="py-1.5 font-semibold text-right">Concealed Span Join &gt;2m · Gussets @ 1.2m</td>
                      </tr>
                      <tr>
                        <td className="py-1.5 text-zinc-500">Lead Time</td>
                        <td className="py-1.5 font-semibold text-right">2–3d Drawings · 2w Fab · 1–2w Coat</td>
                      </tr>
                      <tr>
                        <td className="py-1.5 text-zinc-500">Finishes &amp; BAL</td>
                        <td className="py-1.5 font-semibold text-right">Dulux / Colorbond / Corten · BAL-40</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <div className="col-span-5 border border-zinc-200 p-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={MEDIA.commercialChamferWide}
                    alt="Hoodee Commercial Chamfered Elevation"
                    className="w-full h-44 object-cover"
                  />
                </div>
              </div>

              <div className="bg-[#141619] text-white px-5 py-3 flex items-center justify-between text-xs">
                <span>
                  <strong>Build &amp; Quote Online:</strong> hoodee.com.au/configure
                </span>
                <span className="font-mono text-zinc-300">
                  {COMPANY.phoneDisplay} · {COMPANY.address}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

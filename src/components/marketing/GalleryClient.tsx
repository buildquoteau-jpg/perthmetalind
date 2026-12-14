'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight, Box, Expand, Images, X } from 'lucide-react'
import SiteHeader from './SiteHeader'
import SiteFooter from './SiteFooter'
import { GALLERY_PHOTOS, type GalleryCategory } from './siteData'

const CATEGORIES: GalleryCategory[] = [
  'All',
  'Residential & Coastal',
  'Commercial & Rural',
  'Pre-Cladding & Modular',
]

export default function GalleryClient() {
  const [activeCategory, setActiveCategory] = useState<GalleryCategory>('All')
  const [lightbox, setLightbox] = useState<{ src: string; title: string; profile: string; location: string } | null>(null)

  const filtered =
    activeCategory === 'All'
      ? GALLERY_PHOTOS
      : GALLERY_PHOTOS.filter((p) => p.category === activeCategory)

  return (
    <div className="min-h-screen bg-[#0b0c0e] text-[#f3f3f1] flex flex-col">
      <SiteHeader />

      <main className="flex-1">
        {/* Clean Page Header */}
        <section className="border-b border-white/10 bg-[#101215] py-14 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap items-end justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.22em] text-[#e69a74]">
                <Images className="w-3.5 h-3.5" />
                Real Installations Gallery
              </div>
              <h1 className="text-3xl sm:text-5xl font-light tracking-tight text-white">
                Built for Australian light.{' '}
                <span className="font-semibold text-zinc-300">Proven across WA.</span>
              </h1>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Click any installation below to inspect full-size — spanning coastal residences,
                commercial elevations, rural Colorbond builds, and pre-cladding steel stud frames.
              </p>
            </div>
            <Link
              href="/configure"
              className="inline-flex items-center gap-2 px-6 py-3.5 text-xs uppercase tracking-[0.15em] font-semibold bg-white text-[#0b0c0e] hover:bg-zinc-200 transition"
            >
              <Box className="w-4 h-4" />
              Build &amp; Quote Your Hood
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </section>

        {/* Category Filter Tabs + Grid */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-8">
          <div className="flex flex-wrap items-center gap-2">
            {CATEGORIES.map((cat) => {
              const active = activeCategory === cat
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-2 text-xs uppercase tracking-[0.14em] font-semibold border transition ${
                    active
                      ? 'bg-[#b8643c] border-[#e69a74] text-white'
                      : 'bg-[#14161a] border-white/15 text-zinc-300 hover:border-white/40 hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              )
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            {filtered.map((item) => (
              <figure
                key={item.id}
                onClick={() =>
                  setLightbox({
                    src: item.image,
                    title: item.title,
                    profile: item.profile,
                    location: item.location,
                  })
                }
                className={`${item.span} group cursor-zoom-in border border-white/10 bg-[#14161a] overflow-hidden flex flex-col justify-between hover:border-[#e69a74]/60 transition`}
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-black">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    className="w-full h-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <span className="opacity-0 group-hover:opacity-100 absolute top-3 right-3 p-2 bg-black/80 text-white border border-white/20 transition">
                    <Expand className="w-4 h-4" />
                  </span>
                </div>
                <figcaption className="p-4 flex items-start justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold text-white">{item.title}</div>
                    <div className="text-xs text-zinc-400 mt-0.5">{item.profile}</div>
                  </div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[#e69a74] shrink-0">
                    {item.location}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter />

      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-5xl w-full bg-[#12151c] border border-white/20 shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-3 bg-[#0b0c0e] border-b border-white/10 flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-semibold text-white">{lightbox.title}</div>
                <div className="text-xs text-zinc-400">
                  {lightbox.profile} · {lightbox.location}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                className="p-1.5 text-zinc-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 bg-black flex justify-center">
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
    </div>
  )
}

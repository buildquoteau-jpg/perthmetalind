'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ArrowUpRight, Box, MapPin, Menu, Phone, X } from 'lucide-react'
import { COMPANY } from './siteData'

export function HoodeeBrandLogo({ className = 'h-10' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 116 56"
      className={`${className} w-auto text-white shrink-0`}
      fill="none"
      aria-label="Hoodee Architectural Sun Hoods Logo"
    >
      <path
        d="M12 31V11H66L90 27H36L12 11"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinejoin="miter"
        strokeLinecap="square"
      />
      <text
        x="10"
        y="51"
        fill="currentColor"
        fontFamily="Inter, -apple-system, BlinkMacSystemFont, sans-serif"
        fontSize="22"
        fontWeight="300"
        letterSpacing="0.04em"
      >
        Hoodee
      </text>
    </svg>
  )
}

const NAV_LINKS = [
  { href: '/gallery', label: 'Gallery' },
  { href: '/engineering', label: 'Engineering & CAD' },
  { href: '/finishes', label: 'Finishes & Lead Times' },
  { href: '/sun-calculator', label: 'Sun Calculator' },
]

export default function SiteHeader({
  topSlot,
}: {
  topSlot?: React.ReactNode
}) {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="no-print sticky top-0 z-40">
      {/* Optional Edit Mode Ribbon on Home Page, or clean Booragoon HQ Utility Ribbon */}
      {topSlot ?? (
        <div className="bg-[#111317] border-b border-white/10 text-[11px] text-zinc-300">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-9 flex items-center justify-between gap-3">
            <div className="flex items-center gap-4 truncate">
              <span className="inline-flex items-center gap-1.5 text-[#f2c3aa] font-medium">
                <MapPin className="w-3 h-3 shrink-0" />
                {COMPANY.madeIn} · {COMPANY.address}
              </span>
              <a
                href={COMPANY.phoneHref}
                className="hidden sm:inline-flex items-center gap-1 text-white hover:text-[#e69a74] font-mono transition"
              >
                <Phone className="w-3 h-3 text-[#e69a74]" />
                {COMPANY.phoneDisplay}
              </a>
            </div>
            <div className="flex items-center gap-4 shrink-0">
              <Link
                href="/contact"
                className="hidden md:inline text-zinc-300 hover:text-white transition"
              >
                {COMPANY.email}
              </Link>
              <Link
                href="/admin"
                className="text-zinc-400 hover:text-[#e69a74] font-mono text-[10px] uppercase tracking-wider transition"
              >
                Owner Portal
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Main Architectural Navigation Ribbon */}
      <header className="bg-[#0b0c0e]/95 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3 shrink-0">
            <HoodeeBrandLogo className="h-10" />
          </Link>

          <nav className="hidden lg:flex items-center gap-6 text-[11px] uppercase tracking-[0.16em]">
            {NAV_LINKS.map((item) => {
              const active = pathname === item.href
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`transition ${
                    active ? 'text-[#f2c3aa] font-semibold' : 'text-zinc-300 hover:text-white'
                  }`}
                >
                  {item.label}
                </Link>
              )
            })}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/contact"
              className={`hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 text-[11px] uppercase tracking-[0.15em] font-semibold border transition ${
                pathname === '/contact'
                  ? 'border-[#e69a74] bg-[#b8643c]/25 text-[#f2c3aa]'
                  : 'border-white/25 text-white hover:border-[#e69a74] hover:text-[#f2c3aa]'
              }`}
            >
              <Phone className="w-3.5 h-3.5" />
              Contact Us
            </Link>
            <Link
              href="/configure"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-[11px] uppercase tracking-[0.15em] font-semibold bg-white text-[#0b0c0e] hover:bg-zinc-200 transition"
            >
              <Box className="w-3.5 h-3.5" />
              Build &amp; Quote 3D
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="lg:hidden p-2 border border-white/20 text-zinc-200 hover:text-white"
              aria-label="Toggle Menu"
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden bg-[#12151c] border-t border-white/10 px-4 py-3 flex flex-col gap-1 text-xs uppercase tracking-[0.16em]">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="py-2.5 border-b border-white/5 text-zinc-200 hover:text-[#e69a74]"
            >
              Home
            </Link>
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="py-2.5 border-b border-white/5 text-zinc-200 hover:text-[#e69a74]"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/contact"
              onClick={() => setMobileOpen(false)}
              className="py-2.5 border-b border-white/5 text-[#f2c3aa] font-semibold"
            >
              Contact Us · {COMPANY.phoneDisplay}
            </Link>
            <Link
              href="/configure"
              onClick={() => setMobileOpen(false)}
              className="py-2.5 text-white font-semibold"
            >
              Build &amp; Quote in 3D →
            </Link>
          </div>
        )}
      </header>
    </div>
  )
}

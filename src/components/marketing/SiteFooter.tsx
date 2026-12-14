import Link from 'next/link'
import { Mail, MapPin, Phone } from 'lucide-react'
import { COMPANY, MEDIA } from './siteData'

export default function SiteFooter() {
  return (
    <footer className="bg-[#090a0c] border-t border-white/10 text-xs text-zinc-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-12 gap-8">
        <div className="md:col-span-5 space-y-3">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={MEDIA.perthMetalLogo}
              alt={COMPANY.fabricator}
              className="h-9 w-auto rounded border border-white/10"
            />
            <div>
              <div className="text-white font-bold tracking-[0.2em] uppercase">HOODEE</div>
              <div className="text-[11px] text-[#e69a74]">{COMPANY.madeIn}</div>
            </div>
          </div>
          <p className="text-zinc-400 leading-relaxed max-w-sm">
            Precision-folded architectural aluminium window hoods fabricated by{' '}
            <strong className="text-zinc-200">{COMPANY.fabricator}</strong> and shipped flat-pack
            across Perth WA and Australia-wide.
          </p>
          <div className="font-mono text-[11px] text-zinc-500">ABN {COMPANY.abn}</div>
        </div>

        <div className="md:col-span-4 space-y-2.5">
          <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#e69a74] font-semibold">
            {COMPANY.hqLabel}
          </div>
          <div className="flex items-start gap-2 text-zinc-200">
            <MapPin className="w-3.5 h-3.5 text-[#e69a74] mt-0.5 shrink-0" />
            <span>{COMPANY.address}</span>
          </div>
          <div className="flex items-center gap-2">
            <Phone className="w-3.5 h-3.5 text-[#e69a74] shrink-0" />
            <a href={COMPANY.phoneHref} className="text-zinc-200 hover:text-white font-mono">
              {COMPANY.phoneDisplay}
            </a>
          </div>
          <div className="flex items-center gap-2">
            <Mail className="w-3.5 h-3.5 text-[#e69a74] shrink-0" />
            <a href={`mailto:${COMPANY.email}`} className="text-zinc-200 hover:text-white">
              {COMPANY.email}
            </a>
          </div>
        </div>

        <div className="md:col-span-3 space-y-2">
          <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#e69a74] font-semibold">
            Explore Hoodee
          </div>
          <div className="grid grid-cols-1 gap-1.5">
            <Link href="/configure" className="text-zinc-300 hover:text-white transition">
              3D Build &amp; Quote Wizard
            </Link>
            <Link href="/gallery" className="text-zinc-300 hover:text-white transition">
              Real Installations Gallery
            </Link>
            <Link href="/engineering" className="text-zinc-300 hover:text-white transition">
              Engineering &amp; CAD Details
            </Link>
            <Link href="/finishes" className="text-zinc-300 hover:text-white transition">
              Finishes, Lead Times &amp; Delivery
            </Link>
            <Link href="/sun-calculator" className="text-zinc-300 hover:text-white transition">
              Australian Sun Calculator
            </Link>
            <Link href="/contact" className="text-[#f2c3aa] hover:text-white font-medium transition">
              Contact Us &amp; Enquiries
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-3 text-[11px] text-zinc-500">
          <span>
            © {new Date().getFullYear()} {COMPANY.fabricator} · {COMPANY.madeIn}
          </span>
          <Link href="/admin" className="text-zinc-400 hover:text-[#e69a74] font-mono transition">
            Owner Portal (/admin)
          </Link>
        </div>
      </div>
    </footer>
  )
}

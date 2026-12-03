import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft, Sun } from 'lucide-react'

export const metadata: Metadata = {
  title: '3D Window Hood Configurator & Instant Quote',
  description:
    'Design and price custom folded aluminium window hoods in live 3D — U, B, L, J & R profiles, Colorbond & Corten finishes, 6mm blade edge, and tapered panel ends.',
}

export default function ConfigurePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#0b0d12] text-white">
      <div className="no-print h-12 px-4 sm:px-6 border-b border-white/10 bg-[#12161e] flex items-center justify-between text-xs">
        <Link href="/" className="inline-flex items-center gap-1.5 text-zinc-300 hover:text-white font-medium">
          <ArrowLeft className="w-4 h-4" />
          Back to Hoodee Home
        </Link>
        <div className="flex items-center gap-3">
          <Link
            href="/sun-calculator"
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded border border-[#d68c67]/50 text-[#f2c3aa] hover:bg-[#d68c67]/15"
          >
            <Sun className="w-3.5 h-3.5" />
            Sun Depth Calculator
          </Link>
          <Link href="/admin" className="text-zinc-400 hover:text-white hidden sm:inline">
            Owner Portal
          </Link>
        </div>
      </div>
      <iframe
        src="/prototype/index.html"
        title="Hoodee 3D Window Hood Configurator & Multi-Window Estimator"
        className="flex-1 w-full min-h-[calc(100vh-3rem)] border-0"
      />
    </div>
  )
}

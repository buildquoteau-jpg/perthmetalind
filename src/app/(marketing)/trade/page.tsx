import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft, ArrowUpRight, Building2, CheckCircle2, Download, ShieldCheck, Truck } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Trade & Builders Portal · WA Modular & Project Home Builders',
  description:
    'Standardised flat-pack architectural aluminium window hoods for WA modular, prefab, project home, and commercial builders. BAL-40 non-combustible, 7-Star NCC shading, made in Booragoon WA.',
}

export default function TradeBuildersPage() {
  return (
    <div className="min-h-screen bg-[#0b0c0e] text-[#f3f3f1]">
      <header className="sticky top-0 z-40 bg-[#0b0c0e]/92 backdrop-blur-md border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-zinc-300 hover:text-white">
            <ArrowLeft className="w-4 h-4" />
            Back to Hoodee
          </Link>
          <div className="flex items-center gap-3">
            <a
              href="/downloads/Hoodee_Wall_Fixing_Details.dwg"
              download="Hoodee_Wall_Fixing_Details.dwg"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs uppercase tracking-[0.12em] border border-white/25 text-white hover:bg-white/10 transition"
            >
              <Download className="w-3.5 h-3.5" />
              Fixing Details (.DWG)
            </a>
            <Link
              href="/configure"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs uppercase tracking-[0.14em] font-semibold bg-white text-[#0b0c0e] hover:bg-zinc-200 transition"
            >
              3D Schedule Quote <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-16 space-y-14">
        <section className="space-y-5 max-w-3xl">
          <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.22em] text-[#e69a74]">
            <Building2 className="w-4 h-4" />
            Trade, Modular &amp; Project Home Builders · Booragoon WA
          </div>
          <h1 className="text-4xl sm:text-5xl font-light tracking-tight text-white leading-tight">
            Repeatable flat-pack sun hoods.{' '}
            <span className="font-semibold">Built for WA build schedules.</span>
          </h1>
          <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
            Whether you build modular regional homes, architectural display homes, or multi-res developments, Hoodee supplies CNC-folded 3mm, 5mm, and 6mm aluminium sun hoods matched to Jason, Dowell, and Bradnams standard window schedules — with zero site cutting and flat-pack transport inside modules.
          </p>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
          <div className="border border-white/15 bg-[#14171d] p-6 space-y-3">
            <ShieldCheck className="w-5 h-5 text-[#e69a74]" />
            <h2 className="text-base font-semibold text-white">7-Star NCC &amp; BAL-40 Ready</h2>
            <p className="text-zinc-400 leading-relaxed">
              Helps catalogue home designs pass mandatory 7-star NatHERS cooling loads without costly glazing upgrades, while non-combustible marine aluminium ticks BAL-40 requirements.
            </p>
          </div>
          <div className="border border-white/15 bg-[#14171d] p-6 space-y-3">
            <Truck className="w-5 h-5 text-[#e69a74]" />
            <h2 className="text-base font-semibold text-white">Packs Flat Inside Modules</h2>
            <p className="text-zinc-400 leading-relaxed">
              Eliminate wide-load overhang permits on regional WA modular trucks. Bolt-together panels travel flat inside the module and assemble on site in minutes.
            </p>
          </div>
          <div className="border border-white/15 bg-[#14171d] p-6 space-y-3">
            <CheckCircle2 className="w-5 h-5 text-[#e69a74]" />
            <h2 className="text-base font-semibold text-white">Predictable Local Turnaround</h2>
            <p className="text-zinc-400 leading-relaxed">
              2–3 day SolidWorks shop drawings, 2-week fabrication in Booragoon WA, and 1–2 week powder coating — with $0-fee Bank EFT / PayID or $3.50-capped PayTo deposit invoicing.
            </p>
          </div>
        </section>

        <section className="border border-[#d68c67]/40 bg-[#171516] p-8 flex flex-wrap items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-2xl">
            <div className="text-xs font-mono uppercase tracking-[0.2em] text-[#e69a74]">
              Direct Trade Pricing &amp; Sample Boxes
            </div>
            <h2 className="text-2xl font-semibold text-white">
              Request a Hoodee Trade Account or Corner Sample Box
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400">
              Deal directly with Director David Borg at Perth Metal Industries (19A Shields Crescent, Booragoon WA · <a href="tel:0493717553" className="text-[#f2c3aa] font-mono">0493 717 553</a>). Email your window schedule to <strong className="text-white">sales@hoodee.com.au</strong> or configure a multi-window quote online now.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href="mailto:sales@hoodee.com.au?subject=Hoodee%20Trade%20Builder%20Enquiry"
              className="px-6 py-3 text-xs uppercase tracking-[0.15em] font-semibold bg-white text-[#0b0c0e] hover:bg-zinc-200 transition"
            >
              Email Trade Desk
            </a>
            <Link
              href="/configure"
              className="px-6 py-3 text-xs uppercase tracking-[0.15em] font-semibold border border-[#d68c67] text-[#f2c3aa] hover:bg-[#d68c67]/15 transition"
            >
              Price Multi-Window Schedule
            </Link>
          </div>
        </section>
      </main>
    </div>
  )
}

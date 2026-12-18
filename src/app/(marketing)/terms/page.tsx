import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Terms, Deposits & Warranty | Hoodee Australia — Perth Metal Industries',
  description:
    'Terms of Trade, 50% deposit structure, custom fabrication shop-drawing sign-off, Australia-wide flat-pack delivery, and workmanship warranty for Hoodee window hoods.',
}

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#0b0c0e] text-zinc-100">
      <header className="border-b border-white/10 bg-[#0b0c0e]/95 backdrop-blur sticky top-0 z-30">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 text-white hover:opacity-90">
            <span className="font-bold tracking-[0.22em] uppercase text-sm">HOODEE</span>
            <span className="text-[11px] font-mono text-zinc-400 hidden sm:inline">
              Perth Metal Industries · Booragoon WA
            </span>
          </Link>
          <div className="flex items-center gap-4 text-xs">
            <Link href="/privacy" className="text-zinc-400 hover:text-white transition">
              Privacy Policy
            </Link>
            <Link
              href="/"
              className="px-3 py-1.5 rounded-lg border border-white/15 text-zinc-200 hover:bg-white/10 transition"
            >
              ← Back to Hoodee
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-10">
        <div className="space-y-3 border-b border-white/10 pb-8">
          <div className="text-xs font-mono uppercase tracking-[0.2em] text-[#d68c67]">
            Terms of Trade &amp; Warranty
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Terms, Deposits &amp; Warranty
          </h1>
          <p className="text-sm text-zinc-400">
            Last updated: December 2026 · <strong className="text-zinc-200">Perth Metal Industries Pty Ltd</strong>{' '}
            trading as <strong className="text-zinc-200">Hoodee</strong> (ABN 43 695 924 095) · 19A Shields
            Crescent, Booragoon WA 6154.
          </p>
        </div>

        <section className="space-y-3 text-sm text-zinc-300 leading-relaxed">
          <h2 className="text-lg font-semibold text-white">1. Online Estimates &amp; Formal Quotes</h2>
          <p>
            Prices shown in the Hoodee 3D Estimator are indicative estimates in Australian Dollars (AUD)
            and include 10% GST where marked. All custom orders are confirmed via formal written quote
            review from Perth Metal Industries before manufacture begins. Formal quotes remain valid for
            30 days unless stated otherwise.
          </p>
        </section>

        <section className="space-y-3 text-sm text-zinc-300 leading-relaxed">
          <h2 className="text-lg font-semibold text-white">2. Deposits &amp; Payment Terms</h2>
          <ul className="list-disc pl-5 space-y-1.5 text-zinc-300">
            <li>
              <strong>50% Deposit:</strong> Payable upon quote acceptance (via Stripe Card / PayTo or
              Bank EFT) to initiate SolidWorks shop drawings and allocate marine-grade aluminium plate.
            </li>
            <li>
              <strong>50% Final Balance:</strong> Payable upon completion of fabrication and finishing,
              prior to flat-pack dispatch or collection from our Booragoon WA workshop.
            </li>
            <li>
              Approved WA trade builders and commercial accounts may operate on agreed written trade
              terms.
            </li>
          </ul>
        </section>

        <section className="space-y-3 text-sm text-zinc-300 leading-relaxed">
          <h2 className="text-lg font-semibold text-white">3. Shop Drawings, Custom Orders &amp; Cancellations</h2>
          <p>
            Every Hoodee architectural sun hood is custom CNC-cut, folded, and finished to your exact
            window schedule, taper geometry, fixing flange, and colour specification. Before cutting
            steel or aluminium, we issue SolidWorks approval drawings for your written sign-off.
          </p>
          <p>
            Because items are made to order, orders cannot be cancelled or refunded for change-of-mind
            or incorrect customer-supplied measurements once shop drawings are approved and fabrication
            has commenced. If you need to cancel <em>before</em> fabrication starts, we will refund your
            deposit less any drafting/design work already completed.
          </p>
        </section>

        <section className="space-y-3 text-sm text-zinc-300 leading-relaxed">
          <h2 className="text-lg font-semibold text-white">4. Indicative Lead Times</h2>
          <ul className="list-disc pl-5 space-y-1.5 text-zinc-300">
            <li><strong>SolidWorks Shop Drawings:</strong> 2–3 business days after deposit.</li>
            <li><strong>CNC Fabrication (Booragoon WA):</strong> ~2 weeks after drawing sign-off.</li>
            <li><strong>Architectural Powder-Coating / Finishing:</strong> ~1–2 weeks depending on colour batch.</li>
          </ul>
          <p className="text-zinc-400">
            Lead times are indicative and may vary slightly during peak construction periods or for
            specialty finishes (such as Dulux Electro or custom weathered Corten).
          </p>
        </section>

        <section className="space-y-3 text-sm text-zinc-300 leading-relaxed">
          <h2 className="text-lg font-semibold text-white">5. Delivery, Pickup &amp; Installation</h2>
          <p>
            Hoodee kits are supplied flat-packed with interlocking gussets and stainless hardware for
            clean on-site assembly. Orders may be collected from{' '}
            <strong>19A Shields Crescent, Booragoon WA</strong> at no freight charge, or shipped
            Australia-wide on insured flat-pack skids.
          </p>
          <p>
            Please inspect all packaging and panels upon delivery and notify{' '}
            <a href="mailto:sales@hoodee.com.au" className="text-[#f2c3aa] hover:underline">
              sales@hoodee.com.au
            </a>{' '}
            with photos within <strong>48 hours</strong> if any transit damage occurred so we can
            resolve it immediately. Unless separately quoted, installation and site-specific structural
            fixing certification remain the responsibility of the builder or installer.
          </p>
        </section>

        <section className="space-y-3 text-sm text-zinc-300 leading-relaxed">
          <h2 className="text-lg font-semibold text-white">6. Workmanship Warranty &amp; Australian Consumer Law</h2>
          <p>
            Perth Metal Industries stands behind our Western Australian fabrication with a structural
            workmanship warranty against manufacturing defects. Powder-coat finishes carry the relevant
            coatings manufacturer warranty (e.g. Dulux / Interpon) subject to standard architectural
            care and periodic fresh-water wash-down in coastal/marine zones.
          </p>
          <p>
            Nothing in these terms excludes, restricts, or modifies any consumer guarantee or statutory
            right available to you under the <strong>Australian Consumer Law</strong> (Schedule 2 of
            the <em>Competition and Consumer Act 2010 (Cth)</em>).
          </p>
        </section>

        <section className="rounded-xl border border-white/10 bg-white/[0.03] p-5 text-sm text-zinc-300 space-y-1">
          <div className="font-semibold text-white">Questions about a quote or custom detail?</div>
          <div>
            Call David on{' '}
            <a href="tel:0493717553" className="text-[#f2c3aa] hover:underline font-mono">
              0493 717 553
            </a>{' '}
            or email{' '}
            <a href="mailto:sales@hoodee.com.au" className="text-[#f2c3aa] hover:underline">
              sales@hoodee.com.au
            </a>
            .
          </div>
        </section>
      </main>
    </div>
  )
}

import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Privacy Policy | Hoodee Australia — Perth Metal Industries',
  description:
    'Privacy Policy for Hoodee (Perth Metal Industries Pty Ltd, Booragoon WA). How we handle quote requests, architectural plans, and online deposit payments.',
}

export default function PrivacyPolicyPage() {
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
            <Link href="/terms" className="text-zinc-400 hover:text-white transition">
              Terms &amp; Warranty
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
            Australian Privacy Policy
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Privacy Policy
          </h1>
          <p className="text-sm text-zinc-400">
            Last updated: December 2026 · Hoodee is a trading brand of{' '}
            <strong className="text-zinc-200">Perth Metal Industries Pty Ltd</strong> (ABN 43 695 924 095),
            Headquarters Office: 19A Shields Crescent, Booragoon WA 6154.
          </p>
        </div>

        <section className="space-y-3 text-sm text-zinc-300 leading-relaxed">
          <h2 className="text-lg font-semibold text-white">1. Our Commitment</h2>
          <p>
            Perth Metal Industries Pty Ltd (&ldquo;Hoodee&rdquo;, &ldquo;we&rdquo;, &ldquo;our&rdquo;, &ldquo;us&rdquo;)
            respects your privacy and handles personal information in accordance with the{' '}
            <em>Privacy Act 1988 (Cth)</em> and the Australian Privacy Principles (APPs). We only collect
            information needed to prepare architectural window hood quotes, produce shop drawings,
            manufacture your order, process payments, and deliver Australia-wide.
          </p>
        </section>

        <section className="space-y-3 text-sm text-zinc-300 leading-relaxed">
          <h2 className="text-lg font-semibold text-white">2. Information We Collect</h2>
          <p>When you request a quote, upload architectural plans, or place an order on hoodee.com.au, we may collect:</p>
          <ul className="list-disc pl-5 space-y-1.5 text-zinc-300">
            <li>Contact details: your name, company or builder name, email address, and phone number.</li>
            <li>Project details: delivery suburb/postcode, window schedules, dimensions, finish selections, and any architectural drawings or site photos you choose to send us.</li>
            <li>Order &amp; payment records: invoice references, deposit status, and payment confirmation IDs. <strong>We never see or store your credit card or bank account numbers</strong> — all online payments are processed directly by Stripe Australia.</li>
          </ul>
        </section>

        <section className="space-y-3 text-sm text-zinc-300 leading-relaxed">
          <h2 className="text-lg font-semibold text-white">3. How We Use Your Information</h2>
          <ul className="list-disc pl-5 space-y-1.5 text-zinc-300">
            <li>Calculate pricing, prepare formal written quotes, and generate SolidWorks shop drawings for your sign-off.</li>
            <li>Manufacture, powder-coat, and coordinate Booragoon pickup or insured Australia-wide flat-pack freight.</li>
            <li>Send quote confirmations, order milestones, and tax invoices.</li>
            <li>Meet Australian taxation, accounting, and warranty obligations.</li>
          </ul>
          <p>We <strong>never sell, rent, or trade</strong> your personal details or architectural plans to third parties.</p>
        </section>

        <section className="space-y-3 text-sm text-zinc-300 leading-relaxed">
          <h2 className="text-lg font-semibold text-white">4. Trusted Service Providers</h2>
          <p>To run our website and fulfil orders reliably, we share only the minimum data needed with:</p>
          <ul className="list-disc pl-5 space-y-1.5 text-zinc-300">
            <li><strong>Cloudflare</strong> — secure website hosting, encrypted storage, and DDoS/access protection.</li>
            <li><strong>Stripe Australia</strong> — PCI-DSS compliant card and PayTo deposit checkout.</li>
            <li><strong>Resend</strong> — delivery of your quote confirmations and order emails.</li>
            <li><strong>Australian freight carriers &amp; powder-coaters</strong> — only the delivery address, contact number, and job reference needed to coat and deliver your order.</li>
          </ul>
        </section>

        <section className="space-y-3 text-sm text-zinc-300 leading-relaxed">
          <h2 className="text-lg font-semibold text-white">5. Cookies &amp; Website Analytics</h2>
          <p>
            hoodee.com.au uses only strictly essential security and session cookies required to operate the
            website and secure Stripe checkout. We do not run invasive third-party advertising trackers or
            sell browsing profiles.
          </p>
        </section>

        <section className="space-y-3 text-sm text-zinc-300 leading-relaxed">
          <h2 className="text-lg font-semibold text-white">6. Access, Corrections &amp; Contact</h2>
          <p>
            You may request access to, correction of, or deletion of your personal information (subject to
            statutory Australian tax record-keeping requirements) at any time by contacting us:
          </p>
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5 text-sm space-y-1">
            <div className="font-semibold text-white">Hoodee · Perth Metal Industries Pty Ltd</div>
            <div>HEADQUARTERS OFFICE: 19A Shields Crescent, Booragoon WA 6154</div>
            <div>
              Email:{' '}
              <a href="mailto:sales@hoodee.com.au" className="text-[#f2c3aa] hover:underline">
                sales@hoodee.com.au
              </a>{' '}
              · Phone:{' '}
              <a href="tel:0493717553" className="text-[#f2c3aa] hover:underline font-mono">
                0493 717 553
              </a>
            </div>
            <div className="font-mono text-xs text-zinc-400">ABN 43 695 924 095</div>
          </div>
        </section>
      </main>
    </div>
  )
}

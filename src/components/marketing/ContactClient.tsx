'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import {
  ArrowUpRight,
  CheckCircle2,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Send,
} from 'lucide-react'
import SiteHeader from './SiteHeader'
import SiteFooter from './SiteFooter'
import { COMPANY, MEDIA } from './siteData'

const PREFILL_TEMPLATES = [
  {
    id: 'quote',
    label: 'Window Hood Quote',
    subject: 'Window Hood Quote Enquiry — Hoodee Australia',
    message:
      'Hi David,\n\nI would like a quote for architectural aluminium window hoods.\n\n• Suburb / Postcode: \n• Approximate number of windows: \n• Preferred style (U / Box / L / Top Blade / Chamfered): \n• Preferred colour / finish: \n\nPlease let me know the next steps!',
  },
  {
    id: 'trade',
    label: 'Builder / Architect Spec',
    subject: 'Trade / Architectural Project Specification — Hoodee',
    message:
      'Hi David,\n\nI am specifying/pricing Hoodee window hoods for an upcoming build.\n\n• Company / Studio: \n• Project location & estimated window count: \n• Wall substrate (Brick / Timber / Hebel / LGS): \n\nCould we discuss trade pricing and shop drawings?',
  },
  {
    id: 'question',
    label: 'General / Site Advice',
    subject: 'Hoodee Window Hood Advice & Consultation',
    message:
      'Hi David,\n\nI have a quick question about sizing, fixing, or shading for my windows and would love your advice.\n\n• Best number to call me on: \n• Details: ',
  },
] as const

export default function ContactClient() {
  const [selectedTemplate, setSelectedTemplate] = useState<string>('quote')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [suburb, setSuburb] = useState('')
  const [subject, setSubject] = useState<string>(PREFILL_TEMPLATES[0].subject)
  const [message, setMessage] = useState<string>(PREFILL_TEMPLATES[0].message)
  const [submitting, setSubmitting] = useState(false)
  const [submittedRef, setSubmittedRef] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  function applyTemplate(id: string) {
    const tpl = PREFILL_TEMPLATES.find((t) => t.id === id)
    if (!tpl) return
    setSelectedTemplate(id)
    setSubject(tpl.subject)
    setMessage(tpl.message)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim() || !email.trim()) {
      setErrorMsg('Please enter your name and email address.')
      return
    }
    setSubmitting(true)
    setErrorMsg(null)
    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientName: name.trim(),
          email: email.trim(),
          phone: phone.trim() || undefined,
          suburbState: suburb.trim() || 'Perth, WA',
          leadSource: 'website_enquiry',
          enquiryType: selectedTemplate === 'trade' ? 'wa_builder_modular' : 'homeowner_retail',
          notes: `${subject}\n\n${message}`,
          messages: [
            {
              id: `msg-${Date.now()}`,
              channel: 'email',
              direction: 'inbound',
              fromLabel: `${name.trim()} (${email.trim()})`,
              subject,
              body: message,
              at: new Date().toISOString(),
            },
          ],
        }),
      })
      const data = (await res.json()) as { project?: { referenceCode?: string }; error?: string }
      if (!res.ok) throw new Error(data.error || 'Could not submit enquiry')
      setSubmittedRef(data.project?.referenceCode || 'HD-NEW')
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Something went wrong — please email or call us directly.')
    } finally {
      setSubmitting(false)
    }
  }

  const mailtoHref = `mailto:${COMPANY.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
    `${message}\n\nName: ${name || '-'}\nPhone: ${phone || '-'}\nSuburb: ${suburb || '-'}`
  )}`

  return (
    <div className="min-h-screen bg-[#0b0c0e] text-[#f3f3f1] flex flex-col">
      <SiteHeader />

      <main className="flex-1">
        {/* Page Header */}
        <section className="border-b border-white/10 bg-[#101215] py-14 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-3 max-w-3xl">
            <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.22em] text-[#e69a74]">
              <Phone className="w-3.5 h-3.5" />
              Contact Hoodee · {COMPANY.madeIn}
            </div>
            <h1 className="text-3xl sm:text-5xl font-light tracking-tight text-white">
              Speak directly with the{' '}
              <span className="font-semibold text-zinc-200">people who make your hoods.</span>
            </h1>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Call David directly, send an email using the pre-filled form below, or visit our
              Booragoon headquarters.
            </p>
          </div>
        </section>

        {/* Contact Details + Pre-Filled Email Enquiry Form */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Direct Phone, Email, Booragoon HQ & Meet David Borg */}
          <div className="lg:col-span-5 space-y-6">
            <div className="border border-white/15 bg-[#14161a] p-6 space-y-5">
              <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#e69a74] font-semibold">
                Direct Contact Details
              </div>

              <a
                href={COMPANY.phoneHref}
                className="flex items-center gap-3.5 p-3.5 bg-white/5 border border-white/10 hover:border-[#e69a74] transition group"
              >
                <div className="p-2.5 bg-[#b8643c]/25 text-[#f2c3aa]">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[10px] font-mono uppercase text-zinc-400">Call / SMS David</div>
                  <div className="text-lg font-mono font-bold text-white group-hover:text-[#f2c3aa]">
                    {COMPANY.phoneDisplay}
                  </div>
                </div>
              </a>

              <a
                href={`mailto:${COMPANY.email}`}
                className="flex items-center gap-3.5 p-3.5 bg-white/5 border border-white/10 hover:border-[#e69a74] transition group"
              >
                <div className="p-2.5 bg-[#b8643c]/25 text-[#f2c3aa]">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[10px] font-mono uppercase text-zinc-400">Direct Email</div>
                  <div className="text-sm sm:text-base font-semibold text-white group-hover:text-[#f2c3aa]">
                    {COMPANY.email}
                  </div>
                </div>
              </a>

              <a
                href={`https://wa.me/${COMPANY.whatsappIntl}?text=${encodeURIComponent('Hi David, I have a question about Hoodee architectural sun hoods.')}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-3.5 p-3.5 bg-emerald-950/40 border border-emerald-500/30 hover:border-emerald-400 transition group"
              >
                <div className="p-2.5 bg-emerald-600/25 text-emerald-300">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <div className="text-[10px] font-mono uppercase text-emerald-300">WhatsApp Photos</div>
                  <div className="text-sm font-semibold text-white">
                    Message Window Photos via WhatsApp
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-emerald-300" />
              </a>

              <div className="pt-3 border-t border-white/10 space-y-1.5">
                <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#e69a74] font-bold">
                  {COMPANY.hqLabel}
                </div>
                <div className="flex items-start gap-2 text-sm text-white font-medium">
                  <MapPin className="w-4 h-4 text-[#e69a74] mt-0.5 shrink-0" />
                  <span>{COMPANY.address}</span>
                </div>
                <div className="text-xs text-zinc-400 pl-6">
                  {COMPANY.fabricator} · {COMPANY.madeIn} · ABN {COMPANY.abn}
                </div>
              </div>
            </div>

            {/* Meet David Borg Card */}
            <div className="border border-white/15 bg-[#14161a] p-6 flex flex-col sm:flex-row gap-5 items-center sm:items-start">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={MEDIA.davidPortrait}
                alt="David Borg — Founder of Hoodee & Perth Metal Industries"
                className="w-24 h-24 rounded-full object-cover border-2 border-[#e69a74]/60 shrink-0"
              />
              <div className="space-y-2 text-center sm:text-left">
                <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#e69a74]">
                  Founder &amp; Director
                </div>
                <h2 className="text-lg font-semibold text-white">David Borg</h2>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Every Hoodee architectural sun hood is engineered and fabricated locally in
                  Booragoon, Western Australia by Perth Metal Industries — no offshore imports,
                  direct workshop support from quote to installation.
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Pre-Filled Quick Email & Enquiry Form */}
          <div className="lg:col-span-7 border border-white/15 bg-[#14161a] p-6 sm:p-8 space-y-6">
            <div className="space-y-1.5">
              <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#e69a74] font-semibold">
                Pre-Filled Quick Email Form
              </div>
              <h2 className="text-2xl font-light text-white">
                Send an Enquiry to <span className="font-semibold">David &amp; the Team</span>
              </h2>
              <p className="text-xs text-zinc-400">
                Choose a pre-filled template below to save time — submit directly here or open in
                your own email app.
              </p>
            </div>

            {/* Template Selector Pills */}
            <div className="flex flex-wrap gap-2">
              {PREFILL_TEMPLATES.map((tpl) => {
                const active = selectedTemplate === tpl.id
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => applyTemplate(tpl.id)}
                    className={`px-3.5 py-2 text-xs font-semibold border transition ${
                      active
                        ? 'bg-[#b8643c] border-[#e69a74] text-white'
                        : 'bg-[#0b0d12] border-white/15 text-zinc-300 hover:border-white/40'
                    }`}
                  >
                    {tpl.label}
                  </button>
                )
              })}
            </div>

            {submittedRef ? (
              <div className="p-6 border border-emerald-500/40 bg-emerald-950/30 space-y-3">
                <div className="flex items-center gap-2 text-emerald-300 font-semibold">
                  <CheckCircle2 className="w-5 h-5" />
                  Enquiry Received! Reference: {submittedRef}
                </div>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  Thanks {name} — your message has been logged straight into David&apos;s project
                  board. Need an urgent answer? Call{' '}
                  <a href={COMPANY.phoneHref} className="text-[#f2c3aa] underline font-mono">
                    {COMPANY.phoneDisplay}
                  </a>
                  .
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setSubmittedRef(null)}
                    className="px-4 py-2 text-xs border border-white/25 text-white hover:bg-white/10"
                  >
                    Send Another Enquiry
                  </button>
                  <Link
                    href="/configure"
                    className="px-4 py-2 text-xs font-semibold bg-white text-[#0b0c0e] hover:bg-zinc-200"
                  >
                    Open 3D Build &amp; Quote →
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs text-zinc-300">Your Name *</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Sarah Mitchell"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#0b0d12] border border-white/20 text-white focus:outline-none focus:border-[#e69a74]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs text-zinc-300">Email Address *</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com.au"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#0b0d12] border border-white/20 text-white focus:outline-none focus:border-[#e69a74]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs text-zinc-300">Phone Number</label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="04XX XXX XXX"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#0b0d12] border border-white/20 text-white focus:outline-none focus:border-[#e69a74]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs text-zinc-300">Suburb &amp; State</label>
                    <input
                      type="text"
                      value={suburb}
                      onChange={(e) => setSuburb(e.target.value)}
                      placeholder="e.g. Booragoon, WA"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#0b0d12] border border-white/20 text-white focus:outline-none focus:border-[#e69a74]"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-zinc-300">Email Subject</label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#0b0d12] border border-white/20 text-white focus:outline-none focus:border-[#e69a74]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-zinc-300">Pre-Filled Message (edit as needed)</label>
                  <textarea
                    rows={7}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#0b0d12] border border-white/20 text-white focus:outline-none focus:border-[#e69a74] leading-relaxed"
                  />
                </div>

                {errorMsg && (
                  <div className="text-xs text-red-300 bg-red-950/40 border border-red-400/40 px-3 py-2">
                    {errorMsg}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 px-6 py-3 text-xs uppercase tracking-[0.15em] font-semibold bg-[#b8643c] text-white hover:bg-[#9f512c] disabled:opacity-50 transition"
                  >
                    <Send className="w-3.5 h-3.5" />
                    {submitting ? 'Sending...' : 'Send Enquiry Direct'}
                  </button>
                  <a
                    href={mailtoHref}
                    className="inline-flex items-center gap-2 px-5 py-3 text-xs uppercase tracking-[0.14em] font-semibold border border-white/25 text-zinc-200 hover:bg-white/10 transition"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    Open Pre-Filled in Email App
                  </a>
                </div>
              </form>
            )}
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}

'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'
import Link from 'next/link'
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Award,
  Box,
  Edit3,
  Expand,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Images,
  Layers,
  MapPin,
  Palette,
  Phone,
  RotateCcw,
  Save,
  Sparkles,
  Sun,
  Upload,
  X,
} from 'lucide-react'
import SiteHeader, { HoodeeBrandLogo } from './SiteHeader'
import SiteFooter from './SiteFooter'
import {
  BUILTIN_PICKER_MEDIA,
  COMPANY,
  GALLERY_PHOTOS,
  MEDIA,
} from './siteData'

interface VaultImageOption {
  label: string
  url: string
}

interface CustomBlock {
  id: string
  sectionId: string
  position: 'top' | 'bottom'
  type: 'text' | 'photo'
  heading?: string
  body?: string
  imageUrl?: string
  caption?: string
}

interface EditModeContextValue {
  editMode: boolean
  getText: (key: string, fallback: string) => string
  startEditText: (key: string, fallback: string, multiline?: boolean) => void
  openImagePicker: (key: string, label: string, currentUrl: string) => void
}

const EditModeContext = createContext<EditModeContextValue | null>(null)

function EditableText({
  id,
  fallback,
  multiline = false,
  className = '',
  as = 'span',
}: {
  id: string
  fallback: string
  multiline?: boolean
  className?: string
  as?: 'span' | 'div' | 'p' | 'h1' | 'h2' | 'h3'
}) {
  const ctx = useContext(EditModeContext)
  const editMode = ctx?.editMode ?? false
  const val = ctx ? ctx.getText(id, fallback) : fallback
  const isEmpty = val.trim() === ''

  if (!editMode && isEmpty) return null

  if (editMode && isEmpty) {
    return (
      <span
        title="Text removed — click to restore or type new copy"
        onClick={(e: React.MouseEvent) => {
          e.preventDefault()
          e.stopPropagation()
          ctx?.startEditText(id, fallback, multiline)
        }}
        className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider bg-zinc-900/85 text-[#e69a74] border border-dashed border-[#e69a74]/60 hover:bg-[#b8643c]/25 cursor-pointer rounded-sm align-middle"
      >
        + Hidden text (click to restore)
      </span>
    )
  }

  const Tag = as
  const editClasses = editMode
    ? 'cursor-pointer outline outline-1 outline-dashed outline-[#e69a74]/60 hover:outline-2 hover:outline-[#e69a74] hover:bg-[#b8643c]/15 rounded-sm transition px-0.5 -mx-0.5'
    : ''

  return (
    <Tag
      className={`${className} ${editClasses}`}
      title={editMode ? 'Click to edit or remove text' : undefined}
      onClick={
        editMode
          ? (e: React.MouseEvent) => {
              e.preventDefault()
              e.stopPropagation()
              ctx?.startEditText(id, fallback, multiline)
            }
          : undefined
      }
    >
      {val}
    </Tag>
  )
}

function EditableImageOverlay({
  id,
  label,
  currentUrl,
}: {
  id: string
  label: string
  currentUrl: string
}) {
  const ctx = useContext(EditModeContext)
  if (!ctx?.editMode) return null
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        ctx.openImagePicker(id, label, currentUrl)
      }}
      className="z-30 absolute top-3 left-3 inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold bg-[#b8643c] text-white border border-white/40 shadow-xl hover:bg-[#9f512c] transition"
    >
      <ImageIcon className="w-3.5 h-3.5" />
      Swap / Upload Photo
    </button>
  )
}

const DEFAULT_SECTION_ORDER = [
  'hero',
  'featured-gallery',
  'pillars',
  'estimator-access',
  'explore-pages',
]

const SECTION_LABELS: Record<string, string> = {
  hero: '01 · Hero Banner',
  'featured-gallery': '02 · Key Real Installations',
  pillars: '03 · Why Hoodee (5 Pillars)',
  'estimator-access': '04 · Direct 3D Build & Quote',
  'explore-pages': '05 · Explore Hoodee Pages',
}

export default function HomeClient() {
  const [lightboxImg, setLightboxImg] = useState<{ src: string; title: string; profile: string } | null>(null)

  // Live Click-to-Edit Website Mode state (persisted in Cloudflare D1 via /api/cms)
  const [editMode, setEditMode] = useState(false)
  const [texts, setTexts] = useState<Record<string, string>>({})
  const [images, setImages] = useState<Record<string, string>>({})
  const [sectionOrder, setSectionOrder] = useState<string[]>(DEFAULT_SECTION_ORDER)
  const [hiddenSections, setHiddenSections] = useState<string[]>([])
  const [dirty, setDirty] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveToast, setSaveToast] = useState<string | null>(null)

  // Stable modal text editor state
  const [editingTextKey, setEditingTextKey] = useState<string | null>(null)
  const [editingTextFallback, setEditingTextFallback] = useState('')
  const [editingTextDraft, setEditingTextDraft] = useState('')
  const [editingTextMultiline, setEditingTextMultiline] = useState(false)

  // Image picker & uploader modal
  const [pickingImageKey, setPickingImageKey] = useState<string | null>(null)
  const [pickingImageLabel, setPickingImageLabel] = useState('')
  const [imageUrlDraft, setImageUrlDraft] = useState('')
  const [uploadingImage, setUploadingImage] = useState(false)
  const [vaultOptions, setVaultOptions] = useState<VaultImageOption[]>(BUILTIN_PICKER_MEDIA)

  // Custom added Text Box / Photo block modal state
  const [customBlockModal, setCustomBlockModal] = useState<{
    mode: 'new' | 'edit'
    blockId?: string
    sectionId: string
    position: 'top' | 'bottom'
    type: 'text' | 'photo'
    heading: string
    body: string
    caption: string
  } | null>(null)

  const featuredPhotos = GALLERY_PHOTOS.filter((p) => p.featured).slice(0, 6)

  useEffect(() => {
    fetch('/api/cms', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        const cfg = data?.config
        if (!cfg) return
        if (cfg.texts && typeof cfg.texts === 'object') setTexts(cfg.texts)
        if (cfg.images && typeof cfg.images === 'object') setImages(cfg.images)
        if (Array.isArray(cfg.sectionOrder) && cfg.sectionOrder.length > 0) {
          const valid = cfg.sectionOrder.filter((id: string) => DEFAULT_SECTION_ORDER.includes(id))
          const missing = DEFAULT_SECTION_ORDER.filter((id) => !valid.includes(id))
          if (valid.length > 0) setSectionOrder([...valid, ...missing])
        }
        if (Array.isArray(cfg.hiddenSections)) setHiddenSections(cfg.hiddenSections)
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    if (!pickingImageKey) return
    fetch('/api/projects', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        const uploadedImgs: VaultImageOption[] = Array.isArray(data?.projects)
          ? data.projects
              .flatMap((p: { attachments?: Array<{ url?: string; filename?: string; contentType?: string }> }) =>
                (p.attachments || []).filter((a) => a.url && a.contentType?.startsWith('image/'))
              )
              .slice(0, 20)
              .map((a: { filename?: string; url: string }) => ({
                label: a.filename || 'Uploaded Photo',
                url: a.url,
              }))
          : []
        const seen = new Set<string>()
        const merged: VaultImageOption[] = []
        for (const item of [...uploadedImgs, ...BUILTIN_PICKER_MEDIA]) {
          if (!seen.has(item.url)) {
            seen.add(item.url)
            merged.push(item)
          }
        }
        setVaultOptions(merged)
      })
      .catch(() => {})
  }, [pickingImageKey])

  const customBlocks: CustomBlock[] = (() => {
    try {
      const raw = texts['__customBlocks']
      if (!raw) return []
      const parsed = JSON.parse(raw)
      return Array.isArray(parsed) ? parsed : []
    } catch {
      return []
    }
  })()

  function getText(key: string, fallback: string) {
    return texts[key] !== undefined ? texts[key] : fallback
  }

  function getImg(key: string, fallback: string) {
    return images[key] !== undefined ? images[key] : fallback
  }

  function startEditText(key: string, fallback: string, multiline = false) {
    setEditingTextKey(key)
    setEditingTextFallback(fallback)
    setEditingTextDraft(getText(key, fallback))
    setEditingTextMultiline(multiline)
  }

  function commitEditText() {
    if (!editingTextKey) return
    setTexts((prev) => ({ ...prev, [editingTextKey]: editingTextDraft }))
    setDirty(true)
    setEditingTextKey(null)
  }

  function removeEditText() {
    if (!editingTextKey) return
    setTexts((prev) => ({ ...prev, [editingTextKey]: '' }))
    setDirty(true)
    setEditingTextKey(null)
  }

  function saveCustomBlocks(next: CustomBlock[]) {
    setTexts((prev) => ({ ...prev, __customBlocks: JSON.stringify(next) }))
    setDirty(true)
  }

  function openImagePicker(key: string, label: string, currentUrl: string) {
    setPickingImageKey(key)
    setPickingImageLabel(label)
    setImageUrlDraft(currentUrl)
  }

  function applyPickedImage(url: string) {
    if (!pickingImageKey || !url.trim()) return
    const cleanUrl = url.trim()
    if (pickingImageKey.startsWith('__addPhoto:')) {
      const sectionId = pickingImageKey.slice('__addPhoto:'.length)
      saveCustomBlocks([
        ...customBlocks,
        {
          id: `blk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          sectionId,
          position: 'bottom',
          type: 'photo',
          imageUrl: cleanUrl,
          caption: '',
        },
      ])
      setPickingImageKey(null)
      return
    }
    if (pickingImageKey.startsWith('__swapBlockPhoto:')) {
      const blockId = pickingImageKey.slice('__swapBlockPhoto:'.length)
      saveCustomBlocks(customBlocks.map((b) => (b.id === blockId ? { ...b, imageUrl: cleanUrl } : b)))
      setPickingImageKey(null)
      return
    }
    setImages((prev) => ({ ...prev, [pickingImageKey]: cleanUrl }))
    setDirty(true)
    setPickingImageKey(null)
  }

  async function handleDirectPhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file || !pickingImageKey) return
    setUploadingImage(true)
    try {
      const form = new FormData()
      form.append('file', file)
      const res = await fetch('/api/projects/upload', { method: 'POST', body: form })
      const data = await res.json()
      if (res.ok && (data?.url || data?.attachment?.url)) {
        applyPickedImage(data.url || data.attachment.url)
        setSaveToast('Photo uploaded — click "Save Live Changes" to publish!')
        setTimeout(() => setSaveToast(null), 4000)
      } else {
        alert(data?.error || 'Could not upload photo (max 4.2MB).')
      }
    } catch {
      alert('Upload failed. Please try a smaller image.')
    } finally {
      setUploadingImage(false)
      e.target.value = ''
    }
  }

  function moveSection(id: string, dir: -1 | 1) {
    setSectionOrder((prev) => {
      const idx = prev.indexOf(id)
      const target = idx + dir
      if (idx < 0 || target < 0 || target >= prev.length) return prev
      const next = [...prev]
      ;[next[idx], next[target]] = [next[target], next[idx]]
      return next
    })
    setDirty(true)
  }

  function toggleHideSection(id: string) {
    setHiddenSections((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
    setDirty(true)
  }

  function commitCustomBlockModal() {
    if (!customBlockModal) return
    if (customBlockModal.mode === 'new') {
      saveCustomBlocks([
        ...customBlocks,
        {
          id: `blk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          sectionId: customBlockModal.sectionId,
          position: customBlockModal.position,
          type: 'text',
          heading: customBlockModal.heading.trim(),
          body: customBlockModal.body.trim(),
        },
      ])
    } else if (customBlockModal.blockId) {
      saveCustomBlocks(
        customBlocks.map((b) =>
          b.id === customBlockModal.blockId
            ? {
                ...b,
                position: customBlockModal.position,
                heading: customBlockModal.heading.trim(),
                body: customBlockModal.body.trim(),
                caption: customBlockModal.caption.trim(),
              }
            : b
        )
      )
    }
    setCustomBlockModal(null)
  }

  async function saveEditsToServer() {
    setSaving(true)
    try {
      const textsToSave = editingTextKey ? { ...texts, [editingTextKey]: editingTextDraft } : texts
      if (editingTextKey) {
        setTexts(textsToSave)
        setEditingTextKey(null)
      }
      const res = await fetch('/api/cms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          texts: textsToSave,
          images,
          sectionOrder,
          hiddenSections,
          updatedBy: 'David / Melia',
        }),
      })
      if (!res.ok) throw new Error('Save failed')
      setDirty(false)
      setSaveToast('Saved live! Everyone sees your updates now.')
      setTimeout(() => setSaveToast(null), 4000)
    } catch {
      alert('Failed to save changes. Please check connection and try again.')
    } finally {
      setSaving(false)
    }
  }

  async function resetAllEdits() {
    if (!window.confirm('Reset all text, photo, and section edits back to default?')) return
    setSaving(true)
    try {
      await fetch('/api/cms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reset: true }),
      })
      setTexts({})
      setImages({})
      setSectionOrder(DEFAULT_SECTION_ORDER)
      setHiddenSections([])
      setDirty(false)
      setSaveToast('All edits reset to default.')
      setTimeout(() => setSaveToast(null), 3500)
    } finally {
      setSaving(false)
    }
  }

  function renderCustomBlocksFor(sectionId: string, position: 'top' | 'bottom') {
    const list = customBlocks.filter((b) => b.sectionId === sectionId && b.position === position)
    if (list.length === 0) return null
    return (
      <div className="bg-[#0e1014] border-y border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
          {list.map((blk) => (
            <div
              key={blk.id}
              className={`relative border ${
                editMode ? 'border-dashed border-[#e69a74]/60 p-4 bg-[#14171e]' : 'border-white/10 p-6 bg-[#14161a]'
              } space-y-3`}
            >
              {editMode && (
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10 text-[10px] font-mono uppercase tracking-wider text-[#f2c3aa]">
                  <span>Custom {blk.type === 'photo' ? 'Photo' : 'Text Box'} ({blk.position})</span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {blk.type === 'photo' ? (
                      <button
                        type="button"
                        onClick={() => openImagePicker(`__swapBlockPhoto:${blk.id}`, 'Swap Custom Photo', blk.imageUrl || '')}
                        className="px-2 py-0.5 bg-[#b8643c] text-white rounded"
                      >
                        Swap Photo
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          setCustomBlockModal({
                            mode: 'edit',
                            blockId: blk.id,
                            sectionId: blk.sectionId,
                            position: blk.position,
                            type: 'text',
                            heading: blk.heading || '',
                            body: blk.body || '',
                            caption: blk.caption || '',
                          })
                        }
                        className="px-2 py-0.5 bg-[#b8643c] text-white rounded"
                      >
                        Edit Text
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => saveCustomBlocks(customBlocks.filter((b) => b.id !== blk.id))}
                      className="px-2 py-0.5 border border-red-400/50 bg-red-950/50 text-red-200 rounded"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              )}
              {blk.type === 'photo' && blk.imageUrl ? (
                <figure className="space-y-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={blk.imageUrl}
                    alt={blk.caption || 'Hoodee custom photo'}
                    className="w-full max-h-[520px] object-contain mx-auto bg-black border border-white/10"
                  />
                  {blk.caption && <figcaption className="text-xs text-zinc-300 text-center">{blk.caption}</figcaption>}
                </figure>
              ) : (
                <div className="space-y-2 max-w-3xl">
                  {blk.heading && <h3 className="text-xl font-semibold text-white">{blk.heading}</h3>}
                  {blk.body && <p className="text-sm text-zinc-300 leading-relaxed whitespace-pre-line">{blk.body}</p>}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    )
  }

  function renderSectionWrapper(sectionId: string, content: React.ReactNode) {
    if (hiddenSections.includes(sectionId)) return null
    const visibleIdx = sectionOrder.indexOf(sectionId)
    return (
      <div key={sectionId} className={`relative ${editMode ? 'ring-1 ring-[#e69a74]/35' : ''}`}>
        {editMode && (
          <div className="no-print bg-[#1a1614] border-y border-[#d68c67]/50 px-4 py-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-200">
            <span className="font-mono font-semibold text-[#f2c3aa] uppercase tracking-wider">
              Section · {SECTION_LABELS[sectionId] || sectionId}
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  setCustomBlockModal({
                    mode: 'new',
                    sectionId,
                    position: 'bottom',
                    type: 'text',
                    heading: '',
                    body: '',
                    caption: '',
                  })
                }
                className="px-2.5 py-0.5 bg-[#b8643c] text-white font-semibold hover:bg-[#9f512c]"
              >
                + Text Box
              </button>
              <button
                type="button"
                onClick={() => openImagePicker(`__addPhoto:${sectionId}`, `Add Photo to ${SECTION_LABELS[sectionId] || sectionId}`, '')}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-sky-700 text-white font-semibold hover:bg-sky-600"
              >
                <ImageIcon className="w-3 h-3" /> + Add Photo
              </button>
              <button
                type="button"
                disabled={visibleIdx <= 0}
                onClick={() => moveSection(sectionId, -1)}
                className="inline-flex items-center gap-1 px-2 py-0.5 border border-white/20 hover:bg-white/10 disabled:opacity-35"
              >
                <ArrowUp className="w-3 h-3" /> Up
              </button>
              <button
                type="button"
                disabled={visibleIdx >= sectionOrder.length - 1}
                onClick={() => moveSection(sectionId, 1)}
                className="inline-flex items-center gap-1 px-2 py-0.5 border border-white/20 hover:bg-white/10 disabled:opacity-35"
              >
                <ArrowDown className="w-3 h-3" /> Down
              </button>
              <button
                type="button"
                onClick={() => toggleHideSection(sectionId)}
                className="inline-flex items-center gap-1 px-2 py-0.5 border border-red-400/40 text-red-300 hover:bg-red-500/20"
              >
                <EyeOff className="w-3 h-3" /> Hide
              </button>
            </div>
          </div>
        )}
        {renderCustomBlocksFor(sectionId, 'top')}
        {content}
        {renderCustomBlocksFor(sectionId, 'bottom')}
      </div>
    )
  }

  const sectionsMap: Record<string, React.ReactNode> = {
    /* 01 · STRONG ARCHITECTURAL HERO (CLEAN & UNCLUTTERED) */
    hero: (
      <section className="relative min-h-[78vh] flex items-end overflow-hidden border-b border-white/10">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={getImg('hero.bg', MEDIA.heroCortenBox)}
          alt="Hoodee architectural aluminium sun hood made in Booragoon WA"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <EditableImageOverlay
          id="hero.bg"
          label="Hero Background Photo"
          currentUrl={getImg('hero.bg', MEDIA.heroCortenBox)}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b0c0e] via-[#0b0c0e]/55 to-[#0b0c0e]/25 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0b0c0e]/90 via-[#0b0c0e]/45 to-transparent pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 pt-24 pb-16 space-y-6">
          <div className="max-w-2xl space-y-5">
            <div className="flex flex-wrap items-center gap-4">
              <HoodeeBrandLogo className="h-14 sm:h-16" />
              <div className="border-l-2 border-[#d68c67] pl-4">
                <EditableText
                  id="hero.origin"
                  fallback="MADE IN BOORAGOON, WESTERN AUSTRALIA"
                  as="div"
                  className="text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-[#f2c3aa]"
                />
                <EditableText
                  id="hero.subOrigin"
                  fallback="PERTH METAL INDUSTRIES · SHIPPED FLAT-PACK AUSTRALIA-WIDE"
                  as="div"
                  className="text-[11px] font-mono uppercase tracking-[0.14em] text-zinc-300 mt-0.5"
                />
              </div>
            </div>

            <h1 className="text-4xl sm:text-6xl font-light tracking-[-0.02em] leading-[1.05] text-white">
              <EditableText id="hero.h1Line1" fallback="Architectural lines." />
              <br />
              <EditableText
                id="hero.h1Line2"
                fallback="Folded to the millimetre."
                className="font-semibold text-[#f3f3f1]"
              />
            </h1>

            <EditableText
              id="hero.lead"
              multiline
              as="p"
              fallback="Precision-folded 3mm, 5mm & 6mm blade aluminium window hoods — engineered in Booragoon WA for effortless on-site installation at factory-direct Australian pricing."
              className="text-sm sm:text-base text-zinc-200 leading-relaxed max-w-xl font-light"
            />

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/configure"
                className="inline-flex items-center gap-2.5 px-7 py-4 text-xs sm:text-sm uppercase tracking-[0.15em] font-bold bg-white text-[#0b0c0e] hover:bg-[#e8e5df] transition shadow-xl"
              >
                <Box className="w-4 h-4" />
                <EditableText id="hero.ctaPrimary" fallback="Build & Quote in 3D" />
                <ArrowUpRight className="w-4 h-4" />
              </Link>
              <Link
                href="/sun-calculator"
                className="inline-flex items-center gap-2 px-6 py-4 text-xs uppercase tracking-[0.15em] font-semibold border border-[#d68c67]/70 text-[#f2c3aa] hover:bg-[#d68c67]/15 transition"
              >
                <Sun className="w-4 h-4" />
                Sun Depth Calculator
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 px-5 py-4 text-xs uppercase tracking-[0.15em] font-semibold border border-white/25 text-white hover:bg-white/10 transition"
              >
                <Phone className="w-3.5 h-3.5" />
                {COMPANY.phoneDisplay}
              </Link>
            </div>
          </div>
        </div>
      </section>
    ),

    /* 02 · KEY FEATURED INSTALLATIONS (TOP 6 HERO PHOTOS ONLY -> LINK TO FULL /gallery) */
    'featured-gallery': (
      <section className="py-16 sm:py-20 border-b border-white/10 bg-[#0b0c0e]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.22em] text-[#e69a74]">
                <Images className="w-3.5 h-3.5" />
                Real Australian Installations
              </div>
              <h2 className="text-3xl sm:text-4xl font-light text-white">
                <EditableText id="gal.h2a" fallback="Built for Australian light." />{' '}
                <EditableText
                  id="gal.h2b"
                  fallback="Proven across WA."
                  className="font-semibold text-zinc-300"
                />
              </h2>
            </div>
            <Link
              href="/gallery"
              className="inline-flex items-center gap-2 px-5 py-3 text-xs uppercase tracking-[0.15em] font-semibold border border-white/25 text-white hover:border-[#e69a74] hover:text-[#f2c3aa] transition"
            >
              View Full Gallery
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            {featuredPhotos.map((item) => {
              const imgUrl = getImg(`home.gal.${item.id}`, item.image)
              return (
                <figure
                  key={item.id}
                  onClick={() =>
                    !editMode &&
                    setLightboxImg({ src: imgUrl, title: item.title, profile: item.profile })
                  }
                  className={`${item.span} group cursor-zoom-in border border-white/10 bg-[#14161a] overflow-hidden relative hover:border-[#e69a74]/60 transition`}
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-black">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={imgUrl}
                      alt={item.title}
                      loading="lazy"
                      className="w-full h-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <EditableImageOverlay
                      id={`home.gal.${item.id}`}
                      label={item.title}
                      currentUrl={imgUrl}
                    />
                    {!editMode && (
                      <span className="opacity-0 group-hover:opacity-100 absolute top-3 right-3 p-1.5 bg-black/80 text-white border border-white/20 transition">
                        <Expand className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </div>
                  <figcaption className="p-4 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-semibold text-white">{item.title}</div>
                      <div className="text-xs text-zinc-400 mt-0.5">{item.profile}</div>
                    </div>
                    <span className="text-[10px] font-mono uppercase text-[#e69a74] shrink-0">
                      {item.location}
                    </span>
                  </figcaption>
                </figure>
              )
            })}
          </div>
        </div>
      </section>
    ),

    /* 03 · WHY HOODEE (5 CRISP PILLARS — BOORAGOON WA) */
    pillars: (
      <section className="py-16 border-b border-white/10 bg-[#101215]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.22em] text-[#e69a74]">
              <Award className="w-3.5 h-3.5" />
              Why Homeowners, Architects &amp; Builders Choose Hoodee
            </div>
            <span className="text-[11px] font-mono text-zinc-400">
              DIRECT FROM THE MANUFACTURER · BOORAGOON WA
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {[
              { num: '01', tag: 'BEST PRICING IN AUSTRALIA', title: 'Factory-Direct Value', body: 'Transparent online 3D quoting direct from our Perth workshop — zero middleman markups.' },
              { num: '02', tag: 'MADE IN BOORAGOON WA', title: 'Locally Fabricated', body: 'Laser-cut, folded, and checked in-house by Perth Metal Industries for harsh Australian conditions.' },
              { num: '03', tag: 'HIGH-END DESIGN', title: 'Crisp Architectural Lines', body: 'Millimetre-accurate 3mm, 5mm & 6mm blade profiles with optional tapered ends and concealed gussets.' },
              { num: '04', tag: 'PREMIUM COLOUR RANGE', title: 'Dulux, Colorbond & Corten', body: 'Full architectural palette including Monument, Surfmist, Night Sky, Electro Bronze & Corten.' },
              { num: '05', tag: "ARCHITECTS' CHOICE", title: 'Built to Specify', body: 'Vector DWG wall fixing details, 2–3 day shop drawings, and flat-pack Australia-wide delivery.' },
            ].map((p) => (
              <div key={p.num} className="space-y-2 border-t border-white/15 pt-4">
                <div className="text-[10px] font-mono text-[#e69a74]">
                  {p.num} / {p.tag}
                </div>
                <EditableText
                  id={`pillar.${p.num}.title`}
                  fallback={p.title}
                  as="h3"
                  className="text-base font-semibold text-white"
                />
                <EditableText
                  id={`pillar.${p.num}.body`}
                  multiline
                  as="p"
                  fallback={p.body}
                  className="text-xs text-zinc-400 leading-relaxed"
                />
              </div>
            ))}
          </div>
        </div>
      </section>
    ),

    /* 04 · DIRECT 3D BUILD & QUOTE ACCESS (NO VIDEO TOUR — DIRECT WIZARD ACCESS!) */
    'estimator-access': (
      <section className="py-16 sm:py-20 border-b border-white/10 bg-[#0b0c0e]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="border border-[#d68c67]/40 bg-gradient-to-br from-[#191614] via-[#12151c] to-[#0e1014] p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.22em] text-[#e69a74]">
                <Box className="w-4 h-4" />
                Step-by-Step 3D Build &amp; Quote Wizard
              </div>
              <h2 className="text-3xl sm:text-4xl font-light text-white leading-tight">
                <EditableText id="wiz.h2a" fallback="Design, price & order" />{' '}
                <EditableText
                  id="wiz.h2b"
                  fallback="your window hoods in 5 simple clicks."
                  className="font-semibold text-[#f2c3aa]"
                />
              </h2>
              <EditableText
                id="wiz.desc"
                multiline
                as="p"
                fallback="Click through our guided side-stage wizard — pick your profile, dial window size, choose a Colorbond or Corten finish, inspect in live 3D, and review or buy online immediately."
                className="text-sm text-zinc-300 leading-relaxed max-w-xl"
              />
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/configure"
                  className="inline-flex items-center gap-2.5 px-7 py-4 text-xs sm:text-sm uppercase tracking-[0.15em] font-bold bg-[#b8643c] text-white hover:bg-[#9f512c] transition shadow-xl"
                >
                  <Box className="w-4 h-4" />
                  Launch 3D Build &amp; Quote Wizard
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/sun-calculator"
                  className="inline-flex items-center gap-2 px-5 py-4 text-xs uppercase tracking-[0.15em] font-semibold border border-white/25 text-zinc-200 hover:bg-white/10 transition"
                >
                  <Sun className="w-4 h-4 text-[#e69a74]" />
                  Unsure of Depth? Try Sun Calculator
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-1 gap-2.5 text-xs">
              {[
                { step: '01', title: 'Select Hood Style', desc: 'U-Hood, Box (B), L-Hood, Top Blade (J) or Chamfered (R)' },
                { step: '02', title: 'Window Size & Depth', desc: 'Auto-calculates 3mm (N2) vs 5mm (N3) + optional taper' },
                { step: '03', title: 'Edge & Fixing Options', desc: '40mm standard fold or 6mm architectural razor blade' },
                { step: '04', title: 'Colour & Finish', desc: 'Live 3D Colorbond, Dulux & Weathered Corten preview' },
                { step: '05', title: 'Review & Buy Now', desc: 'Instant itemised quote PDF or 50% online deposit checkout' },
              ].map((s) => (
                <Link
                  key={s.step}
                  href={`/configure?step=${Number(s.step)}`}
                  className="flex items-center gap-3.5 px-4 py-3 bg-[#0b0d12]/80 border border-white/10 hover:border-[#e69a74] transition group"
                >
                  <span className="font-mono text-xs font-bold text-[#e69a74] w-6">{s.step}</span>
                  <div className="flex-1">
                    <div className="font-semibold text-white group-hover:text-[#f2c3aa]">{s.title}</div>
                    <div className="text-[11px] text-zinc-400">{s.desc}</div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-zinc-500 group-hover:text-[#e69a74]" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    ),

    /* 05 · EXPLORE DEDICATED PAGES (CLEAN NAVIGATION CARDS — ZERO DUPLICATED CONTENT ON HOME!) */
    'explore-pages': (
      <section className="py-16 sm:py-20 bg-[#101215]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="space-y-1.5">
            <div className="text-[11px] font-mono uppercase tracking-[0.22em] text-[#e69a74]">
              Explore Hoodee
            </div>
            <h2 className="text-2xl sm:text-3xl font-light text-white">
              Everything you need — <span className="font-semibold">in its own clean space.</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                href: '/gallery',
                icon: Images,
                tag: '17 Real Projects',
                title: 'Installations Gallery',
                desc: 'Browse residential, coastal, commercial, and pre-cladding installations across WA.',
                cta: 'Open Gallery',
              },
              {
                href: '/engineering',
                icon: Layers,
                tag: 'Architects & Builders',
                title: 'Engineering & CAD',
                desc: 'Interlocking joints, redacted assembly plates, all 8 vector DWG fixing details & PDF guide.',
                cta: 'View CAD & Specs',
              },
              {
                href: '/finishes',
                icon: Palette,
                tag: 'Dulux · Colorbond · Corten',
                title: 'Colours & Delivery',
                desc: 'Compare finishes, 2–3d / 2w / 1–2w production lead times, and Australia-wide shipping.',
                cta: 'Explore Finishes',
              },
              {
                href: '/contact',
                icon: MapPin,
                tag: 'Booragoon WA HQ',
                title: 'Contact & Meet David',
                desc: `${COMPANY.address} · Call ${COMPANY.phoneDisplay} or use our pre-filled quick-email form.`,
                cta: 'Contact Us',
              },
            ].map((card) => {
              const Icon = card.icon
              return (
                <Link
                  key={card.href}
                  href={card.href}
                  className="border border-white/15 bg-[#14161a] p-6 flex flex-col justify-between gap-6 hover:border-[#e69a74] hover:bg-[#191715] transition group"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Icon className="w-5 h-5 text-[#e69a74]" />
                      <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400">
                        {card.tag}
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-white group-hover:text-[#f2c3aa]">
                      {card.title}
                    </h3>
                    <p className="text-xs text-zinc-400 leading-relaxed">{card.desc}</p>
                  </div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#f2c3aa]">
                    {card.cta}
                    <ArrowRight className="w-3.5 h-3.5 transition group-hover:translate-x-1" />
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      </section>
    ),
  }

  const editTopBar = (
    <div className="bg-[#111317] border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 min-h-9 py-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <div className="flex flex-wrap items-center gap-2.5 text-zinc-300">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#b8643c]/25 text-[#f2c3aa] border border-[#b8643c]/40 font-semibold uppercase tracking-wider text-[10px]">
            <Sparkles className="w-3 h-3" />
            {COMPANY.madeIn}
          </span>
          <a href={COMPANY.phoneHref} className="hidden md:inline-flex items-center gap-1 text-white hover:text-[#e69a74] font-mono">
            <Phone className="w-3 h-3 text-[#e69a74]" />
            {COMPANY.phoneDisplay}
          </a>
          <button
            type="button"
            onClick={() => {
              setEditMode((v) => !v)
              setEditingTextKey(null)
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full font-semibold transition border ${
              editMode
                ? 'bg-[#b8643c] text-white border-[#f2c3aa]'
                : 'bg-white/10 text-white border-white/20 hover:bg-white/20'
            }`}
          >
            <Edit3 className="w-3 h-3" />
            {editMode ? 'Exit Edit Mode' : 'Edit Website Mode'}
          </button>
          {editMode && (
            <>
              <button
                type="button"
                disabled={saving}
                onClick={saveEditsToServer}
                className={`inline-flex items-center gap-1 px-3 py-0.5 rounded-full font-semibold ${
                  dirty ? 'bg-emerald-500 text-zinc-950 hover:bg-emerald-400' : 'bg-zinc-800 text-zinc-300'
                }`}
              >
                <Save className="w-3 h-3" />
                {saving ? 'Saving...' : dirty ? 'Save Live Changes' : 'Saved'}
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={resetAllEdits}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border border-white/20 text-zinc-300 hover:bg-white/10"
              >
                <RotateCcw className="w-3 h-3" /> Reset
              </button>
            </>
          )}
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden lg:inline text-zinc-400 font-mono text-[10px]">{COMPANY.address}</span>
          <Link href="/admin" className="text-[#e69a74] hover:text-white font-semibold">
            Owner Portal (/admin)
          </Link>
        </div>
      </div>

      {editMode && hiddenSections.length > 0 && (
        <div className="bg-[#231915] border-t border-[#d68c67]/40 px-4 sm:px-6 py-1.5 text-[11px] text-[#f2c3aa]">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center gap-2">
            <span className="text-zinc-300">Hidden sections:</span>
            {hiddenSections.map((hid) => (
              <button
                key={hid}
                type="button"
                onClick={() => toggleHideSection(hid)}
                className="inline-flex items-center gap-1 px-2 py-0.5 bg-white/10 hover:bg-white/20 text-white rounded border border-white/20"
              >
                <Eye className="w-3 h-3" /> Restore {SECTION_LABELS[hid] || hid}
              </button>
            ))}
          </div>
        </div>
      )}

      {saveToast && (
        <div className="bg-emerald-600 text-white text-center text-xs font-semibold py-1.5 px-4">
          ✓ {saveToast}
        </div>
      )}
    </div>
  )

  return (
    <EditModeContext.Provider value={{ editMode, getText, startEditText, openImagePicker }}>
      <div className="min-h-screen bg-[#0b0c0e] text-[#f3f3f1] selection:bg-[#b8643c] selection:text-white flex flex-col">
        <SiteHeader topSlot={editTopBar} />

        <main className="flex-1">
          {sectionOrder.map((secId) => renderSectionWrapper(secId, sectionsMap[secId]))}
        </main>

        <SiteFooter />

        {/* Custom Block Modal */}
        {customBlockModal && (
          <div
            onClick={() => setCustomBlockModal(null)}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="max-w-xl w-full bg-[#141821] border border-white/20 p-5 space-y-4 shadow-2xl text-white"
            >
              <div className="flex items-center justify-between">
                <div className="text-sm font-semibold">
                  {customBlockModal.mode === 'new' ? 'Add New Text Box' : 'Edit Custom Text Box'}
                </div>
                <button type="button" onClick={() => setCustomBlockModal(null)} className="text-zinc-400 hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <input
                autoFocus
                type="text"
                value={customBlockModal.heading}
                onChange={(e) => setCustomBlockModal({ ...customBlockModal, heading: e.target.value })}
                placeholder="Heading (optional)"
                className="w-full px-3 py-2 text-sm bg-[#0b0d12] border border-white/20 text-white focus:border-[#e69a74] focus:outline-none"
              />
              <textarea
                rows={4}
                value={customBlockModal.body}
                onChange={(e) => setCustomBlockModal({ ...customBlockModal, body: e.target.value })}
                placeholder="Paragraph text..."
                className="w-full px-3 py-2 text-sm bg-[#0b0d12] border border-[#e69a74] text-white focus:outline-none"
              />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setCustomBlockModal(null)} className="px-3.5 py-1.5 text-xs border border-white/20 text-zinc-300">
                  Cancel
                </button>
                <button type="button" onClick={commitCustomBlockModal} className="px-4 py-1.5 text-xs font-semibold bg-[#b8643c] text-white">
                  Save Block
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Zero-Glitch Text Editor Modal */}
        {editingTextKey && (
          <div
            onClick={() => setEditingTextKey(null)}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="max-w-xl w-full bg-[#141821] border border-white/20 p-5 space-y-4 shadow-2xl text-white"
            >
              <div className="flex items-center justify-between">
                <div className="text-xs font-mono uppercase tracking-wider text-[#e69a74]">
                  Edit Text · {editingTextKey}
                </div>
                <button type="button" onClick={() => setEditingTextKey(null)} className="text-zinc-400 hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              </div>
              {editingTextMultiline ? (
                <textarea
                  autoFocus
                  rows={5}
                  value={editingTextDraft}
                  onChange={(e) => setEditingTextDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') commitEditText()
                    if (e.key === 'Escape') setEditingTextKey(null)
                  }}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#0b0d12] border border-[#e69a74] text-white focus:outline-none leading-relaxed rounded"
                />
              ) : (
                <input
                  autoFocus
                  type="text"
                  value={editingTextDraft}
                  onChange={(e) => setEditingTextDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') commitEditText()
                    if (e.key === 'Escape') setEditingTextKey(null)
                  }}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#0b0d12] border border-[#e69a74] text-white focus:outline-none rounded"
                />
              )}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={removeEditText}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold border border-red-400/50 bg-red-950/50 text-red-200 rounded"
                  >
                    <EyeOff className="w-3.5 h-3.5" /> Remove / Hide Text
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingTextDraft(editingTextFallback)}
                    className="text-[11px] text-zinc-400 hover:text-white underline"
                  >
                    Reset to default
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => setEditingTextKey(null)} className="px-3.5 py-1.5 text-xs border border-white/20 text-zinc-300 rounded">
                    Cancel
                  </button>
                  <button type="button" onClick={commitEditText} className="px-4 py-1.5 text-xs font-semibold bg-[#b8643c] text-white rounded">
                    Apply Text
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Image Picker Modal */}
        {pickingImageKey && (
          <div
            onClick={() => setPickingImageKey(null)}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="max-w-3xl w-full max-h-[88vh] flex flex-col bg-[#141821] border border-white/20 shadow-2xl overflow-hidden"
            >
              <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between">
                <div className="text-sm font-semibold text-white">Select Photo: {pickingImageLabel}</div>
                <button type="button" onClick={() => setPickingImageKey(null)} className="text-zinc-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-5 overflow-y-auto space-y-5">
                <div className="p-4 border border-dashed border-[#d68c67]/60 bg-[#1c1715] flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold text-white">Upload Photo from Your Device</div>
                    <div className="text-[11px] text-zinc-400">JPG, PNG, WebP, or AVIF (up to 4.2MB)</div>
                  </div>
                  <label className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#b8643c] text-white cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    {uploadingImage ? 'Uploading...' : 'Choose File'}
                    <input type="file" accept="image/*" disabled={uploadingImage} onChange={handleDirectPhotoUpload} className="hidden" />
                  </label>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={imageUrlDraft}
                    onChange={(e) => setImageUrlDraft(e.target.value)}
                    placeholder="Or paste an image URL..."
                    className="flex-1 px-3 py-2 text-xs bg-[#0b0d12] border border-white/20 text-white"
                  />
                  <button type="button" onClick={() => applyPickedImage(imageUrlDraft)} className="px-4 py-2 text-xs font-semibold bg-white text-[#0b0c0e]">
                    Use URL
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                  {vaultOptions.map((opt) => (
                    <button
                      key={opt.url}
                      type="button"
                      onClick={() => applyPickedImage(opt.url)}
                      className="text-left border border-white/15 hover:border-[#e69a74] bg-[#0b0d12] overflow-hidden"
                    >
                      <div className="aspect-[16/10] bg-zinc-900 overflow-hidden">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={opt.url} alt={opt.label} loading="lazy" className="w-full h-full object-cover" />
                      </div>
                      <div className="p-1.5 text-[10px] text-zinc-300 truncate">{opt.label}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Lightbox */}
        {lightboxImg && (
          <div
            onClick={() => setLightboxImg(null)}
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div onClick={(e) => e.stopPropagation()} className="max-w-5xl w-full bg-[#12151c] border border-white/20 shadow-2xl overflow-hidden">
              <div className="px-5 py-3 bg-[#0b0c0e] border-b border-white/10 flex items-center justify-between">
                <div>
                  <div className="text-sm font-semibold text-white">{lightboxImg.title}</div>
                  <div className="text-xs text-zinc-400">{lightboxImg.profile}</div>
                </div>
                <button type="button" onClick={() => setLightboxImg(null)} className="text-zinc-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-4 bg-black flex justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={lightboxImg.src} alt={lightboxImg.title} className="max-h-[78vh] w-auto object-contain" />
              </div>
            </div>
          </div>
        )}
      </div>
    </EditModeContext.Provider>
  )
}

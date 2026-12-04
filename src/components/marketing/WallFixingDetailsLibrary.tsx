'use client'

import React, { useState } from 'react'
import { Download, Expand, Image as ImageIcon, Printer, X } from 'lucide-react'

export interface FixingDetailItem {
  id: string
  code: string
  title: string
  category: string
  substrate: string
  fixingSpec: string
  spanNote: string
  defaultImage: string
}

export const FIXING_DETAILS: FixingDetailItem[] = [
  {
    id: 'timber-head',
    code: 'DTL-01',
    title: 'Fixed to Timber Frame',
    category: 'Head / Wall Fixing',
    substrate: 'Timber / Steel Frame + Cladding Over Upturn Lip',
    fixingSpec:
      'M8 × 90mm stainless steel coach screws @ 200mm cts top & bottom fixed through timber batten; cladding runs over 75mm upturn lip.',
    spanNote:
      '400mm max (3mm Alu) · 600mm max (5mm Alu) · 800–1000mm custom w/ external gussets · 500mm max (5mm no front fold)',
    defaultImage: '/media/fixing_cad/dtl_01_timber_frame.svg',
  },
  {
    id: 'brick-cover',
    code: 'DTL-02',
    title: 'Fixed to Brickwork or Cladding (Proprietary Cover)',
    category: 'Head / Wall Fixing',
    substrate: 'External Brickwork / Cladding + Proprietary Cover',
    fixingSpec:
      'M8 × 90mm stainless steel coach screws & Mungo plugs @ 200mm cts (can be countersunk on site) with proprietary cover over upturn lip.',
    spanNote:
      '400mm max (3mm Alu) · 600mm max (5mm Alu) · 800–1000mm custom w/ external gussets · 500mm max (5mm no front fold)',
    defaultImage: '/media/fixing_cad/dtl_02_brickwork_cover.svg',
  },
  {
    id: 'pre-window',
    code: 'DTL-03',
    title: 'Fixed Before Window Installation',
    category: 'Head / Wall Fixing',
    substrate: 'External Brickwork / Timber Frame (Pre-Window)',
    fixingSpec:
      'M8 × 90mm stainless steel coach screws & Mungo plugs @ 200mm cts fixed through brickwork/timber frame prior to window install.',
    spanNote:
      '400mm max (3mm, 40mm fold) · 600mm max (5mm, 40mm fold) · 800–1000mm custom w/ external gussets · 500mm max (no fold)',
    defaultImage: '/media/fixing_cad/dtl_03_before_window.svg',
  },
  {
    id: 'double-fold',
    code: 'DTL-04',
    title: 'Double Fold Front Edge',
    category: 'Front Edge',
    substrate: 'External Brickwork + Proprietary Cover',
    fixingSpec:
      'M8 × 90mm stainless steel coach screws & Mungo plugs @ 200mm cts top & bottom with double-fold front edge profile.',
    spanNote:
      '400mm max (3mm Alu) · 600mm max (5mm Alu) · 800–1000mm custom w/ external gussets · 500mm max (5mm no front fold)',
    defaultImage: '/media/fixing_cad/dtl_04_double_fold.svg',
  },
  {
    id: 'base-cover',
    code: 'DTL-05',
    title: 'Fixed to Timber Frame — Base Hood (Cover)',
    category: 'Base Hood',
    substrate: 'External Wall Base Hood + Proprietary Cover',
    fixingSpec:
      'Base hood fixed with M8 × 90mm stainless steel coach screws @ 200mm cts through timber batten with proprietary cover.',
    spanNote:
      '400mm max (3mm Alu) · 600mm max (5mm Alu) · 800–1000mm custom w/ external gussets · 500mm max (5mm no front fold)',
    defaultImage: '/media/fixing_cad/dtl_05_base_hood_cover.svg',
  },
  {
    id: 'base-clad',
    code: 'DTL-06',
    title: 'Fixed to Timber Frame — Base Hood (Cladding)',
    category: 'Base Hood',
    substrate: 'Timber Frame Base Hood + Cladding Over Upturn Lip',
    fixingSpec:
      'Base hood with cladding running over 75mm upturn lip; M8 × 90mm stainless steel coach screws @ 200mm cts through timber batten.',
    spanNote:
      '400mm max (3mm Alu) · 600mm max (5mm Alu) · 800–1000mm custom w/ external gussets · 500mm max (5mm no front fold)',
    defaultImage: '/media/fixing_cad/dtl_06_base_hood_cladding.svg',
  },
  {
    id: 'sharp-edge',
    code: 'DTL-07',
    title: 'Sharp Front Edge',
    category: 'Front Edge',
    substrate: 'Timber Frame + Cladding Over Upturn Lip (No Fold)',
    fixingSpec:
      'Sharp front edge detail without return fold; M8 × 90mm stainless steel coach screws @ 200mm cts (material can be countersunk on site).',
    spanNote:
      '400mm max (3mm Alu) · 600mm max (5mm Alu) · 800–1000mm custom w/ external gussets · 500mm max (5mm no front fold)',
    defaultImage: '/media/fixing_cad/dtl_07_sharp_front_edge.svg',
  },
  {
    id: 'panel-joints',
    code: 'DTL-08',
    title: 'Panel Joint Details',
    category: 'Panel & Corner Joints',
    substrate: 'Spans >2m & Corner Assembly Options',
    fixingSpec:
      '50×5mm flat bar to top or underside for hoods over 2m long or high; Corner Joint Folded, Corner Joint Bracket, or Butt Joint (welded option).',
    spanNote:
      'Original Perth Metal Industries CAD details · Full multi-detail .DWG included for Architects & Engineers',
    defaultImage: '/media/fixing_cad/dtl_08_panel_joint_details.svg',
  },
]

export interface WallFixingEditProps {
  editMode?: boolean
  getText?: (key: string, fallback: string) => string
  onSetText?: (key: string, value: string) => void
  getImg?: (key: string, fallback: string) => string
  onPickImage?: (key: string, label: string, currentUrl: string) => void
}

export default function WallFixingDetailsLibrary({
  editMode = false,
  getText,
  onSetText,
  getImg,
  onPickImage,
}: WallFixingEditProps) {
  const [activeId, setActiveId] = useState<string>(FIXING_DETAILS[0].id)
  const [zoomItem, setZoomItem] = useState<FixingDetailItem | null>(null)
  const [textEditor, setTextEditor] = useState<{
    key: string
    label: string
    fallback: string
    draft: string
    multiline: boolean
  } | null>(null)

  const current = FIXING_DETAILS.find((d) => d.id === activeId) || FIXING_DETAILS[0]

  const resolveText = (key: string, fallback: string) =>
    getText ? getText(key, fallback) : fallback

  const resolveImg = (key: string, fallback: string) =>
    getImg ? getImg(key, fallback) : fallback

  function commitTextModal() {
    if (!textEditor || !onSetText) return
    onSetText(textEditor.key, textEditor.draft)
    setTextEditor(null)
  }

  function renderEditableText(
    key: string,
    fallback: string,
    className: string,
    multiline = false,
    Tag: 'span' | 'div' | 'p' | 'h3' = 'span',
    label = 'Fixing Library Text'
  ) {
    const val = resolveText(key, fallback)
    const isEmpty = val.trim() === ''
    if (!editMode && isEmpty) {
      return null
    }
    if (!editMode || !onSetText) {
      return <Tag className={className}>{val}</Tag>
    }
    if (isEmpty) {
      return (
        <span
          title="Text removed — click to restore or type new copy"
          onClick={(e: React.MouseEvent) => {
            e.preventDefault()
            e.stopPropagation()
            setTextEditor({ key, label, fallback, draft: val, multiline })
          }}
          className="inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono uppercase bg-zinc-100 text-[#9a4d2e] border border-dashed border-[#b8643c] cursor-pointer rounded-xs"
        >
          + Hidden text (restore)
        </span>
      )
    }
    return (
      <Tag
        title="Click to edit or remove text"
        onClick={(e: React.MouseEvent) => {
          e.preventDefault()
          e.stopPropagation()
          setTextEditor({
            key,
            label,
            fallback,
            draft: val,
            multiline,
          })
        }}
        className={`${className} cursor-pointer outline outline-1 outline-dashed outline-[#b8643c] hover:outline-2 hover:bg-[#b8643c]/10 rounded-xs px-0.5 -mx-0.5 transition`}
      >
        {val}
      </Tag>
    )
  }

  return (
    <div className="bg-white border border-zinc-300 p-5 sm:p-7 shadow-sm space-y-6">
      {/* Header Row with Master DWG Download */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 pb-4">
        <div className="space-y-1">
          {renderEditableText(
            'fixingLib.eyebrow',
            'Architects · Engineers · Builders · Downloadable CAD Fixing Library',
            'block text-[10px] font-mono uppercase tracking-[0.2em] text-[#9a4d2e] font-bold',
            false,
            'div'
          )}
          {renderEditableText(
            'fixingLib.title',
            'Substrate Wall Fixing, Front Edge & Panel Joint Details (Original CAD)',
            'text-lg sm:text-xl font-bold text-zinc-900',
            false,
            'h3'
          )}
          {renderEditableText(
            'fixingLib.desc',
            'Original Perth Metal Industries CAD section details framed uniformly for timber frame, steel stud, brickwork, pre-window installs, base hoods, double-fold & sharp edges, and >2m panel joints.',
            'text-xs text-zinc-600 max-w-2xl leading-relaxed',
            true,
            'p'
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/downloads/Hoodee_Wall_Fixing_Details.dwg"
            download="Hoodee_Wall_Fixing_Details.dwg"
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] bg-[#141619] text-white hover:bg-[#9a4d2e] transition"
          >
            <Download className="w-3.5 h-3.5" />
            Download All 8 Details (.DWG)
          </a>
        </div>
      </div>

      {/* Uniform 4-Column Grid Using David's Exact Original CAD Drawings */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {FIXING_DETAILS.map((item) => {
          const isActive = item.id === activeId
          const imgKey = `fixingLib.${item.id}.img`
          const imgUrl = resolveImg(imgKey, item.defaultImage)
          const itemTitle = resolveText(`fixingLib.${item.id}.title`, item.title)

          return (
            <div
              key={item.id}
              onClick={() => setActiveId(item.id)}
              className={`border transition cursor-pointer flex flex-col justify-between bg-white ${
                isActive
                  ? 'border-[#141619] ring-2 ring-[#9a4d2e]/40 shadow-md'
                  : 'border-zinc-300 hover:border-zinc-500'
              }`}
            >
              <div className="aspect-[840/640] bg-white overflow-hidden relative group flex items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={imgUrl}
                  alt={`${item.code} — ${itemTitle} (Original Hoodee CAD Detail)`}
                  className="w-full h-full object-contain"
                />
                {editMode && onPickImage ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault()
                      e.stopPropagation()
                      onPickImage(imgKey, `${item.code} · ${itemTitle}`, imgUrl)
                    }}
                    className="z-20 absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-semibold bg-[#b8643c] text-white border border-white/50 shadow-lg hover:bg-[#9f512c] transition"
                  >
                    <ImageIcon className="w-3 h-3" />
                    Swap / Upload CAD
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      setZoomItem(item)
                    }}
                    className="opacity-0 group-hover:opacity-100 absolute top-2 right-2 p-1.5 bg-[#141619]/90 text-white hover:bg-[#9a4d2e] transition"
                    title="Inspect Full-Size CAD Detail"
                  >
                    <Expand className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="p-3 border-t border-zinc-200 bg-[#faf9f6] flex items-center justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="text-[10px] font-mono font-bold text-[#9a4d2e]">
                    {item.code} ·{' '}
                    {renderEditableText(
                      `fixingLib.${item.id}.cat`,
                      item.category,
                      'inline',
                      false,
                      'span'
                    )}
                  </div>
                  {renderEditableText(
                    `fixingLib.${item.id}.title`,
                    item.title,
                    'block text-xs font-bold text-zinc-900 truncate mt-0.5',
                    false,
                    'div'
                  )}
                </div>
                <a
                  href={imgUrl}
                  download={`Hoodee_${item.code}_${item.id}.svg`}
                  onClick={(e) => e.stopPropagation()}
                  title={`Download ${item.code} Vector CAD Plate (.SVG)`}
                  className="shrink-0 p-1.5 border border-zinc-300 bg-white text-zinc-700 hover:bg-[#141619] hover:text-white transition"
                >
                  <Download className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          )
        })}
      </div>

      {/* Selected Detail Specification Readout (Editable in Edit Mode!) */}
      <div className="bg-[#f7f6f2] border border-zinc-300 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-bold px-2 py-0.5 bg-[#141619] text-[#f2c3aa]">
              {current.code}
            </span>
            {renderEditableText(
              `fixingLib.${current.id}.title`,
              current.title,
              'font-bold text-sm text-zinc-900',
              false,
              'span'
            )}
            <span className="text-[11px] font-mono text-zinc-500">
              ·{' '}
              {renderEditableText(
                `fixingLib.${current.id}.sub`,
                current.substrate,
                'inline',
                false,
                'span'
              )}
            </span>
          </div>
          {renderEditableText(
            `fixingLib.${current.id}.spec`,
            current.fixingSpec,
            'text-xs text-zinc-700 leading-relaxed',
            true,
            'p'
          )}
          {renderEditableText(
            `fixingLib.${current.id}.span`,
            current.spanNote,
            'text-[11px] font-mono text-zinc-600',
            false,
            'div'
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setZoomItem(current)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-zinc-900 text-zinc-900 bg-white hover:bg-zinc-100 transition"
          >
            <Expand className="w-3.5 h-3.5" />
            Inspect Full-Size
          </button>
          <a
            href={resolveImg(`fixingLib.${current.id}.img`, current.defaultImage)}
            download={`Hoodee_${current.code}_${current.id}.svg`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#9a4d2e] text-white hover:bg-[#7d3c22] transition"
          >
            <Download className="w-3.5 h-3.5" />
            Save {current.code} (.SVG)
          </a>
        </div>
      </div>

      {/* Full-Size Inspection Lightbox */}
      {zoomItem && (
        <div
          onClick={() => setZoomItem(null)}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-4xl w-full bg-white border border-zinc-300 shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-3 bg-[#141619] text-white flex items-center justify-between gap-3 text-xs">
              <div>
                <span className="font-mono text-[#e69a74] font-bold mr-2">{zoomItem.code}</span>
                <span className="font-semibold">
                  {resolveText(`fixingLib.${zoomItem.id}.title`, zoomItem.title)}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={resolveImg(`fixingLib.${zoomItem.id}.img`, zoomItem.defaultImage)}
                  download={`Hoodee_${zoomItem.code}_${zoomItem.id}.svg`}
                  className="inline-flex items-center gap-1 px-3 py-1 bg-white text-[#141619] font-semibold hover:bg-zinc-200"
                >
                  <Download className="w-3.5 h-3.5" /> Download Vector SVG
                </a>
                <a
                  href="/downloads/Hoodee_Wall_Fixing_Details.dwg"
                  download="Hoodee_Wall_Fixing_Details.dwg"
                  className="inline-flex items-center gap-1 px-3 py-1 bg-[#b8643c] text-white font-semibold hover:bg-[#9a4d2e]"
                >
                  <Printer className="w-3.5 h-3.5" /> Full DWG Pack
                </a>
                <button
                  type="button"
                  onClick={() => setZoomItem(null)}
                  className="p-1 text-zinc-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="p-4 bg-white flex justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={resolveImg(`fixingLib.${zoomItem.id}.img`, zoomItem.defaultImage)}
                alt={zoomItem.title}
                className="max-h-[78vh] w-auto object-contain"
              />
            </div>
          </div>
        </div>
      )}

      {/* Click-to-Edit Text Modal (Edit Website Mode) */}
      {textEditor && (
        <div
          onClick={() => setTextEditor(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-xl w-full bg-[#141821] border border-white/20 p-5 space-y-4 shadow-2xl text-white"
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-[10px] font-mono uppercase tracking-wider text-[#e69a74]">
                  Live Website Text Editor · Wall Fixings
                </div>
                <div className="text-sm font-semibold text-white">{textEditor.label}</div>
              </div>
              <button
                type="button"
                onClick={() => setTextEditor(null)}
                className="p-1 text-zinc-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {textEditor.multiline ? (
              <textarea
                autoFocus
                rows={4}
                value={textEditor.draft}
                onChange={(e) => setTextEditor({ ...textEditor, draft: e.target.value })}
                onKeyDown={(e) => {
                  if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') commitTextModal()
                  if (e.key === 'Escape') setTextEditor(null)
                }}
                className="w-full px-3 py-2 text-xs bg-[#0b0d12] border border-[#e69a74] text-white focus:outline-none leading-relaxed"
              />
            ) : (
              <input
                autoFocus
                type="text"
                value={textEditor.draft}
                onChange={(e) => setTextEditor({ ...textEditor, draft: e.target.value })}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') commitTextModal()
                  if (e.key === 'Escape') setTextEditor(null)
                }}
                className="w-full px-3 py-2 text-xs bg-[#0b0d12] border border-[#e69a74] text-white focus:outline-none"
              />
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (onSetText) onSetText(textEditor.key, '')
                    setTextEditor(null)
                  }}
                  className="px-3 py-1.5 text-xs font-semibold border border-red-400/50 bg-red-950/50 text-red-200 hover:bg-red-500/25 rounded transition"
                >
                  Remove / Hide Text
                </button>
                <button
                  type="button"
                  onClick={() => setTextEditor({ ...textEditor, draft: textEditor.fallback })}
                  className="text-[11px] text-zinc-400 hover:text-white underline"
                >
                  Reset to default
                </button>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setTextEditor(null)}
                  className="px-3.5 py-1.5 text-xs border border-white/20 text-zinc-300 hover:bg-white/10 rounded"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={commitTextModal}
                  className="px-4 py-1.5 text-xs font-semibold bg-[#b8643c] text-white hover:bg-[#9f512c] rounded"
                >
                  Apply Change
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

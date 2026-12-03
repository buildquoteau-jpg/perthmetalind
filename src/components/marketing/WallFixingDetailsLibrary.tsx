'use client'

import React, { useState } from 'react'
import { Download, Expand, Printer, X } from 'lucide-react'

export interface FixingDetailItem {
  id: string
  code: string
  title: string
  category: 'Head / Wall Fixing' | 'Base Hood' | 'Front Edge' | 'Panel & Corner Joints'
  substrate: string
  fixingSpec: string
  spanNote: string
}

export const FIXING_DETAILS: FixingDetailItem[] = [
  {
    id: 'timber-head',
    code: 'DTL-01',
    title: 'Fixed to Timber or Steel Frame',
    category: 'Head / Wall Fixing',
    substrate: 'Timber / Steel Stud + Cladding Over Lip',
    fixingSpec: 'M8 × 90mm 316 SS coach screws @ 200mm cts top & bottom through timber batten; cladding runs over 75mm upturn lip.',
    spanNote: '400mm max (3mm) · 600mm max (5mm) · 800–1000mm custom w/ gussets · 500mm max (5–6mm no fold)',
  },
  {
    id: 'brick-cover',
    code: 'DTL-02',
    title: 'Fixed to Brickwork or Cladding (Proprietary Cover)',
    category: 'Head / Wall Fixing',
    substrate: 'External Brickwork / Cladding + Cover Strip',
    fixingSpec: 'M8 × 90mm 316 SS coach screws & Mungo plugs @ 200mm cts (countersunk on site) with proprietary cover over upturn lip.',
    spanNote: '400mm max (3mm) · 600mm max (5mm) · 800–1000mm custom w/ gussets · 500mm max (5–6mm no fold)',
  },
  {
    id: 'pre-window',
    code: 'DTL-03',
    title: 'Fixed Before Window Installation',
    category: 'Head / Wall Fixing',
    substrate: 'External Brickwork / Timber Frame (Pre-Glaze)',
    fixingSpec: 'Pre-fixed prior to window install using M8 × 90mm 316 SS coach screws & Mungo plugs @ 200mm cts (countersunk on site).',
    spanNote: '400mm max (3mm, 40mm fold) · 600mm max (5mm, 40mm fold) · 800–1000mm custom w/ gussets',
  },
  {
    id: 'double-fold',
    code: 'DTL-04',
    title: 'Double Fold Front Edge',
    category: 'Front Edge',
    substrate: 'External Brickwork + Proprietary Cover',
    fixingSpec: 'M8 × 90mm 316 SS coach screws & Mungo plugs @ 200mm cts with architectural double-return front edge profile.',
    spanNote: '400mm max (3mm) · 600mm max (5mm) · 800–1000mm custom w/ external gussets top or bottom',
  },
  {
    id: 'base-cover',
    code: 'DTL-05',
    title: 'Fixed to Timber Frame — Base Hood (Cover)',
    category: 'Base Hood',
    substrate: 'External Wall Sill + Proprietary Cover',
    fixingSpec: 'Base sill hood fixed with M8 × 90mm 316 SS coach screws @ 200mm cts through timber batten + proprietary cover strip.',
    spanNote: '400mm max (3mm) · 600mm max (5mm) · 800–1000mm custom w/ gussets · 500mm max (no fold)',
  },
  {
    id: 'base-clad',
    code: 'DTL-06',
    title: 'Fixed to Timber Frame — Base Hood (Cladding)',
    category: 'Base Hood',
    substrate: 'Timber Frame Sill + Cladding Over Upturn Lip',
    fixingSpec: 'Base sill hood with external cladding running neatly over 75mm return lip; M8 × 90mm SS coach screws @ 200mm cts.',
    spanNote: '400mm max (3mm) · 600mm max (5mm) · 40mm front return fold · 75mm rear wall flange',
  },
  {
    id: 'sharp-edge',
    code: 'DTL-07',
    title: 'Sharp Front Edge (No Front Fold Blade)',
    category: 'Front Edge',
    substrate: 'Timber / Steel Frame + Cladding Over Lip',
    fixingSpec: 'Clean blade-edge profile without 40mm front fold; M8 × 90mm 316 SS coach screws @ 200mm cts (countersunk on site).',
    spanNote: '500mm max (5mm/6mm structural aluminium blade, no front fold) · Cladding over 75mm upturn lip',
  },
  {
    id: 'panel-joints',
    code: 'DTL-08',
    title: 'Panel Joint & Corner Connection Details',
    category: 'Panel & Corner Joints',
    substrate: 'Spans >2,000mm & Corner Assembly Options',
    fixingSpec: '50×5mm flat bar splice to top or underside for hoods >2m long/high; Folded Corner, Bracket Corner, or Butt Joint (welded option).',
    spanNote: 'Engineered modular flat-pack joins · Stainless bolted brackets · Welded upgrade available',
  },
]

function UniformCadPlateSvg({ item }: { item: FixingDetailItem }) {
  // Uniform architectural drafting plate (420x300 viewBox) with standardized border, hatches, lineweights, and title block
  return (
    <svg
      viewBox="0 0 420 300"
      className="w-full h-full bg-white select-none"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={`${item.code} ${item.title} CAD Architectural Detail`}
    >
      <defs>
        <pattern id={`hatch-${item.id}`} width="6" height="6" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
          <line x1="0" y1="0" x2="0" y2="6" stroke="#a1a1aa" strokeWidth="0.7" />
        </pattern>
        <pattern id={`brick-${item.id}`} width="10" height="6" patternUnits="userSpaceOnUse">
          <path d="M0 3 H10 M5 0 V3 M0 6 H10 M0 3 V6" stroke="#a1a1aa" strokeWidth="0.55" />
        </pattern>
      </defs>

      {/* Outer CAD Sheet Frame */}
      <rect x="6" y="6" width="408" height="288" stroke="#18181b" strokeWidth="1.2" fill="#ffffff" />
      <rect x="10" y="10" width="400" height="280" stroke="#d4d4d8" strokeWidth="0.6" />

      {/* Top Header Strip */}
      <line x1="10" y1="30" x2="410" y2="30" stroke="#18181b" strokeWidth="0.8" />
      <text x="18" y="23" fill="#9a4d2e" fontFamily="monospace" fontSize="8.5" fontWeight="700">
        {item.code} · HOODEE ARCHITECTURAL DETAIL
      </text>
      <text x="402" y="23" textAnchor="end" fill="#52525b" fontFamily="monospace" fontSize="7.5">
        SCALE NTS · ALL DIMS MM
      </text>

      {/* Main Drafting Area (y: 34 .. 226) */}
      {item.id === 'timber-head' && (
        <g>
          {/* Timber/Steel Stud Wall */}
          <rect x="74" y="46" width="24" height="162" fill={`url(#hatch-${item.id})`} stroke="#18181b" strokeWidth="1" />
          {/* Cladding running down over 75mm upturn lip */}
          <rect x="102" y="46" width="8" height="72" fill="#e4e4e7" stroke="#18181b" strokeWidth="0.9" />
          {/* Window Frame below */}
          <rect x="86" y="128" width="16" height="76" fill="#f4f4f5" stroke="#52525b" strokeWidth="0.9" />
          <line x1="94" y1="128" x2="94" y2="204" stroke="#71717a" strokeWidth="0.7" />
          {/* Hoodee 75mm Upturn Flange + Top Plate + 40mm Front Fold */}
          <path d="M99 66 L99 124 L204 127 L204 152" stroke="#18181b" strokeWidth="2.6" strokeLinejoin="miter" />
          {/* M8 Coach Screws */}
          <line x1="64" y1="84" x2="106" y2="84" stroke="#b8643c" strokeWidth="1.8" />
          <line x1="64" y1="106" x2="106" y2="106" stroke="#b8643c" strokeWidth="1.8" />
          {/* Dimensions */}
          <line x1="56" y1="66" x2="56" y2="124" stroke="#52525b" strokeWidth="0.7" />
          <line x1="52" y1="66" x2="60" y2="66" stroke="#52525b" strokeWidth="0.7" />
          <line x1="52" y1="124" x2="60" y2="124" stroke="#52525b" strokeWidth="0.7" />
          <text x="51" y="98" textAnchor="end" fill="#18181b" fontFamily="monospace" fontSize="7.5" fontWeight="700">75</text>

          <line x1="99" y1="168" x2="204" y2="168" stroke="#52525b" strokeWidth="0.7" />
          <line x1="99" y1="164" x2="99" y2="172" stroke="#52525b" strokeWidth="0.7" />
          <line x1="204" y1="164" x2="204" y2="172" stroke="#52525b" strokeWidth="0.7" />
          <text x="151" y="164" textAnchor="middle" fill="#18181b" fontFamily="monospace" fontSize="7.5" fontWeight="700">VARIES (200–600)</text>

          {/* Leader Callouts */}
          <polyline points="86,52 130,44 218,44" stroke="#18181b" strokeWidth="0.7" />
          <text x="222" y="47" fill="#18181b" fontFamily="monospace" fontSize="7.5" fontWeight="700">TIMBER OR STEEL FRAME</text>

          <polyline points="110,64 148,66 218,66" stroke="#18181b" strokeWidth="0.7" />
          <text x="222" y="69" fill="#18181b" fontFamily="monospace" fontSize="7.5">CLADDING OVER 75mm UPTURN LIP</text>

          <polyline points="106,95 148,96 218,96" stroke="#b8643c" strokeWidth="0.8" />
          <text x="222" y="95" fill="#9a4d2e" fontFamily="monospace" fontSize="7.5" fontWeight="700">M8 × 90mm 316 SS COACH SCREWS</text>
          <text x="222" y="105" fill="#52525b" fontFamily="monospace" fontSize="7">@ 200mm CTS TOP &amp; BOTTOM</text>
          <text x="222" y="114" fill="#52525b" fontFamily="monospace" fontSize="7">FIXED THROUGH TIMBER BATTEN</text>

          <polyline points="204,142 218,142" stroke="#18181b" strokeWidth="0.7" />
          <text x="222" y="145" fill="#18181b" fontFamily="monospace" fontSize="7.5">40mm FRONT RETURN FOLD</text>
        </g>
      )}

      {item.id === 'brick-cover' && (
        <g>
          {/* External Brickwork */}
          <rect x="66" y="46" width="32" height="162" fill={`url(#brick-${item.id})`} stroke="#18181b" strokeWidth="1" />
          {/* Cladding / Render over upturn */}
          <rect x="102" y="46" width="7" height="72" fill="#e4e4e7" stroke="#18181b" strokeWidth="0.85" />
          {/* Proprietary Cover Flashing */}
          <path d="M98 117 L122 117 L122 124" stroke="#9a4d2e" strokeWidth="2.1" />
          {/* Window reveal */}
          <rect x="86" y="128" width="16" height="76" fill="#f4f4f5" stroke="#52525b" strokeWidth="0.9" />
          {/* Hoodee Section */}
          <path d="M99 66 L99 124 L204 127 L204 152" stroke="#18181b" strokeWidth="2.6" />
          {/* M8 Screws & Mungo Plugs */}
          <line x1="60" y1="84" x2="106" y2="84" stroke="#b8643c" strokeWidth="1.8" />
          <line x1="60" y1="106" x2="106" y2="106" stroke="#b8643c" strokeWidth="1.8" />
          {/* 75mm dim */}
          <line x1="52" y1="66" x2="52" y2="124" stroke="#52525b" strokeWidth="0.7" />
          <text x="47" y="98" textAnchor="end" fill="#18181b" fontFamily="monospace" fontSize="7.5" fontWeight="700">75</text>
          <line x1="99" y1="168" x2="204" y2="168" stroke="#52525b" strokeWidth="0.7" />
          <text x="151" y="164" textAnchor="middle" fill="#18181b" fontFamily="monospace" fontSize="7.5" fontWeight="700">VARIES</text>
          {/* Leaders */}
          <polyline points="82,52 130,44 218,44" stroke="#18181b" strokeWidth="0.7" />
          <text x="222" y="47" fill="#18181b" fontFamily="monospace" fontSize="7.5" fontWeight="700">EXTERNAL BRICKWORK</text>

          <polyline points="109,64 148,65 218,65" stroke="#18181b" strokeWidth="0.7" />
          <text x="222" y="68" fill="#18181b" fontFamily="monospace" fontSize="7.5">CLADDING / RENDER OVER LIP</text>

          <polyline points="106,92 148,92 218,92" stroke="#b8643c" strokeWidth="0.8" />
          <text x="222" y="91" fill="#9a4d2e" fontFamily="monospace" fontSize="7.5" fontWeight="700">M8 × 90mm SS SCREWS &amp; MUNGO</text>
          <text x="222" y="101" fill="#52525b" fontFamily="monospace" fontSize="7">@ 200mm CTS (COUNTERSUNK)</text>

          <polyline points="122,120 162,120 218,120" stroke="#9a4d2e" strokeWidth="0.9" />
          <text x="222" y="123" fill="#9a4d2e" fontFamily="monospace" fontSize="7.5" fontWeight="700">PROPRIETARY COVER FLASHING</text>
        </g>
      )}

      {item.id === 'pre-window' && (
        <g>
          {/* Brickwork */}
          <rect x="66" y="46" width="32" height="162" fill={`url(#brick-${item.id})`} stroke="#18181b" strokeWidth="1" />
          {/* Window Installed After */}
          <rect x="98" y="127" width="16" height="76" fill="#e4e4e7" stroke="#18181b" strokeWidth="1" strokeDasharray="3 2" />
          {/* Hoodee Installed Direct to Masonry Before Window */}
          <path d="M99 64 L99 124 L204 127 L204 152" stroke="#18181b" strokeWidth="2.6" />
          {/* Fixings */}
          <line x1="60" y1="82" x2="105" y2="82" stroke="#b8643c" strokeWidth="1.8" />
          <line x1="60" y1="106" x2="105" y2="106" stroke="#b8643c" strokeWidth="1.8" />
          {/* Dims */}
          <line x1="52" y1="64" x2="52" y2="124" stroke="#52525b" strokeWidth="0.7" />
          <text x="47" y="96" textAnchor="end" fill="#18181b" fontFamily="monospace" fontSize="7.5" fontWeight="700">75</text>
          <line x1="99" y1="168" x2="204" y2="168" stroke="#52525b" strokeWidth="0.7" />
          <text x="151" y="164" textAnchor="middle" fill="#18181b" fontFamily="monospace" fontSize="7.5" fontWeight="700">VARIES</text>
          {/* Leaders */}
          <polyline points="82,52 130,44 218,44" stroke="#18181b" strokeWidth="0.7" />
          <text x="222" y="47" fill="#18181b" fontFamily="monospace" fontSize="7.5" fontWeight="700">EXTERNAL BRICKWORK / FRAME</text>

          <polyline points="104,92 148,88 218,88" stroke="#b8643c" strokeWidth="0.8" />
          <text x="222" y="87" fill="#9a4d2e" fontFamily="monospace" fontSize="7.5" fontWeight="700">M8 × 90mm SS SCREWS &amp; MUNGO</text>
          <text x="222" y="97" fill="#52525b" fontFamily="monospace" fontSize="7">@ 200mm CTS THROUGH WALL</text>
          <text x="222" y="106" fill="#52525b" fontFamily="monospace" fontSize="7">(CAN BE COUNTERSUNK ON SITE)</text>

          <polyline points="114,158 148,142 218,142" stroke="#52525b" strokeWidth="0.7" />
          <text x="222" y="145" fill="#18181b" fontFamily="monospace" fontSize="7.5">WINDOW INSTALLED AFTER HOOD</text>
        </g>
      )}

      {item.id === 'double-fold' && (
        <g>
          {/* Brickwork */}
          <rect x="66" y="46" width="32" height="162" fill={`url(#brick-${item.id})`} stroke="#18181b" strokeWidth="1" />
          <rect x="86" y="128" width="16" height="76" fill="#f4f4f5" stroke="#52525b" strokeWidth="0.9" />
          {/* Proprietary Cover */}
          <path d="M98 117 L120 117 L120 124" stroke="#9a4d2e" strokeWidth="2" />
          {/* Hoodee with DOUBLE FOLD Front Edge (down 40mm + inward return 20mm!) */}
          <path d="M99 66 L99 124 L204 127 L204 156 L186 156" stroke="#18181b" strokeWidth="2.6" strokeLinejoin="miter" />
          {/* Fixings */}
          <line x1="60" y1="84" x2="105" y2="84" stroke="#b8643c" strokeWidth="1.8" />
          <line x1="60" y1="106" x2="105" y2="106" stroke="#b8643c" strokeWidth="1.8" />
          {/* Dims */}
          <line x1="52" y1="66" x2="52" y2="124" stroke="#52525b" strokeWidth="0.7" />
          <text x="47" y="98" textAnchor="end" fill="#18181b" fontFamily="monospace" fontSize="7.5" fontWeight="700">75</text>
          <line x1="99" y1="176" x2="204" y2="176" stroke="#52525b" strokeWidth="0.7" />
          <text x="151" y="172" textAnchor="middle" fill="#18181b" fontFamily="monospace" fontSize="7.5" fontWeight="700">VARIES</text>
          {/* Leaders */}
          <polyline points="82,52 130,44 218,44" stroke="#18181b" strokeWidth="0.7" />
          <text x="222" y="47" fill="#18181b" fontFamily="monospace" fontSize="7.5" fontWeight="700">EXTERNAL BRICKWORK</text>

          <polyline points="104,92 148,88 218,88" stroke="#b8643c" strokeWidth="0.8" />
          <text x="222" y="87" fill="#9a4d2e" fontFamily="monospace" fontSize="7.5" fontWeight="700">M8 × 90mm SS SCREWS &amp; MUNGO</text>
          <text x="222" y="97" fill="#52525b" fontFamily="monospace" fontSize="7">@ 200mm CTS TOP &amp; BOTTOM</text>

          <polyline points="120,120 218,120" stroke="#9a4d2e" strokeWidth="0.8" />
          <text x="222" y="123" fill="#9a4d2e" fontFamily="monospace" fontSize="7.5">PROPRIETARY COVER</text>

          <polyline points="196,156 218,156" stroke="#18181b" strokeWidth="0.9" />
          <text x="222" y="155" fill="#18181b" fontFamily="monospace" fontSize="7.5" fontWeight="700">DOUBLE FOLD FRONT EDGE</text>
          <text x="222" y="165" fill="#52525b" fontFamily="monospace" fontSize="7">STIFFENED ARCHITECTURAL RETURN</text>
        </g>
      )}

      {item.id === 'base-cover' && (
        <g>
          {/* External Wall */}
          <rect x="74" y="46" width="24" height="162" fill={`url(#hatch-${item.id})`} stroke="#18181b" strokeWidth="1" />
          {/* Window sitting above sill */}
          <rect x="86" y="46" width="16" height="66" fill="#f4f4f5" stroke="#52525b" strokeWidth="0.9" />
          {/* Base Hood Sill Plate + 75mm Downturn Flange + 40mm Front Up-Fold */}
          <path d="M99 178 L99 116 L204 119 L204 94" stroke="#18181b" strokeWidth="2.6" strokeLinejoin="miter" />
          {/* Proprietary Cover */}
          <path d="M99 124 L122 124 L122 117" stroke="#9a4d2e" strokeWidth="2.1" />
          {/* Fixings */}
          <line x1="64" y1="138" x2="106" y2="138" stroke="#b8643c" strokeWidth="1.8" />
          <line x1="64" y1="160" x2="106" y2="160" stroke="#b8643c" strokeWidth="1.8" />
          {/* Dims */}
          <line x1="56" y1="116" x2="56" y2="178" stroke="#52525b" strokeWidth="0.7" />
          <text x="51" y="150" textAnchor="end" fill="#18181b" fontFamily="monospace" fontSize="7.5" fontWeight="700">75</text>
          <line x1="99" y1="80" x2="204" y2="80" stroke="#52525b" strokeWidth="0.7" />
          <text x="151" y="76" textAnchor="middle" fill="#18181b" fontFamily="monospace" fontSize="7.5" fontWeight="700">VARIES</text>
          <line x1="212" y1="94" x2="212" y2="119" stroke="#52525b" strokeWidth="0.7" />
          <text x="216" y="110" fill="#18181b" fontFamily="monospace" fontSize="7.5" fontWeight="700">40</text>
          {/* Leaders */}
          <polyline points="122,124 162,132 232,132" stroke="#9a4d2e" strokeWidth="0.8" />
          <text x="236" y="135" fill="#9a4d2e" fontFamily="monospace" fontSize="7.5" fontWeight="700">PROPRIETARY COVER</text>

          <polyline points="106,150 156,158 232,158" stroke="#b8643c" strokeWidth="0.8" />
          <text x="236" y="157" fill="#9a4d2e" fontFamily="monospace" fontSize="7.5" fontWeight="700">M8 × 90mm SS COACH SCREWS</text>
          <text x="236" y="167" fill="#52525b" fontFamily="monospace" fontSize="7">@ 200mm CTS THROUGH BATTEN</text>

          <polyline points="86,196 156,196 232,196" stroke="#18181b" strokeWidth="0.7" />
          <text x="236" y="199" fill="#18181b" fontFamily="monospace" fontSize="7.5" fontWeight="700">EXTERNAL WALL / TIMBER FRAME</text>
        </g>
      )}

      {item.id === 'base-clad' && (
        <g>
          {/* Timber Frame */}
          <rect x="74" y="46" width="24" height="162" fill={`url(#hatch-${item.id})`} stroke="#18181b" strokeWidth="1" />
          {/* Cladding running over lower return lip */}
          <rect x="102" y="122" width="8" height="86" fill="#e4e4e7" stroke="#18181b" strokeWidth="0.9" />
          {/* Window above */}
          <rect x="86" y="46" width="16" height="66" fill="#f4f4f5" stroke="#52525b" strokeWidth="0.9" />
          {/* Base Hood Sill Plate */}
          <path d="M99 178 L99 116 L204 119 L204 94" stroke="#18181b" strokeWidth="2.6" strokeLinejoin="miter" />
          {/* Fixings */}
          <line x1="64" y1="138" x2="106" y2="138" stroke="#b8643c" strokeWidth="1.8" />
          <line x1="64" y1="160" x2="106" y2="160" stroke="#b8643c" strokeWidth="1.8" />
          {/* Dims */}
          <line x1="56" y1="116" x2="56" y2="178" stroke="#52525b" strokeWidth="0.7" />
          <text x="51" y="150" textAnchor="end" fill="#18181b" fontFamily="monospace" fontSize="7.5" fontWeight="700">75</text>
          <line x1="99" y1="80" x2="204" y2="80" stroke="#52525b" strokeWidth="0.7" />
          <text x="151" y="76" textAnchor="middle" fill="#18181b" fontFamily="monospace" fontSize="7.5" fontWeight="700">VARIES</text>
          <line x1="212" y1="94" x2="212" y2="119" stroke="#52525b" strokeWidth="0.7" />
          <text x="216" y="110" fill="#18181b" fontFamily="monospace" fontSize="7.5" fontWeight="700">40</text>
          {/* Leaders */}
          <polyline points="106,144 156,142 232,142" stroke="#b8643c" strokeWidth="0.8" />
          <text x="236" y="141" fill="#9a4d2e" fontFamily="monospace" fontSize="7.5" fontWeight="700">M8 × 90mm SS COACH SCREWS</text>
          <text x="236" y="151" fill="#52525b" fontFamily="monospace" fontSize="7">@ 200mm CTS THROUGH BATTEN</text>

          <polyline points="110,174 156,174 232,174" stroke="#18181b" strokeWidth="0.7" />
          <text x="236" y="177" fill="#18181b" fontFamily="monospace" fontSize="7.5">CLADDING OVER 75mm RETURN LIP</text>

          <polyline points="86,198 156,198 232,198" stroke="#18181b" strokeWidth="0.7" />
          <text x="236" y="201" fill="#18181b" fontFamily="monospace" fontSize="7.5" fontWeight="700">TIMBER FRAME</text>
        </g>
      )}

      {item.id === 'sharp-edge' && (
        <g>
          {/* Timber Frame */}
          <rect x="74" y="46" width="24" height="162" fill={`url(#hatch-${item.id})`} stroke="#18181b" strokeWidth="1" />
          <rect x="102" y="46" width="8" height="72" fill="#e4e4e7" stroke="#18181b" strokeWidth="0.9" />
          <rect x="86" y="128" width="16" height="76" fill="#f4f4f5" stroke="#52525b" strokeWidth="0.9" />
          {/* Sharp Blade Front Edge — 6mm Structural Plate, NO 40mm Front Return Fold! */}
          <path d="M99 66 L99 124 L208 127" stroke="#18181b" strokeWidth="3.4" strokeLinecap="square" />
          {/* Fixings */}
          <line x1="64" y1="84" x2="106" y2="84" stroke="#b8643c" strokeWidth="1.8" />
          <line x1="64" y1="106" x2="106" y2="106" stroke="#b8643c" strokeWidth="1.8" />
          {/* Dims */}
          <line x1="56" y1="66" x2="56" y2="124" stroke="#52525b" strokeWidth="0.7" />
          <text x="51" y="98" textAnchor="end" fill="#18181b" fontFamily="monospace" fontSize="7.5" fontWeight="700">75</text>
          <line x1="99" y1="158" x2="208" y2="158" stroke="#52525b" strokeWidth="0.7" />
          <text x="153" y="154" textAnchor="middle" fill="#18181b" fontFamily="monospace" fontSize="7.5" fontWeight="700">MAX 450–500 (BLADE)</text>
          {/* Leaders */}
          <polyline points="86,52 130,44 220,44" stroke="#18181b" strokeWidth="0.7" />
          <text x="224" y="47" fill="#18181b" fontFamily="monospace" fontSize="7.5" fontWeight="700">TIMBER OR STEEL FRAME</text>

          <polyline points="110,64 148,66 220,66" stroke="#18181b" strokeWidth="0.7" />
          <text x="224" y="69" fill="#18181b" fontFamily="monospace" fontSize="7.5">CLADDING OVER 75mm UPTURN LIP</text>

          <polyline points="106,95 148,96 220,96" stroke="#b8643c" strokeWidth="0.8" />
          <text x="224" y="95" fill="#9a4d2e" fontFamily="monospace" fontSize="7.5" fontWeight="700">M8 × 90mm SS COACH SCREWS</text>
          <text x="224" y="105" fill="#52525b" fontFamily="monospace" fontSize="7">@ 200mm CTS (COUNTERSUNK)</text>

          <polyline points="208,127 220,136" stroke="#9a4d2e" strokeWidth="1" />
          <text x="224" y="136" fill="#9a4d2e" fontFamily="monospace" fontSize="7.5" fontWeight="700">SHARP BLADE FRONT EDGE</text>
          <text x="224" y="146" fill="#52525b" fontFamily="monospace" fontSize="7">NO FRONT FOLD · 5MM / 6MM ALU</text>
        </g>
      )}

      {item.id === 'panel-joints' && (
        <g>
          {/* TOP: Span Splice Joint (>2m) with 50x5 Flat Bar */}
          <text x="24" y="54" fill="#18181b" fontFamily="monospace" fontSize="8" fontWeight="700">
            A. PANEL SPLICE JOINT (HOODS &gt; 2,000MM LONG OR HIGH)
          </text>
          <rect x="44" y="72" width="110" height="5" fill="#d4d4d8" stroke="#18181b" strokeWidth="1.2" />
          <rect x="156" y="72" width="110" height="5" fill="#d4d4d8" stroke="#18181b" strokeWidth="1.2" />
          <rect x="122" y="77" width="66" height="5" fill="#b8643c" stroke="#18181b" strokeWidth="1" />
          <line x1="138" y1="68" x2="138" y2="86" stroke="#18181b" strokeWidth="1.4" />
          <line x1="172" y1="68" x2="172" y2="86" stroke="#18181b" strokeWidth="1.4" />
          <polyline points="188,80 236,92 276,92" stroke="#9a4d2e" strokeWidth="0.8" />
          <text x="280" y="91" fill="#9a4d2e" fontFamily="monospace" fontSize="7.5" fontWeight="700">50×5mm FLAT BAR</text>
          <text x="280" y="100" fill="#52525b" fontFamily="monospace" fontSize="7">TOP OR UNDERSIDE</text>

          <line x1="20" y1="116" x2="400" y2="116" stroke="#e4e4e7" strokeWidth="0.9" />

          {/* BOTTOM: Three Corner Assembly Options */}
          <text x="24" y="132" fill="#18181b" fontFamily="monospace" fontSize="8" fontWeight="700">
            B. CORNER ASSEMBLY OPTIONS
          </text>

          {/* Option 1: Folded Detail */}
          <g transform="translate(36, 146)">
            <path d="M0 54 L0 6 Q0 0 6 0 L68 0" stroke="#18181b" strokeWidth="2.8" />
            <path d="M5 54 L5 8 L22 8" stroke="#9a4d2e" strokeWidth="1.6" />
            <line x1="14" y1="-4" x2="14" y2="12" stroke="#b8643c" strokeWidth="1.4" />
            <text x="0" y="70" fill="#18181b" fontFamily="monospace" fontSize="7.5" fontWeight="700">CORNER JOINT</text>
            <text x="0" y="79" fill="#52525b" fontFamily="monospace" fontSize="7">FOLDED LAP DETAIL</text>
          </g>

          {/* Option 2: Bracket Detail */}
          <g transform="translate(164, 146)">
            <path d="M0 54 L0 4" stroke="#18181b" strokeWidth="2.8" />
            <path d="M4 0 L68 0" stroke="#18181b" strokeWidth="2.8" />
            <path d="M6 26 L6 6 L26 6" stroke="#9a4d2e" strokeWidth="2.2" />
            <text x="0" y="70" fill="#18181b" fontFamily="monospace" fontSize="7.5" fontWeight="700">CORNER JOINT</text>
            <text x="0" y="79" fill="#52525b" fontFamily="monospace" fontSize="7">INTERNAL BRACKET</text>
          </g>

          {/* Option 3: Butt / Welded Option */}
          <g transform="translate(292, 146)">
            <path d="M0 54 L0 0 L68 0" stroke="#18181b" strokeWidth="2.8" />
            <line x1="0" y1="0" x2="8" y2="8" stroke="#9a4d2e" strokeWidth="1.4" />
            <text x="0" y="70" fill="#18181b" fontFamily="monospace" fontSize="7.5" fontWeight="700">BUTT JOINT</text>
            <text x="0" y="79" fill="#52525b" fontFamily="monospace" fontSize="7">WELDED OPTION EXTRA</text>
          </g>
        </g>
      )}

      {/* Uniform Architectural Title Block Footer */}
      <line x1="10" y1="234" x2="410" y2="234" stroke="#18181b" strokeWidth="0.9" />
      <rect x="10" y="234" width="400" height="56" fill="#fafaf9" />
      <text x="18" y="250" fill="#18181b" fontFamily="sans-serif" fontSize="10.5" fontWeight="700">
        {item.title.toUpperCase()}
      </text>
      <text x="18" y="264" fill="#52525b" fontFamily="monospace" fontSize="7">
        400MM MAX (3MM ALU) · 600MM MAX (5MM ALU) · 800–1000MM CUSTOM W/ GUSSETS
      </text>
      <text x="18" y="275" fill="#52525b" fontFamily="monospace" fontSize="7">
        500MM MAX (5–6MM NO FRONT FOLD) · PERTH METAL INDUSTRIES · HOODEE.COM.AU
      </text>
      <line x1="330" y1="234" x2="330" y2="290" stroke="#d4d4d8" strokeWidth="0.8" />
      <text x="370" y="258" textAnchor="middle" fill="#18181b" fontFamily="monospace" fontSize="10" fontWeight="700">
        {item.code}
      </text>
      <text x="370" y="273" textAnchor="middle" fill="#9a4d2e" fontFamily="monospace" fontSize="7" fontWeight="700">
        DWG / SVG
      </text>
    </svg>
  )
}

export default function WallFixingDetailsLibrary() {
  const [activeId, setActiveId] = useState<string>(FIXING_DETAILS[0].id)
  const [zoomItem, setZoomItem] = useState<FixingDetailItem | null>(null)

  const current = FIXING_DETAILS.find((d) => d.id === activeId) || FIXING_DETAILS[0]

  function downloadSingleSvg(item: FixingDetailItem) {
    const el = document.getElementById(`cad-plate-svg-${item.id}`)
    const svg = el?.querySelector('svg')
    if (!svg) return
    const serializer = new XMLSerializer()
    const source = serializer.serializeToString(svg)
    const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `Hoodee_${item.code}_${item.id}.svg`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="bg-white border border-zinc-300 p-5 sm:p-7 shadow-sm space-y-6">
      {/* Header Row with Master DWG Download */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 pb-4">
        <div className="space-y-1">
          <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#9a4d2e] font-bold">
            Architects · Engineers · Builders · Downloadable Fixing Library
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-zinc-900">
            Substrate Wall Fixing, Front Edge &amp; Panel Joint Details (8 Uniform CAD Plates)
          </h3>
          <p className="text-xs text-zinc-600 max-w-2xl">
            Uniform architectural section details for timber frame, steel stud, brickwork, pre-window
            installations, base hoods, double-fold &amp; sharp blade edges, and &gt;2m panel joins.
          </p>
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

      {/* Uniform 4-Column Thumbnail Grid (All 8 Details Visible & Uniform!) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {FIXING_DETAILS.map((item) => {
          const isActive = item.id === activeId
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
              <div
                id={`cad-plate-svg-${item.id}`}
                className="aspect-[420/300] bg-white overflow-hidden relative group"
              >
                <UniformCadPlateSvg item={item} />
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    setZoomItem(item)
                  }}
                  className="opacity-0 group-hover:opacity-100 absolute top-2 right-2 p-1.5 bg-[#141619]/90 text-white hover:bg-[#9a4d2e] transition"
                  title="Inspect Full-Size Detail"
                >
                  <Expand className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="p-3 border-t border-zinc-200 bg-[#faf9f6] flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[10px] font-mono font-bold text-[#9a4d2e]">{item.code} · {item.category}</div>
                  <div className="text-xs font-bold text-zinc-900 truncate">{item.title}</div>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    downloadSingleSvg(item)
                  }}
                  title={`Download ${item.code} Vector SVG`}
                  className="shrink-0 p-1.5 border border-zinc-300 bg-white text-zinc-700 hover:bg-[#141619] hover:text-white transition"
                >
                  <Download className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {/* Selected Detail Specification Readout + Quick Actions */}
      <div className="bg-[#f7f6f2] border border-zinc-300 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-bold px-2 py-0.5 bg-[#141619] text-[#f2c3aa]">
              {current.code}
            </span>
            <span className="font-bold text-sm text-zinc-900">{current.title}</span>
            <span className="text-[11px] font-mono text-zinc-500">· {current.substrate}</span>
          </div>
          <p className="text-xs text-zinc-700 leading-relaxed">{current.fixingSpec}</p>
          <div className="text-[11px] font-mono text-zinc-600">{current.spanNote}</div>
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
          <button
            type="button"
            onClick={() => downloadSingleSvg(current)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#9a4d2e] text-white hover:bg-[#7d3c22] transition"
          >
            <Download className="w-3.5 h-3.5" />
            Save {current.code} (.SVG)
          </button>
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
                <span className="font-semibold">{zoomItem.title}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => downloadSingleSvg(zoomItem)}
                  className="inline-flex items-center gap-1 px-3 py-1 bg-white text-[#141619] font-semibold hover:bg-zinc-200"
                >
                  <Download className="w-3.5 h-3.5" /> Download SVG
                </button>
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
            <div className="p-4 bg-white">
              <UniformCadPlateSvg item={zoomItem} />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

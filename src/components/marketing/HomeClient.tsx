'use client'

import React, { createContext, useContext, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Award,
  Box,
  Check,
  Clock,
  Compass,
  Download,
  Edit3,
  Eye,
  EyeOff,
  FileText,
  Image as ImageIcon,
  Images,
  Layers,
  MapPin,
  Menu,
  MessageSquare,
  Pause,
  Play,
  Printer,
  RotateCcw,
  Save,
  ShieldCheck,
  Sparkles,
  Sun,
  Truck,
  Upload,
  Video,
  Wrench,
  X,
} from 'lucide-react'
import WallFixingDetailsLibrary from './WallFixingDetailsLibrary'

const MEDIA = {
  heroCortenBox: '/media/04_9737.jpg',
  cortenWideConcrete: '/media/01_33e3.jpg',
  radiusConcrete: '/media/05_fc83.jpg',
  logoMark: '/media/06_ef8b.jpg',
  perthMetalLogo: '/media/perth_metal_logo.png',
  davidPortrait: '/media/david_borg.jpg',
  installedSurfmistU: '/media/10_image6.png',
  installedCharcoalTaper: '/media/11_image7.png',
  installedBlackStraight: '/media/12_image8.png',
  chamferedCladding: '/media/13_chamfered.avif',
  // Updated CAD plates & connection details from David (client info removed)
  cadBoxSheetClean: '/media/cad_box_sheet_clean.png',
  cadTaperedLSheetClean: '/media/cad_tapered_l_sheet_clean.png',
  cadCornerJoint: '/media/cad_corner_joint_v2.png',
  cadBottomPanelConn: '/media/cad_bottom_panel_conn.png',
  cadPanelJointGusset: '/media/cad_panel_joint_gusset_v2.png',
  cadNoFrontFold6mm: '/media/cad_no_front_fold_6mm.png',
  // Real installation photos from David's Photo Vault
  boxDarkFacade: '/media/gallery/real_box_dark_facade.jpg',
  perforatedShades: '/media/gallery/real_perforated_shades.jpg',
  brickSunblades: '/media/gallery/real_brick_sunblades.jpg',
  precladdingLgsBox: '/media/gallery/real_precladding_lgs_box.jpg',
  coastalJHood: '/media/gallery/real_coastal_j_hood.jpg',
  commercialChamferWide: '/media/gallery/real_commercial_chamfer_wide.jpg',
  claddingBronzeU: '/media/gallery/real_cladding_bronze_u.jpg',
  vault02: '/media/gallery/real_vault_02.avif',
  vault03: '/media/gallery/real_vault_03.avif',
  vault04: '/media/gallery/real_vault_04.avif',
  vault05: '/media/gallery/real_vault_05.avif',
  vault06: '/media/gallery/real_vault_06.avif',
  // David's featured architectural photography (Brainstorm Dec 2026)
  davidHeroRight: '/media/david_site/01_hero_right.jpg',
  davidSection2: '/media/david_site/02_section_2.jpg',
  davidSection3: '/media/david_site/03_section_3.jpg',
  davidSection4: '/media/david_site/04_section_4.jpg',
  davidJHoodS5: '/media/david_site/05_j_hood_s5.jpg',
}

const BUILTIN_PICKER_MEDIA = [
  { label: 'Coastal Cabin Surfmist Box (Hero)', url: MEDIA.davidHeroRight },
  { label: 'Dark Timber Bush Corner Hood', url: MEDIA.davidSection2 },
  { label: 'Poolside Sage Box Hood', url: MEDIA.davidSection3 },
  { label: 'Rural Colorbond Monument U-Hood', url: MEDIA.davidSection4 },
  { label: 'Timber & Concrete Matte Black J-Hood', url: MEDIA.davidJHoodS5 },
  { label: 'Corten Concrete Hero', url: MEDIA.heroCortenBox },
  { label: 'Wide Commercial Chamfer', url: MEDIA.commercialChamferWide },
  { label: 'Rural Colorbond Bronze U-Hood', url: MEDIA.claddingBronzeU },
  { label: 'Dark Cladding Box Shrouds', url: MEDIA.boxDarkFacade },
  { label: 'Pre-Cladding LGS Box', url: MEDIA.precladdingLgsBox },
  { label: 'Coastal Upper J-Hood', url: MEDIA.coastalJHood },
  { label: 'Corten Wide Concrete', url: MEDIA.cortenWideConcrete },
  { label: 'Surfmist Coastal U-Hoods', url: MEDIA.installedSurfmistU },
  { label: 'Laser-Perforated Shades', url: MEDIA.perforatedShades },
  { label: 'Commercial Charcoal Taper', url: MEDIA.installedCharcoalTaper },
  { label: 'Cladded Chamfer Detail', url: MEDIA.chamferedCladding },
  { label: 'Brick Sunblades & Entry', url: MEDIA.brickSunblades },
  { label: 'Matte Black Straight Hood', url: MEDIA.installedBlackStraight },
  { label: 'Radiused Concrete Shroud', url: MEDIA.radiusConcrete },
  { label: 'CAD · Box Assembly (Clean)', url: MEDIA.cadBoxSheetClean },
  { label: 'CAD · Tapered L Assembly', url: MEDIA.cadTaperedLSheetClean },
  { label: 'CAD · Corner Joint v2', url: MEDIA.cadCornerJoint },
  { label: 'CAD · Bottom Panel Conn.', url: MEDIA.cadBottomPanelConn },
  { label: 'CAD · Panel Splice & Gusset', url: MEDIA.cadPanelJointGusset },
  { label: 'CAD · 6mm Blade Edge', url: MEDIA.cadNoFrontFold6mm },
  { label: 'David Borg Portrait', url: MEDIA.davidPortrait },
]

const DEFAULT_SECTION_ORDER = [
  'hero',
  'projects',
  'pillars',
  'estimator-video',
  'engineering',
  'production-time',
  'tools',
  'specifiers',
  'finishes',
  'service-areas',
  'founder',
  'cta',
]

const SECTION_LABELS: Record<string, string> = {
  hero: '01 · Hero Banner',
  projects: '02 · Real Installations Gallery',
  pillars: '03 · Why Hoodee (5 Pillars)',
  'estimator-video': '04 · 3D Estimator Video Walkthrough',
  engineering: '05 · Interlocking Connection Details',
  'production-time': '06 · Estimated Production Time',
  tools: '07 · 3D Quoting & Sun Tools',
  specifiers: '08 · CAD Drawings & Wall Fixings',
  finishes: '09 · Architectural Finishes',
  'service-areas': '10 · Perth WA & Australia-Wide Delivery',
  founder: '11 · Meet David Borg (Founder)',
  cta: '12 · Final Conversion Banner',
  'hero-spec-strip': 'Hero Bottom Spec Strip',
}

const DEMO_CHAPTERS = [
  {
    idx: 0,
    code: '01',
    title: '5 Profiles (U, B, L, J, R)',
    caption: 'Switch instantaneously between 3-Sided U, 4-Sided Bolt-Together Box, L-Hood, J-Top Blade, and Chamfered R-Hood.',
  },
  {
    idx: 1,
    code: '02',
    title: 'Colorbond & Corten Finishes',
    caption: 'Preview Monument, Weathered Corten, Surfmist, Woodland Grey, Night Sky, and Electro Bronze live in 3D.',
  },
  {
    idx: 2,
    code: '03',
    title: 'Wide Spans & Auto 5mm N3',
    caption: 'Separate window & hood sizing — depths >400mm automatically upgrade from 3mm (N2) to 5mm (N3) marine aluminium.',
  },
  {
    idx: 3,
    code: '04',
    title: '6mm Blade (No Front Fold)',
    caption: 'Toggle No Front Fold for a razor-clean 6mm architectural blade edge (clamped to 450mm max projection, +30%).',
  },
  {
    idx: 4,
    code: '05',
    title: 'Tapered Panel Ends',
    caption: 'Dial independent projection depths at each corner — like our North Fremantle 500mm → 350mm tapered L-Hood.',
  },
  {
    idx: 5,
    code: '06',
    title: 'Underside Joints & Live Quote',
    caption: 'Orbit underneath to inspect concealed >2m bolted joins & gussets while multi-window pricing updates live.',
  },
]

const WALL_FIXING_DETAILS = [
  {
    id: 'brick-face',
    code: 'FIX-01',
    substrate: 'Face-Fix Brickwork',
    flange: '70mm Toe-Out Flange',
    spec: 'Countersunk stainless fixings & Mungo plugs at 200mm centres along the 70mm perimeter flange.',
    stage: 'Post-Brickwork / Retrofit',
    formats: ['PDF', 'DWG'],
  },
  {
    id: 'timber-pre',
    code: 'FIX-02',
    substrate: 'Timber Frame (Pre-Cladding)',
    flange: '70mm Toe-Out Flange',
    spec: 'Pre-fixed directly to structural timber wall framing prior to fibre cement cladding installation.',
    stage: 'Lock-Up / Pre-Cladding',
    formats: ['PDF', 'DWG'],
  },
  {
    id: 'hebel-render',
    code: 'FIX-03',
    substrate: 'Hebel Rendered Wall',
    flange: '70mm Toe-Out Flange',
    spec: 'Face-fixed through rendered Hebel panels using approved Hebel anchors & continuous weather seal.',
    stage: 'Post-Render / Retrofit',
    formats: ['PDF', 'DWG'],
  },
  {
    id: 'lgs-steel',
    code: 'FIX-04',
    substrate: 'Light-Gauge Steel Stud',
    flange: '70mm Toe-Out Flange',
    spec: 'Pre-fixed to LGS steel framing (as shown in our real pre-cladding site photo) before external cladding goes on.',
    stage: 'Pre-Cladding / Modular',
    formats: ['PDF', 'DWG'],
  },
  {
    id: 'toein-brick',
    code: 'FIX-05',
    substrate: 'Brickwork · Concealed Toe-In',
    flange: '70mm Toe-In Flange',
    spec: 'Internal 70mm toe-in return fold face-fixed into brickwork for a crisp flush outer perimeter.',
    stage: 'Clean Shadowline Reveal',
    formats: ['PDF', 'DWG'],
  },
  {
    id: 'toein-render',
    code: 'FIX-06',
    substrate: 'Rendered Wall · Concealed Toe-In',
    flange: '70mm Toe-In Flange',
    spec: 'Internal 70mm toe-in flange face-fixed to rendered masonry with concealed perimeter fixings.',
    stage: 'Minimalist Facade Finish',
    formats: ['PDF', 'DWG'],
  },
]

const FINISHES = [
  {
    name: 'Monument Matt',
    range: 'Dulux Duralloy / Colorbond',
    code: 'CB-MON · Coastal Standard',
    hex: '#323437',
    warranty: '10-Year Film Integrity',
    notes: 'Most specified across contemporary Perth & South West architectural builds.',
  },
  {
    name: 'Weathered Corten',
    range: 'Architectural Specialty Patina',
    code: 'SPEC-COR · Natural / Sealed',
    hex: '#843f26',
    warranty: 'Natural Oxide Barrier',
    notes: 'Warm organic rust patina engineered to pair with raw concrete, timber, and face brick.',
  },
  {
    name: 'Surfmist Satin',
    range: 'Dulux Duralloy / Colorbond',
    code: 'CB-SRM · High Reflectance',
    hex: '#e2e4df',
    warranty: '10-Year Film Integrity',
    notes: 'Crisp coastal tone that reflects summer heat and blends seamlessly with white render.',
  },
  {
    name: 'Night Sky Matt',
    range: 'Dulux Duratec / Colorbond',
    code: 'CB-NSK · Architectural Black',
    hex: '#16181a',
    warranty: '15-Year Colour Retention',
    notes: 'High-contrast razor line against white masonry, timber battens, and glass.',
  },
  {
    name: 'Woodland Grey',
    range: 'Dulux Duralloy / Colorbond',
    code: 'CB-WDG · Bushland & Rural',
    hex: '#4e544d',
    warranty: '10-Year Film Integrity',
    notes: 'Earthy muted grey favoured by regional WA modular and Hills architects.',
  },
  {
    name: 'Electro Dark Bronze',
    range: 'Dulux Electro Architectural',
    code: 'DLX-EBZ · Premium Metallic',
    hex: '#4c3d30',
    warranty: '15-Year Coastal Grade',
    notes: 'Subtle anodised-look shimmer with ultra-durable fluoropolymer UV resistance.',
  },
]

const GALLERY_PHOTOS = [
  {
    id: 'gal-01',
    title: 'Wide Commercial Chamfered Elevation',
    location: 'Perth Metro · WA',
    profile: 'R-Hood · Wide-Span Monument (Bolted Join + Gussets)',
    image: MEDIA.commercialChamferWide,
    span: 'md:col-span-7',
  },
  {
    id: 'gal-02',
    title: 'Timber Bushland Residence',
    location: 'South West · WA',
    profile: 'Corner Box / L-Hood · Monument Matt on Dark Timber',
    image: MEDIA.davidSection2,
    span: 'md:col-span-5',
  },
  {
    id: 'gal-03',
    title: 'Poolside Timber & Concrete Box Hood',
    location: 'WA Bushland · Coastal',
    profile: 'B-Hood · 4-Sided Pale Eucalypt Box Shroud',
    image: MEDIA.davidSection3,
    span: 'md:col-span-4',
  },
  {
    id: 'gal-04',
    title: 'Rural Colorbond Pavilion Build',
    location: 'WA Regional / Country',
    profile: 'U-Hood · Monument Matt on Corrugated Cladding',
    image: MEDIA.davidSection4,
    span: 'md:col-span-4',
  },
  {
    id: 'gal-05',
    title: 'Timber & Concrete Architectural J-Hood',
    location: 'Perth Metro · WA',
    profile: 'J-Hood · Matte Black Top-Blade Eyebrow',
    image: MEDIA.davidJHoodS5,
    span: 'md:col-span-4',
  },
  {
    id: 'gal-06',
    title: 'Board-Formed Concrete Residence',
    location: 'Cottesloe · WA',
    profile: 'B-Hood · 4-Sided Corten Finish',
    image: MEDIA.cortenWideConcrete,
    span: 'md:col-span-6',
  },
  {
    id: 'gal-07',
    title: 'Coastal Residential U-Hoods',
    location: 'Perth Coast · WA',
    profile: 'U-Hood · Surfmist Satin with Drainage Perforations',
    image: MEDIA.installedSurfmistU,
    span: 'md:col-span-6',
  },
  {
    id: 'gal-08',
    title: 'Multi-Storey Laser-Perforated Shades',
    location: 'Perth Metro · WA',
    profile: 'Bespoke Architectural Perforated Sunhoods',
    image: MEDIA.perforatedShades,
    span: 'md:col-span-5',
  },
  {
    id: 'gal-09',
    title: 'Commercial Showroom Tapered Shrouds',
    location: 'Perth · WA',
    profile: 'Chamfered Tapered Shrouds · Charcoal',
    image: MEDIA.installedCharcoalTaper,
    span: 'md:col-span-4',
  },
  {
    id: 'gal-10',
    title: 'Cladded Studio Chamfered Detail',
    location: 'WA Regional',
    profile: '3mm Folded Chamfer · Corrugated Substrate',
    image: MEDIA.chamferedCladding,
    span: 'md:col-span-3',
  },
  {
    id: 'gal-11',
    title: 'Architectural Sunblades & Entry Hood',
    location: 'Perth Civic / Commercial · WA',
    profile: 'Custom Perth Metal Industries Fabrication',
    image: MEDIA.brickSunblades,
    span: 'md:col-span-4',
  },
  {
    id: 'gal-12',
    title: 'Matte Black Straight Sunhood',
    location: 'Perth Residential · WA',
    profile: 'J-Hood · Architectural Straight Eyebrow',
    image: MEDIA.installedBlackStraight,
    span: 'md:col-span-4',
  },
  {
    id: 'gal-13',
    title: 'Radiused Concrete Shroud Detail',
    location: 'Fremantle · WA',
    profile: 'Bespoke Rolled Architectural Hood',
    image: MEDIA.radiusConcrete,
    span: 'md:col-span-4',
  },
  {
    id: 'gal-14',
    title: 'Installed Elevation Detail 01',
    location: 'WA Project Vault',
    profile: 'Real Hoodee / PMI Metalwork',
    image: MEDIA.vault02,
    span: 'md:col-span-3',
  },
  {
    id: 'gal-15',
    title: 'Installed Elevation Detail 02',
    location: 'WA Project Vault',
    profile: 'Real Hoodee / PMI Metalwork',
    image: MEDIA.vault03,
    span: 'md:col-span-3',
  },
  {
    id: 'gal-16',
    title: 'Installed Elevation Detail 03',
    location: 'WA Project Vault',
    profile: 'Real Hoodee / PMI Metalwork',
    image: MEDIA.vault04,
    span: 'md:col-span-3',
  },
  {
    id: 'gal-17',
    title: 'Installed Elevation Detail 04',
    location: 'WA Project Vault',
    profile: 'Real Hoodee / PMI Metalwork',
    image: MEDIA.vault06,
    span: 'md:col-span-3',
  },
  {
    id: 'gal-18',
    title: 'Multi-Window Colorbond Rural Build',
    location: 'South West · WA',
    profile: 'U-Hood · Bronze Powder Coat · Laser-Cut HOODEE Mark',
    image: MEDIA.claddingBronzeU,
    span: 'md:col-span-3',
  },
  {
    id: 'gal-19',
    title: 'Architectural Dark Cladding Box Shrouds',
    location: 'Perth Commercial · WA',
    profile: 'B-Hood · 4-Sided Matte Black Box',
    image: MEDIA.boxDarkFacade,
    span: 'md:col-span-3',
  },
  {
    id: 'gal-20',
    title: 'Pre-Cladding Steel Stud Installation',
    location: 'WA Commercial / Modular Build',
    profile: 'B-Hood · Pre-Fixed Direct to LGS Framing (FIX-04)',
    image: MEDIA.precladdingLgsBox,
    span: 'md:col-span-3',
  },
  {
    id: 'gal-21',
    title: 'Coastal Upper-Storey J-Hood',
    location: 'City Beach · WA',
    profile: 'J-Hood · Satin Black 40mm Front Fold on Render',
    image: MEDIA.coastalJHood,
    span: 'md:col-span-3',
  },
]

function HoodeeBrandLogo({ className = 'h-10' }: { className?: string }) {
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

  if (!editMode && isEmpty) {
    return null
  }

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
  position = 'top-left',
}: {
  id: string
  label: string
  currentUrl: string
  position?: 'top-left' | 'center'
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
      className={`z-30 inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold bg-[#b8643c] text-white border border-white/40 shadow-xl hover:bg-[#9f512c] transition ${
        position === 'center'
          ? 'absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2'
          : 'absolute top-3 left-3'
      }`}
    >
      <ImageIcon className="w-3.5 h-3.5" />
      Swap / Upload Photo
    </button>
  )
}

export default function HomeClient() {
  const [activeFinish, setActiveFinish] = useState(FINISHES[0])
  const [showPamphlet, setShowPamphlet] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [lightboxImg, setLightboxImg] = useState<{ src: string; title: string; profile: string } | null>(null)

  // Live 3D Estimator Video Walkthrough state
  const demoIframeRef = useRef<HTMLIFrameElement | null>(null)
  const [demoChapter, setDemoChapter] = useState(0)
  const [demoPlaying, setDemoPlaying] = useState(true)
  const [customVideoUrl, setCustomVideoUrl] = useState('')
  const [showVideoUrlModal, setShowVideoUrlModal] = useState(false)
  const [videoUrlDraft, setVideoUrlDraft] = useState('')

  // Live Click-to-Edit Website Mode state (only shown when opened via /?edit=1 from /admin)
  const [showAdminRibbon, setShowAdminRibbon] = useState(false)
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

  // Activate Edit Website Mode ribbon only when launched from /admin via /?edit=1
  useEffect(() => {
    if (typeof window === 'undefined') return
    const params = new URLSearchParams(window.location.search)
    if (params.get('edit') === '1') {
      setShowAdminRibbon(true)
      setEditMode(true)
    }
  }, [])

  // Load saved live edits on mount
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
          setSectionOrder([...valid, ...missing])
        }
        if (Array.isArray(cfg.hiddenSections)) setHiddenSections(cfg.hiddenSections)
        if (typeof cfg.customVideoUrl === 'string') setCustomVideoUrl(cfg.customVideoUrl)
      })
      .catch(() => {})
  }, [])

  // Load attached project photos + built-in Hoodee media when opening image picker
  useEffect(() => {
    if (!pickingImageKey) return
    fetch('/api/projects', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        const projects = Array.isArray(data?.projects) ? data.projects : []
        const uploadedImgs: VaultImageOption[] = []
        for (const p of projects) {
          for (const a of Array.isArray(p?.attachments) ? p.attachments : []) {
            if (a?.url && (a.contentType?.startsWith('image/') || /\.(png|jpe?g|webp|avif)$/i.test(a.url))) {
              uploadedImgs.push({ label: `${p.referenceCode} · ${a.filename}`, url: a.url })
            }
          }
        }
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

  // Listen for live chapter sync from embedded 3D Estimator ?demo=1 iframe
  useEffect(() => {
    const onMsg = (ev: MessageEvent) => {
      const d = ev.data
      if (!d || typeof d !== 'object') return
      if (d.type === 'HOODEE_DEMO_STATE') {
        if (typeof d.step === 'number') setDemoChapter(d.step)
        if (typeof d.playing === 'boolean') setDemoPlaying(d.playing)
      }
    }
    window.addEventListener('message', onMsg)
    return () => window.removeEventListener('message', onMsg)
  }, [])

  function sendDemoCmd(payload: Record<string, unknown>) {
    try {
      demoIframeRef.current?.contentWindow?.postMessage(payload, '*')
    } catch {
      // ignore cross-origin if any
    }
  }

  function handleSelectDemoChapter(step: number) {
    setDemoChapter(step)
    sendDemoCmd({ type: 'HOODEE_DEMO_SET_STEP', step })
  }

  function handleToggleDemoPlay() {
    const next = !demoPlaying
    setDemoPlaying(next)
    sendDemoCmd({ type: 'HOODEE_DEMO_TOGGLE_PLAY', playing: next })
  }

  // Helper getters for live-editable content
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
      const nextBlock: CustomBlock = {
        id: `blk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        sectionId,
        position: 'bottom',
        type: 'photo',
        imageUrl: cleanUrl,
        caption: '',
      }
      saveCustomBlocks([...customBlocks, nextBlock])
      setPickingImageKey(null)
      return
    }
    if (pickingImageKey.startsWith('__swapBlockPhoto:')) {
      const blockId = pickingImageKey.slice('__swapBlockPhoto:'.length)
      saveCustomBlocks(
        customBlocks.map((b) => (b.id === blockId ? { ...b, imageUrl: cleanUrl } : b))
      )
      setPickingImageKey(null)
      return
    }
    setImages((prev) => ({ ...prev, [pickingImageKey]: cleanUrl }))
    setDirty(true)
    setPickingImageKey(null)
  }

  function commitCustomBlockModal() {
    if (!customBlockModal) return
    if (customBlockModal.mode === 'new') {
      const nextBlock: CustomBlock = {
        id: `blk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        sectionId: customBlockModal.sectionId,
        position: customBlockModal.position,
        type: 'text',
        heading: customBlockModal.heading.trim(),
        body: customBlockModal.body.trim(),
      }
      saveCustomBlocks([...customBlocks, nextBlock])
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

  function deleteCustomBlock(blockId: string) {
    saveCustomBlocks(customBlocks.filter((b) => b.id !== blockId))
  }

  function toggleCustomBlockPosition(blockId: string) {
    saveCustomBlocks(
      customBlocks.map((b) =>
        b.id === blockId ? { ...b, position: b.position === 'top' ? 'bottom' : 'top' } : b
      )
    )
  }

  async function handleDirectPhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file || !pickingImageKey) return
    setUploadingImage(true)
    try {
      const form = new FormData()
      form.append('file', file)
      form.append('category', 'Installed Photos')
      form.append('note', `Uploaded via Live Website Editor (${pickingImageLabel})`)
      form.append('uploadedBy', 'Client (Hoodee)')
      form.append('mode', 'screenshot')
      const res = await fetch('/api/projects/upload', { method: 'POST', body: form })
      const data = await res.json()
      if (res.status === 401) {
        alert('Please sign in at hoodee.com.au/admin first, then upload your photo again.')
      } else if (res.ok && (data?.url || data?.attachment?.url)) {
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

  async function saveEditsToServer() {
    setSaving(true)
    try {
      const textsToSave = editingTextKey
        ? { ...texts, [editingTextKey]: editingTextDraft }
        : texts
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
          customVideoUrl: customVideoUrl || undefined,
          updatedBy: 'David / Melia',
        }),
      })
      if (res.status === 401) {
        alert('Please sign in at hoodee.com.au/admin first, then click Save Live Changes again.')
        return
      }
      if (!res.ok) throw new Error('Save failed')
      setDirty(false)
      setSaveToast('Saved live! Everyone sees your updates now.')
      setTimeout(() => setSaveToast(null), 4500)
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
      const res = await fetch('/api/cms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reset: true }),
      })
      if (res.status === 401) {
        alert('Please sign in at hoodee.com.au/admin first, then try Reset again.')
        return
      }
      if (!res.ok) throw new Error('Reset failed')
      setTexts({})
      setImages({})
      setSectionOrder(DEFAULT_SECTION_ORDER)
      setHiddenSections([])
      setCustomVideoUrl('')
      setDirty(false)
      setSaveToast('All edits reset to default.')
      setTimeout(() => setSaveToast(null), 3500)
    } finally {
      setSaving(false)
    }
  }

  function renderCustomBlocksFor(sectionId: string, position: 'top' | 'bottom') {
    const list = customBlocks.filter(
      (b) => b.sectionId === sectionId && b.position === position
    )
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
                  <span>
                    Custom {blk.type === 'photo' ? 'Photo' : 'Text Box'} ({blk.position})
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {blk.type === 'photo' ? (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            openImagePicker(
                              `__swapBlockPhoto:${blk.id}`,
                              'Swap Custom Photo',
                              blk.imageUrl || ''
                            )
                          }
                          className="px-2 py-0.5 bg-[#b8643c] text-white hover:bg-[#9f512c] rounded"
                        >
                          Swap Photo
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setCustomBlockModal({
                              mode: 'edit',
                              blockId: blk.id,
                              sectionId: blk.sectionId,
                              position: blk.position,
                              type: 'photo',
                              heading: blk.heading || '',
                              body: blk.body || '',
                              caption: blk.caption || '',
                            })
                          }
                          className="px-2 py-0.5 border border-white/25 text-white hover:bg-white/10 rounded"
                        >
                          Edit Caption
                        </button>
                      </>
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
                        className="px-2 py-0.5 bg-[#b8643c] text-white hover:bg-[#9f512c] rounded"
                      >
                        Edit Text
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => toggleCustomBlockPosition(blk.id)}
                      className="px-2 py-0.5 border border-white/20 text-zinc-200 hover:bg-white/10 rounded"
                    >
                      Move to {blk.position === 'top' ? 'Bottom' : 'Top'}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteCustomBlock(blk.id)}
                      className="px-2 py-0.5 border border-red-400/50 bg-red-950/50 text-red-200 hover:bg-red-500/25 rounded"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              )}

              {blk.type === 'photo' && blk.imageUrl ? (
                <figure className="space-y-2.5">
                  <div className="overflow-hidden border border-white/10 bg-black">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={blk.imageUrl}
                      alt={blk.caption || 'Hoodee custom photo'}
                      className="w-full max-h-[540px] object-contain mx-auto"
                    />
                  </div>
                  {blk.caption && (
                    <figcaption className="text-xs text-zinc-300 text-center">
                      {blk.caption}
                    </figcaption>
                  )}
                </figure>
              ) : (
                <div className="space-y-2 max-w-3xl">
                  {blk.heading && (
                    <h3 className="text-xl sm:text-2xl font-semibold text-white">
                      {blk.heading}
                    </h3>
                  )}
                  {blk.body && (
                    <p className="text-sm text-zinc-300 leading-relaxed whitespace-pre-line">
                      {blk.body}
                    </p>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    )
  }

  // Section wrapper with Edit Mode reorder, hide, + Add Text Box & + Add Photo controls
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
                className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-[#b8643c] text-white font-semibold hover:bg-[#9f512c] transition rounded-xs"
                title="Add a new text box in this section"
              >
                + Text Box
              </button>
              <button
                type="button"
                onClick={() =>
                  openImagePicker(
                    `__addPhoto:${sectionId}`,
                    `Add Photo to ${SECTION_LABELS[sectionId] || sectionId}`,
                    ''
                  )
                }
                className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-sky-700 text-white font-semibold hover:bg-sky-600 transition rounded-xs"
                title="Add a new photo in this section"
              >
                <ImageIcon className="w-3 h-3" /> + Add Photo
              </button>
              <button
                type="button"
                disabled={visibleIdx <= 0}
                onClick={() => moveSection(sectionId, -1)}
                className="inline-flex items-center gap-1 px-2 py-0.5 border border-white/20 hover:bg-white/10 disabled:opacity-35 transition"
                title="Move section up"
              >
                <ArrowUp className="w-3 h-3" /> Up
              </button>
              <button
                type="button"
                disabled={visibleIdx >= sectionOrder.length - 1}
                onClick={() => moveSection(sectionId, 1)}
                className="inline-flex items-center gap-1 px-2 py-0.5 border border-white/20 hover:bg-white/10 disabled:opacity-35 transition"
                title="Move section down"
              >
                <ArrowDown className="w-3 h-3" /> Down
              </button>
              <button
                type="button"
                onClick={() => toggleHideSection(sectionId)}
                className="inline-flex items-center gap-1 px-2 py-0.5 border border-red-400/40 text-red-300 hover:bg-red-500/20 transition"
                title="Hide this section"
              >
                <EyeOff className="w-3 h-3" /> Hide Section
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

  // All 10 page sections keyed by ID so they can be freely reordered or hidden in Edit Mode
  const sectionsMap: Record<string, React.ReactNode> = {
    hero: (
      <section id="top" className="relative min-h-[82vh] flex items-end overflow-hidden border-b border-white/10">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={getImg('hero.bg', MEDIA.heroCortenBox)}
          alt="Hoodee locally made architectural aluminium sun hood on concrete facade"
          className="absolute inset-0 w-full h-full object-cover object-center scale-[1.01]"
        />
        <EditableImageOverlay
          id="hero.bg"
          label="Hero Background Photo"
          currentUrl={getImg('hero.bg', MEDIA.heroCortenBox)}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b0c0e] via-[#0b0c0e]/60 to-[#0b0c0e]/35 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0b0c0e]/90 via-[#0b0c0e]/45 to-transparent pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 pt-16 sm:pt-20 pb-14 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            {/* Bold Australian Made Lockup + David's 5 Core Value Highlights */}
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-4">
                <HoodeeBrandLogo className="h-14 sm:h-16" />
                {(editMode ||
                  getText('hero.originTitle', 'MADE IN BOORAGOON, WESTERN AUSTRALIA · PERTH METAL INDUSTRIES').trim() ||
                  getText('hero.originSub', "19A SHIELDS CRESCENT, BOORAGOON WA · 0493 717 553").trim()) && (
                  <div className="border-l-2 border-[#d68c67] pl-4 space-y-0.5">
                    <EditableText
                      id="hero.originTitle"
                      fallback="MADE IN BOORAGOON, WESTERN AUSTRALIA · PERTH METAL INDUSTRIES"
                      as="div"
                      className="text-sm sm:text-lg font-extrabold uppercase tracking-[0.18em] text-white leading-tight"
                    />
                    <EditableText
                      id="hero.originSub"
                      fallback="19A SHIELDS CRESCENT, BOORAGOON WA · 0493 717 553"
                      as="div"
                      className="text-xs sm:text-sm font-bold uppercase tracking-[0.22em] text-[#f2c3aa]"
                    />
                  </div>
                )}
              </div>

              {(editMode ||
                getText(
                  'hero.badge',
                  "Best Pricing in Australia · Locally Made · High-End Design · Premium Colour Range · Architects' Choice"
                ).trim()) && (
                <div className="inline-flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.16em] font-semibold text-[#f2c3aa] bg-[#b8643c]/25 border border-[#d68c67]/50 px-3.5 py-1.5">
                  <EditableText
                    id="hero.badge"
                    fallback="Best Pricing in Australia · Locally Made · High-End Design · Premium Colour Range · Architects' Choice"
                  />
                </div>
              )}
            </div>

            <h1 className="text-4xl sm:text-6xl font-light tracking-[-0.02em] leading-[1.06] text-white">
              <EditableText id="hero.h1Line1" fallback="Architectural lines." />
              {(editMode ||
                (getText('hero.h1Line1', 'Architectural lines.').trim() &&
                  getText('hero.h1Line2', 'Folded to the millimetre.').trim())) && <br />}
              <EditableText
                id="hero.h1Line2"
                fallback="Folded to the millimetre."
                className="font-semibold text-[#f3f3f1]"
              />
            </h1>

            <EditableText
              id="hero.body"
              multiline
              as="p"
              fallback="Ready-made, easy to install, locally made architectural aluminium sun hoods — precision-folded in 3mm, 5mm, or 6mm blade aluminium with a premium design and colour range at the best pricing in Australia. Engineered to bolt together cleanly on site and shipped flat-pack Australia-wide. Purchase online now."
              className="text-sm sm:text-base text-zinc-200 leading-relaxed max-w-xl font-light"
            />

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href="/prototype/index.html"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3.5 text-xs uppercase tracking-[0.16em] font-semibold bg-white text-[#0b0c0e] hover:bg-[#e8e5df] transition shadow-lg"
              >
                <Box className="w-4 h-4" />
                <EditableText id="hero.ctaPrimary" fallback="Configure & Purchase Online Now" />
              </a>
              <Link
                href="/sun-calculator"
                className="inline-flex items-center gap-2 px-6 py-3.5 text-xs uppercase tracking-[0.16em] font-medium border border-[#d68c67]/60 text-[#f2c3aa] hover:bg-[#d68c67]/15 transition"
              >
                <Sun className="w-4 h-4" />
                <EditableText id="hero.ctaSecondary" fallback="Sun & Depth Calculator" />
              </Link>
            </div>
          </div>

          {/* Right-hand Featured Architectural Photo (David's Coastal Box-Hood Showcase) */}
          <div className="lg:col-span-5">
            <div className="relative group overflow-hidden border border-white/20 bg-[#111317] shadow-2xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={getImg('hero.featureRight', MEDIA.davidHeroRight)}
                alt="Hoodee coastal architectural Surfmist Box-Hood on corrugated residence overlooking WA ocean"
                className="w-full aspect-[4/3] object-cover object-center"
              />
              <EditableImageOverlay
                id="hero.featureRight"
                label="Hero Right Feature Photo"
                currentUrl={getImg('hero.featureRight', MEDIA.davidHeroRight)}
              />
              <div className="bg-[#0b0c0e]/90 border-t border-white/10 px-4 py-2.5 flex items-center justify-between gap-2 text-[11px]">
                <EditableText
                  id="hero.featureCaption"
                  fallback="Surfmist Box-Hood · Coastal Corrugated Residence"
                  className="text-zinc-200 font-medium"
                />
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#e69a74] shrink-0">
                  WA Coastal
                </span>
              </div>
            </div>
          </div>
          </div>

          {/* Engineering Spec Strip (Editable & One-Click Hideable in Edit Mode!) */}
          {hiddenSections.includes('hero-spec-strip') ? (
            editMode && (
              <div className="pt-4 border-t border-dashed border-[#e69a74]/40 flex items-center justify-between text-[11px] text-[#f2c3aa]">
                <span>Hero Bottom Spec Strip is hidden on live site.</span>
                <button
                  type="button"
                  onClick={() => toggleHideSection('hero-spec-strip')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 bg-white/10 hover:bg-white/20 text-white border border-white/20 rounded"
                >
                  <Eye className="w-3 h-3" /> Restore Spec Strip
                </button>
              </div>
            )
          ) : (
            <div className="pt-8 border-t border-white/15 space-y-3">
              {editMode && (
                <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-[#f2c3aa]">
                  <span>Hero Bottom Spec Strip</span>
                  <button
                    type="button"
                    onClick={() => toggleHideSection('hero-spec-strip')}
                    className="inline-flex items-center gap-1 px-2.5 py-1 border border-red-400/50 text-red-200 bg-red-950/40 hover:bg-red-500/25 transition rounded"
                  >
                    <EyeOff className="w-3 h-3" /> Hide Spec Strip
                  </button>
                </div>
              )}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 text-[11px]">
                <div>
                  <EditableText
                    id="hero.spec1Label"
                    fallback="Aluminium Plate"
                    as="div"
                    className="text-zinc-500 uppercase tracking-[0.18em]"
                  />
                  <EditableText
                    id="hero.spec1"
                    fallback="3mm (N2) · 5mm (N3) · 6mm Blade"
                    as="div"
                    className="text-zinc-100 font-medium mt-1"
                  />
                </div>
                <div>
                  <EditableText
                    id="hero.spec2Label"
                    fallback="Engineering"
                    as="div"
                    className="text-zinc-500 uppercase tracking-[0.18em]"
                  />
                  <EditableText
                    id="hero.spec2"
                    fallback="1° Top Fall · Interlocking Kit"
                    as="div"
                    className="text-zinc-100 font-medium mt-1"
                  />
                </div>
                <div>
                  <EditableText
                    id="hero.spec3Label"
                    fallback="Front & Rear"
                    as="div"
                    className="text-zinc-500 uppercase tracking-[0.18em]"
                  />
                  <EditableText
                    id="hero.spec3"
                    fallback="40mm Fold or 6mm Blade · 75mm Flange"
                    as="div"
                    className="text-zinc-100 font-medium mt-1"
                  />
                </div>
                <div>
                  <EditableText
                    id="hero.spec4Label"
                    fallback="Lead Time"
                    as="div"
                    className="text-zinc-500 uppercase tracking-[0.18em]"
                  />
                  <EditableText
                    id="hero.spec4"
                    fallback="2–3d Drawings · 2w Fab · 1–2w Coat"
                    as="div"
                    className="text-zinc-100 font-medium mt-1"
                  />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <EditableText
                    id="hero.spec5Label"
                    fallback="Service & Postage"
                    as="div"
                    className="text-zinc-500 uppercase tracking-[0.18em]"
                  />
                  <EditableText
                    id="hero.spec5"
                    fallback="All Perth WA · Flat-Pack Australia-Wide"
                    as="div"
                    className="text-zinc-100 font-medium mt-1"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    ),

    pillars: (
      <section className="border-b border-white/10 bg-[#101215]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.24em] text-[#d68c67]">
              <Award className="w-3.5 h-3.5" />
              Why Homeowners, Architects &amp; Builders Choose Hoodee
            </div>
            <span className="text-[11px] font-mono text-zinc-400">
              DIRECT FROM THE MANUFACTURER · BOORAGOON WA
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            <div className="space-y-2 border-t border-white/10 pt-4">
              <div className="text-xs font-mono text-[#d68c67]">01 / BEST PRICING IN AUSTRALIA</div>
              <EditableText
                id="pillar1.title"
                fallback="Factory-Direct Value"
                as="h3"
                className="text-base font-semibold text-white"
              />
              <EditableText
                id="pillar1.body"
                multiline
                as="p"
                fallback="Buy direct from our Booragoon WA workshop with transparent online 3D quoting and the best pricing in Australia on architectural folded aluminium hoods."
                className="text-xs text-zinc-400 leading-relaxed"
              />
            </div>
            <div className="space-y-2 border-t border-white/10 pt-4">
              <div className="text-xs font-mono text-[#d68c67]">02 / LOCALLY MADE</div>
              <EditableText
                id="pillar2.title"
                fallback="Fabricated in Perth, WA"
                as="h3"
                className="text-base font-semibold text-white"
              />
              <EditableText
                id="pillar2.body"
                multiline
                as="p"
                fallback="Laser-cut, folded, and quality-checked in-house by Perth Metal Industries — zero overseas wait times and built specifically for harsh Australian conditions."
                className="text-xs text-zinc-400 leading-relaxed"
              />
            </div>
            <div className="space-y-2 border-t border-white/10 pt-4">
              <div className="text-xs font-mono text-[#d68c67]">03 / HIGH-END DESIGN</div>
              <EditableText
                id="pillar3.title"
                fallback="Crisp Architectural Lines"
                as="h3"
                className="text-base font-semibold text-white"
              />
              <EditableText
                id="pillar3.body"
                multiline
                as="p"
                fallback="Millimetre-accurate 3mm, 5mm & 6mm blade profiles, tapered panel ends, concealed internal gussets, and zero site cutting required."
                className="text-xs text-zinc-400 leading-relaxed"
              />
            </div>
            <div className="space-y-2 border-t border-white/10 pt-4">
              <div className="text-xs font-mono text-[#d68c67]">04 / PREMIUM COLOUR RANGE</div>
              <EditableText
                id="pillar4.title"
                fallback="Dulux, Colorbond & Corten"
                as="h3"
                className="text-base font-semibold text-white"
              />
              <EditableText
                id="pillar4.body"
                multiline
                as="p"
                fallback="Full architectural palette including Colorbond Monument, Surfmist, Woodland Grey, Dulux Electro Bronze, and genuine weathered Corten."
                className="text-xs text-zinc-400 leading-relaxed"
              />
            </div>
            <div className="space-y-2 border-t border-white/10 pt-4">
              <div className="text-xs font-mono text-[#d68c67]">05 / ARCHITECTS' CHOICE</div>
              <EditableText
                id="pillar5.title"
                fallback="Built to Specify"
                as="h3"
                className="text-base font-semibold text-white"
              />
              <EditableText
                id="pillar5.body"
                multiline
                as="p"
                fallback="Downloadable substrate fixing CAD details (.DWG & .SVG), 2–3 day custom shop drawings, and proven installations across WA residential & commercial builds."
                className="text-xs text-zinc-400 leading-relaxed"
              />
            </div>
          </div>
        </div>
      </section>
    ),

    'estimator-video': (
      <section id="estimator-demo" className="py-20 border-b border-white/10 bg-[#0b0c0e]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <div className="text-[11px] uppercase tracking-[0.25em] text-[#d68c67] flex items-center gap-2">
                <Video className="w-3.5 h-3.5" />
                <EditableText id="video.eyebrow" fallback="Live 3D Configurator Walkthrough" />
              </div>
              <h2 className="text-3xl sm:text-4xl font-light tracking-tight text-white">
                <EditableText id="video.h2Part1" fallback="See the 3D Estimator in action." />{' '}
                <EditableText
                  id="video.h2Part2"
                  fallback="Every profile, finish & taper live."
                  className="font-semibold text-zinc-300"
                />
              </h2>
              <EditableText
                id="video.desc"
                multiline
                as="p"
                fallback="Watch our live 3D quoting engine cycle through U, B, L, J & R profiles, Colorbond & Corten finishes, 6mm no-front-fold blade edges, tapered panel ends, underside joints, and instant multi-window pricing."
                className="text-xs sm:text-sm text-zinc-400 leading-relaxed"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {editMode && (
                <button
                  type="button"
                  onClick={() => {
                    setVideoUrlDraft(customVideoUrl)
                    setShowVideoUrlModal(true)
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold bg-[#b8643c] text-white border border-white/30 hover:bg-[#9f512c] transition"
                >
                  <Video className="w-3.5 h-3.5" />
                  {customVideoUrl ? 'Change Video URL' : 'Attach Custom MP4 / Video URL'}
                </button>
              )}
              <a
                href="/prototype/index.html"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2.5 px-7 py-4 text-xs sm:text-sm uppercase tracking-[0.15em] font-bold bg-[#b8643c] text-white hover:bg-[#9f512c] transition shadow-xl border border-[#f2c3aa]/40"
              >
                <Box className="w-4 h-4" />
                Launch Interactive 3D Estimator
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Video Showcase Player Frame */}
          <div className="border border-white/15 bg-[#12151c] shadow-2xl overflow-hidden">
            {/* Top Player Bar */}
            <div className="px-4 py-2.5 bg-[#171b24] border-b border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#b8643c]/25 text-[#f2c3aa] border border-[#d68c67]/40 font-mono text-[10px] font-semibold uppercase">
                  <span className={`w-1.5 h-1.5 rounded-full ${demoPlaying ? 'bg-emerald-400 animate-pulse' : 'bg-zinc-400'}`} />
                  {customVideoUrl ? 'Custom Video' : demoPlaying ? 'Live 3D Tour Playing' : 'Paused'}
                </span>
                <span className="font-semibold text-white">
                  {customVideoUrl
                    ? 'Hoodee 3D Estimator Walkthrough Video'
                    : `${DEMO_CHAPTERS[demoChapter]?.code} · ${DEMO_CHAPTERS[demoChapter]?.title}`}
                </span>
              </div>

              {!customVideoUrl && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleToggleDemoPlay}
                    className="inline-flex items-center gap-1.5 px-3 py-1 bg-white text-[#0b0c0e] font-semibold text-[11px] hover:bg-zinc-200 transition"
                  >
                    {demoPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    {demoPlaying ? 'Pause' : 'Play Tour'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectDemoChapter(0)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 border border-white/20 text-zinc-200 text-[11px] hover:bg-white/10 transition"
                    title="Restart from Chapter 1"
                  >
                    <RotateCcw className="w-3 h-3" /> Replay
                  </button>
                </div>
              )}
            </div>

            {/* Video / Live Interactive 3D Viewport — Full-Area Clickable Link Straight to 3D Estimator */}
            <div className="relative w-full aspect-[16/10] sm:aspect-[16/9] bg-[#0b0d12] overflow-hidden group">
              {customVideoUrl ? (
                /\.(mp4|webm|ogg)(\?|$)/i.test(customVideoUrl) || customVideoUrl.startsWith('/api/files/') ? (
                  <video
                    src={customVideoUrl}
                    autoPlay
                    muted
                    loop
                    playsInline
                    className="w-full h-full object-contain bg-black pointer-events-none"
                  />
                ) : (
                  <iframe
                    src={customVideoUrl}
                    title="Hoodee 3D Estimator Walkthrough Video"
                    className="w-full h-full border-0 pointer-events-none"
                    allow="autoplay; fullscreen; picture-in-picture"
                    allowFullScreen
                  />
                )
              ) : (
                <>
                  <iframe
                    ref={demoIframeRef}
                    src="/prototype/index.html?demo=1"
                    title="Hoodee Live 3D Estimator Feature Walkthrough"
                    className="w-full h-full border-0 pointer-events-none"
                    loading="lazy"
                  />
                  {/* Bottom Live Caption Pill */}
                  <div className="pointer-events-none absolute bottom-3 left-3 right-3 sm:right-auto sm:max-w-xl bg-[#0b0c0e]/92 backdrop-blur-md border border-[#d68c67]/45 px-4 py-2.5 shadow-2xl z-10">
                    <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#e69a74]">
                      Feature {DEMO_CHAPTERS[demoChapter]?.code} of 06 · {DEMO_CHAPTERS[demoChapter]?.title}
                    </div>
                    <div className="text-xs text-zinc-100 mt-0.5 leading-snug">
                      {DEMO_CHAPTERS[demoChapter]?.caption}
                    </div>
                  </div>
                </>
              )}

              {/* Full-Area Clickable Overlay Launching Full Interactive 3D Estimator in New Window */}
              <a
                href="/prototype/index.html"
                target="_blank"
                rel="noreferrer"
                title="Click anywhere to open the full interactive 3D Estimator in a new window"
                className="absolute inset-0 z-20 flex items-center justify-center bg-black/0 hover:bg-black/30 transition cursor-pointer"
              >
                <span className="inline-flex items-center gap-3 px-7 py-4 text-xs sm:text-base uppercase tracking-[0.15em] font-bold bg-[#0b0c0e]/90 group-hover:bg-[#b8643c] text-white border-2 border-[#f2c3aa]/80 shadow-2xl backdrop-blur-md transition transform group-hover:scale-105">
                  <Box className="w-5 h-5 text-[#f2c3aa] group-hover:text-white" />
                  Click Here to Open &amp; Interact in 3D Estimator
                  <ArrowUpRight className="w-5 h-5" />
                </span>
              </a>
            </div>

            {/* Interactive Feature Chapter Scrubber */}
            {!customVideoUrl && (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 border-t border-white/10 bg-[#101319] divide-y sm:divide-y-0 sm:divide-x divide-white/10">
                {DEMO_CHAPTERS.map((ch) => {
                  const active = ch.idx === demoChapter
                  return (
                    <button
                      key={ch.code}
                      type="button"
                      onClick={() => handleSelectDemoChapter(ch.idx)}
                      className={`p-3 text-left transition relative ${
                        active
                          ? 'bg-[#1b202c] text-white'
                          : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-200'
                      }`}
                    >
                      {active && <div className="absolute top-0 inset-x-0 h-0.5 bg-[#e69a74]" />}
                      <div className={`text-[10px] font-mono ${active ? 'text-[#e69a74]' : 'text-zinc-500'}`}>
                        CHAPTER {ch.code}
                      </div>
                      <div className="text-xs font-semibold mt-0.5 leading-snug">{ch.title}</div>
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </section>
    ),

    engineering: (
      <section id="engineering" className="py-20 border-b border-white/10 bg-[#101215]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <div className="text-[11px] uppercase tracking-[0.25em] text-[#d68c67] flex items-center gap-2">
                <Wrench className="w-3.5 h-3.5" />
                <EditableText id="eng.eyebrow" fallback="Engineered Interlocking Connection Details" />
              </div>
              <h2 className="text-3xl sm:text-4xl font-light text-white tracking-tight">
                <EditableText id="eng.h2Part1" fallback="Precision-cut in Perth." />{' '}
                <EditableText
                  id="eng.h2Part2"
                  fallback="Clear joints, zero guesswork."
                  className="font-semibold"
                />
              </h2>
              <EditableText
                id="eng.desc"
                multiline
                as="p"
                fallback="Inspect every interlocking connection before ordering — corner lap joints, bottom panel connections with drainage perforations, underside span joints (>2m), wall fixings, and our 6mm no-front-fold blade option."
                className="text-xs sm:text-sm text-zinc-400 leading-relaxed"
              />
            </div>
            <div className="text-[11px] font-mono text-zinc-400 border border-white/10 bg-[#15181d] px-4 py-2.5">
              1° TOP FALL · 40MM FOLD OR 6MM BLADE · 70MM TOE-OUT / TOE-IN
            </div>
          </div>

          {/* 4 Crisp SolidWorks / CAD Engineering Cards in Balanced 2×2 Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* DETAIL 1: Corner Joint Detail (David's NEW 3D CAD Render) */}
            <div className="border border-white/15 bg-[#14171c] flex flex-col">
              <div className="px-3.5 py-2 border-b border-white/10 bg-[#181c22] flex items-center justify-between text-[10px] font-mono">
                <span className="text-[#e69a74] font-semibold">DETAIL 01 · CORNER JOINT</span>
                <span className="text-zinc-500">CLICK TO ZOOM</span>
              </div>
              <div
                onClick={() =>
                  !editMode &&
                  setLightboxImg({
                    src: getImg('eng.corner', MEDIA.cadCornerJoint),
                    title: 'Corner Joint Detail (Bolt-Together)',
                    profile: 'Flush 316 SS corner lap joint with laser-cut HOODEE detail',
                  })
                }
                className="aspect-[16/10] bg-[#1d2026] border-b border-white/10 overflow-hidden relative flex items-center justify-center cursor-zoom-in group"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={getImg('eng.corner', MEDIA.cadCornerJoint)}
                  alt="Corner joint bolt-together detail with flush top plate and laser-cut HOODEE side return"
                  className="w-full h-full object-cover transition duration-500 group-hover:scale-105"
                />
                <EditableImageOverlay
                  id="eng.corner"
                  label="Corner Joint Detail Image"
                  currentUrl={getImg('eng.corner', MEDIA.cadCornerJoint)}
                />
              </div>
              <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                <div className="space-y-1.5">
                  <EditableText
                    id="eng.c1Title"
                    fallback="Corner Joint Detail (Bolt-Together)"
                    as="h3"
                    className="text-sm font-semibold text-white"
                  />
                  <EditableText
                    id="eng.c1Body"
                    multiline
                    as="p"
                    fallback="Side panel top return tab tucks underneath the top plate and bolts cleanly with flush M6 316 stainless steel fasteners — crisp watertight corners with laser-cut HOODEE detail."
                    className="text-xs text-zinc-400 leading-relaxed"
                  />
                </div>
                <div className="pt-2.5 border-t border-white/10 text-[10px] font-mono text-zinc-300">
                  40mm Front Fold · Zero-Gap 70mm Corner Toes
                </div>
              </div>
            </div>

            {/* DETAIL 2: Bottom Panel Connection Detail */}
            <div className="border border-white/15 bg-[#14171c] flex flex-col">
              <div className="px-3.5 py-2 border-b border-white/10 bg-[#181c22] flex items-center justify-between text-[10px] font-mono">
                <span className="text-[#e69a74] font-semibold">DETAIL 02 · BOTTOM PANEL CONNECTION</span>
                <span className="text-zinc-500">CLICK TO ZOOM</span>
              </div>
              <div
                onClick={() =>
                  !editMode &&
                  setLightboxImg({
                    src: getImg('eng.bottom', MEDIA.cadBottomPanelConn),
                    title: 'Bottom Panel Connection Detail (B-Hood Box)',
                    profile: 'Interlocking sill return fold, hex drainage perforations & flush side bolts',
                  })
                }
                className="aspect-[16/10] bg-white border-b border-zinc-200 overflow-hidden relative flex items-center justify-center p-2 cursor-zoom-in group"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={getImg('eng.bottom', MEDIA.cadBottomPanelConn)}
                  alt="Bottom panel interlocking connection detail with hex drainage perforations and side fixing bolts"
                  className="w-full h-full object-contain transition duration-500 group-hover:scale-105"
                />
                <EditableImageOverlay
                  id="eng.bottom"
                  label="Bottom Panel Connection Image"
                  currentUrl={getImg('eng.bottom', MEDIA.cadBottomPanelConn)}
                />
              </div>
              <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                <div className="space-y-1.5">
                  <EditableText
                    id="eng.c2Title"
                    fallback="Bottom Panel Connection Detail"
                    as="h3"
                    className="text-sm font-semibold text-white"
                  />
                  <EditableText
                    id="eng.c2Body"
                    multiline
                    as="p"
                    fallback="On 4-sided Box Hoods, the folded bottom sill panel nests directly inside the side returns with concealed M6 stainless fixings and laser-cut hex drainage perforations."
                    className="text-xs text-zinc-400 leading-relaxed"
                  />
                </div>
                <div className="pt-2.5 border-t border-white/10 text-[10px] font-mono text-zinc-300">
                  Full Box Rigidity · Integrated Side Drainage
                </div>
              </div>
            </div>

            {/* DETAIL 3: Panel Joint & Gusset Detail */}
            <div className="border border-white/15 bg-[#14171c] flex flex-col">
              <div className="px-3.5 py-2 border-b border-white/10 bg-[#181c22] flex items-center justify-between text-[10px] font-mono">
                <span className="text-[#e69a74] font-semibold">DETAIL 03 · PANEL JOINT &amp; GUSSET</span>
                <span className="text-zinc-500">CLICK TO ZOOM</span>
              </div>
              <div
                onClick={() =>
                  !editMode &&
                  setLightboxImg({
                    src: getImg('eng.panelJoint', MEDIA.cadPanelJointGusset),
                    title: 'Panel Joint & Gusset Detail (>2,000mm Spans)',
                    profile: 'Concealed underside bolted joining angle & gusset stiffening',
                  })
                }
                className="aspect-[16/10] bg-white border-b border-zinc-200 overflow-hidden relative flex items-center justify-center p-2 cursor-zoom-in group"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={getImg('eng.panelJoint', MEDIA.cadPanelJointGusset)}
                  alt="Underside CAD view of wide-span panel splice joint and bolted joining bracket"
                  className="w-full h-full object-contain transition duration-500 group-hover:scale-105"
                />
                <EditableImageOverlay
                  id="eng.panelJoint"
                  label="Panel Joint & Gusset Image"
                  currentUrl={getImg('eng.panelJoint', MEDIA.cadPanelJointGusset)}
                />
              </div>
              <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                <div className="space-y-1.5">
                  <EditableText
                    id="eng.c3Title"
                    fallback="Panel Joint & Gusset Detail"
                    as="h3"
                    className="text-sm font-semibold text-white"
                  />
                  <EditableText
                    id="eng.c3Body"
                    multiline
                    as="p"
                    fallback="Wide spans (>2,000mm) join cleanly underneath using concealed bolted back-to-back brackets (50mm shorter than depth) plus structural gussets at 1,200mm centres."
                    className="text-xs text-zinc-400 leading-relaxed"
                  />
                </div>
                <div className="pt-2.5 border-t border-white/10 text-[10px] font-mono text-zinc-300">
                  Concealed Underneath · Zero Street-View Bulk
                </div>
              </div>
            </div>

            {/* DETAIL 4: 6mm No-Front-Fold Architectural Blade */}
            <div className="border border-[#d68c67]/50 bg-[#171516] flex flex-col">
              <div className="px-3.5 py-2 border-b border-[#d68c67]/30 bg-[#231915] flex items-center justify-between text-[10px] font-mono">
                <span className="text-[#f2c3aa] font-semibold">DETAIL 04 · 6MM BLADE (NO FRONT FOLD)</span>
                <span className="text-[#e69a74]">CLICK TO ZOOM</span>
              </div>
              <div
                onClick={() =>
                  !editMode &&
                  setLightboxImg({
                    src: getImg('eng.blade6mm', MEDIA.cadNoFrontFold6mm),
                    title: 'No Front Fold (6mm Architectural Blade Option)',
                    profile: '6mm marine aluminium · Max 450mm projection · +30%',
                  })
                }
                className="aspect-[16/10] bg-white border-b border-zinc-200 overflow-hidden relative flex items-center justify-center p-2 cursor-zoom-in group"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={getImg('eng.blade6mm', MEDIA.cadNoFrontFold6mm)}
                  alt="6mm aluminium blade-edge window shroud CAD drawing with no front return fold"
                  className="w-full h-full object-contain transition duration-500 group-hover:scale-105"
                />
                <EditableImageOverlay
                  id="eng.blade6mm"
                  label="6mm Blade CAD Image"
                  currentUrl={getImg('eng.blade6mm', MEDIA.cadNoFrontFold6mm)}
                />
              </div>
              <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                <div className="space-y-1.5">
                  <EditableText
                    id="eng.c5Title"
                    fallback="No Front Fold (6mm Blade Option)"
                    as="h3"
                    className="text-sm font-semibold text-white"
                  />
                  <EditableText
                    id="eng.c5Body"
                    multiline
                    as="p"
                    fallback="Razor-clean architectural blade edge with zero front fold — exclusively fabricated in heavy-duty 6mm marine aluminium up to 450mm projection (+30%)."
                    className="text-xs text-zinc-400 leading-relaxed"
                  />
                </div>
                <div className="pt-2.5 border-t border-white/10 text-[10px] font-mono text-[#e69a74]">
                  6mm Marine Alu · Max 450mm Projection · +30%
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    ),

    'production-time': (
      <section id="production-time" className="py-20 border-b border-white/10 bg-[#0d0f13]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <div className="text-[11px] uppercase tracking-[0.25em] text-[#d68c67] flex items-center gap-2">
                <Clock className="w-3.5 h-3.5" />
                <EditableText id="prod.eyebrow" fallback="Estimated Production Time · Made in Booragoon, Western Australia" />
              </div>
              <h2 className="text-3xl sm:text-4xl font-light text-white tracking-tight">
                <EditableText id="prod.h2Part1" fallback="Fast, transparent turnaround." />{' '}
                <EditableText
                  id="prod.h2Part2"
                  fallback="From shop drawings to dispatch."
                  className="font-semibold"
                />
              </h2>
              <EditableText
                id="prod.desc"
                multiline
                as="p"
                fallback="Every Hoodee is drafted, laser-cut, folded, and powder-coated locally in Perth — giving builders, architects, and homeowners reliable lead times with zero overseas shipping delays."
                className="text-xs sm:text-sm text-zinc-400 leading-relaxed"
              />
            </div>
            <div className="border border-[#d68c67]/40 bg-[#b8643c]/15 px-4 py-3 text-right">
              <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#e69a74]">
                Typical Total Lead Time
              </div>
              <EditableText
                id="prod.totalBadge"
                fallback="3.5 – 4.5 Weeks Complete"
                as="div"
                className="text-base font-bold text-white font-mono mt-0.5"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Step 01: Shop Drawings */}
            <div className="border border-white/15 bg-[#14171d] p-6 sm:p-7 space-y-4 relative overflow-hidden">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono uppercase tracking-[0.18em] text-zinc-400">
                  STAGE 01
                </span>
                <EditableText
                  id="prod.s1Time"
                  fallback="2 – 3 Days"
                  as="span"
                  className="px-3 py-1 text-xs font-mono font-bold bg-[#b8643c] text-white"
                />
              </div>
              <EditableText
                id="prod.s1Title"
                fallback="Shop Drawings & Sign-Off"
                as="h3"
                className="text-xl font-semibold text-white"
              />
              <EditableText
                id="prod.s1Body"
                multiline
                as="p"
                fallback="Within 2–3 business days of order confirmation, we issue millimetre-accurate SolidWorks shop drawings for your approval — locking in exact window dimensions, substrate fixings, and fold angles."
                className="text-xs text-zinc-400 leading-relaxed"
              />
              <div className="pt-3 border-t border-white/10 text-[10px] font-mono text-[#e69a74]">
                DIRECT IN-HOUSE DRAFTING · ZERO GUESSWORK
              </div>
            </div>

            {/* Step 02: Fabrication */}
            <div className="border border-white/15 bg-[#14171d] p-6 sm:p-7 space-y-4 relative overflow-hidden">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono uppercase tracking-[0.18em] text-zinc-400">
                  STAGE 02
                </span>
                <EditableText
                  id="prod.s2Time"
                  fallback="2 Weeks"
                  as="span"
                  className="px-3 py-1 text-xs font-mono font-bold bg-white text-[#0b0c0e]"
                />
              </div>
              <EditableText
                id="prod.s2Title"
                fallback="In-House Fabrication (Booragoon WA)"
                as="h3"
                className="text-xl font-semibold text-white"
              />
              <EditableText
                id="prod.s2Body"
                multiline
                as="p"
                fallback="Once drawings are approved, your hoods are CNC laser-cut, precision-folded in 3mm, 5mm, or 6mm marine-grade aluminium, pre-drilled for stainless fasteners, and dry-checked at our Booragoon workshop."
                className="text-xs text-zinc-400 leading-relaxed"
              />
              <div className="pt-3 border-t border-white/10 text-[10px] font-mono text-zinc-300">
                PERTH METAL INDUSTRIES · LOCALLY FABRICATED
              </div>
            </div>

            {/* Step 03: Powder Coating */}
            <div className="border border-white/15 bg-[#14171d] p-6 sm:p-7 space-y-4 relative overflow-hidden">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono uppercase tracking-[0.18em] text-zinc-400">
                  STAGE 03
                </span>
                <EditableText
                  id="prod.s3Time"
                  fallback="1 – 2 Weeks"
                  as="span"
                  className="px-3 py-1 text-xs font-mono font-bold bg-white text-[#0b0c0e]"
                />
              </div>
              <EditableText
                id="prod.s3Title"
                fallback="Architectural Powder Coating"
                as="h3"
                className="text-xl font-semibold text-white"
              />
              <EditableText
                id="prod.s3Body"
                multiline
                as="p"
                fallback="Pre-treated and finished in your chosen Dulux, Colorbond, Electro Metallic, or coastal-grade colour — then packed flat with all 316 stainless hardware ready for Perth pickup or Australia-wide freight."
                className="text-xs text-zinc-400 leading-relaxed"
              />
              <div className="pt-3 border-t border-white/10 text-[10px] font-mono text-zinc-300">
                COASTAL UV FINISH · FLAT-PACK PROTECTED
              </div>
            </div>
          </div>
        </div>
      </section>
    ),

    tools: (
      <section id="tools" className="py-20 border-b border-white/10 bg-[#0b0c0e]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="space-y-2 max-w-2xl">
            <div className="text-[11px] uppercase tracking-[0.25em] text-[#d68c67] flex items-center gap-2">
              <Compass className="w-3.5 h-3.5" />
              <EditableText id="tools.eyebrow" fallback="Online Design & Purchasing Tools" />
            </div>
            <h2 className="text-3xl sm:text-4xl font-light text-white tracking-tight">
              <EditableText id="tools.h2Part1" fallback="Size the shade." />{' '}
              <EditableText
                id="tools.h2Part2"
                fallback="Purchase online in minutes."
                className="font-semibold"
              />
            </h2>
            <EditableText
              id="tools.desc"
              multiline
              as="p"
              fallback="Use our Australian solar geometry tool to dial in the ideal projection depth for ground or upper-storey windows, then configure and price your whole elevation in 3D."
              className="text-xs sm:text-sm text-zinc-400 leading-relaxed"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Tool 1: Multi-Window 3D Configurator */}
            <div className="border border-white/15 bg-gradient-to-br from-[#161920] to-[#101216] p-7 sm:p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-[0.18em] text-[#e69a74]">
                    <Box className="w-4 h-4" />
                    Tool 01 · Online 3D Quoting
                  </span>
                  <span className="px-2.5 py-0.5 text-[10px] font-mono uppercase bg-white/10 text-zinc-200">
                    Multi-Window v3.8
                  </span>
                </div>
                <EditableText
                  id="tools.t1Title"
                  fallback="Multi-Window 3D Configurator & Instant Purchase"
                  as="h3"
                  className="text-2xl font-semibold text-white"
                />
                <EditableText
                  id="tools.t1Body"
                  multiline
                  as="p"
                  fallback="Pick your shared hood style, colour, rear flange (Toe-Out / Toe-In), front edge (40mm Fold or 6mm Blade), and optional tapered panel ends, then add every window on your house to generate an instant live price."
                  className="text-xs sm:text-sm text-zinc-400 leading-relaxed"
                />
                <ul className="space-y-2 text-xs text-zinc-300 pt-1">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#d68c67]" />
                    Separate Window Size vs. independent Hood Side Drop, Projection &amp; Tapered Ends
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#d68c67]" />
                    Auto-switches 3mm (≤400mm), 5mm (&gt;400mm), or 6mm Blade (No Front Fold)
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#d68c67]" />
                    Live Colorbond &amp; Corten swatches right inside the 3D viewer
                  </li>
                </ul>
              </div>
              <div className="pt-2">
                <a
                  href="/prototype/index.html"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3.5 text-xs uppercase tracking-[0.16em] font-semibold bg-white text-[#0b0c0e] hover:bg-zinc-200 transition"
                >
                  Launch 3D Quoting &amp; Purchase Online
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Tool 2: Australian Sun & Eave Depth Calculator */}
            <div className="border border-white/15 bg-gradient-to-br from-[#1b1614] to-[#101216] p-7 sm:p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-[0.18em] text-[#e69a74]">
                    <Sun className="w-4 h-4" />
                    Tool 02 · Solar Engineering
                  </span>
                  <span className="px-2.5 py-0.5 text-[10px] font-mono uppercase bg-[#b8643c]/25 text-[#f2c3aa]">
                    Ground · 2nd · 3rd Storey
                  </span>
                </div>
                <EditableText
                  id="tools.t2Title"
                  fallback="Australian Sun & Hood Depth Calculator"
                  as="h3"
                  className="text-2xl font-semibold text-white"
                />
                <EditableText
                  id="tools.t2Body"
                  multiline
                  as="p"
                  fallback="Built specifically for Southern Hemisphere solar angles across Perth, South West WA, Sydney, Melbourne, Brisbane & Adelaide — with synced optimal shading diagrams for ground and multi-storey windows."
                  className="text-xs sm:text-sm text-zinc-400 leading-relaxed"
                />
                <ul className="space-y-2 text-xs text-zinc-300 pt-1">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#d68c67]" />
                    Live cross-section showing Summer shade vs. Winter passive sun %
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#d68c67]" />
                    Ground, 2nd &amp; 3rd storey sill heights + upper-storey wind notes
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#d68c67]" />
                    Compare custom test depths against the dashed Optimal recommendation
                  </li>
                </ul>
              </div>
              <div className="pt-2">
                <Link
                  href="/sun-calculator"
                  className="inline-flex items-center gap-2 px-6 py-3.5 text-xs uppercase tracking-[0.16em] font-semibold bg-[#b8643c] text-white hover:bg-[#a35530] transition"
                >
                  Launch Sun &amp; Depth Calculator
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    ),

    specifiers: (
      <section id="specifiers" className="py-20 bg-[#f4f3ef] text-[#141619] border-b border-zinc-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <div className="text-[11px] uppercase tracking-[0.25em] text-[#9a4d2e] font-semibold">
                <EditableText id="spec.eyebrow" fallback="Technical CAD Drawings · Architects & Builders" />
              </div>
              <h2 className="text-3xl sm:text-4xl font-light tracking-tight text-[#141619]">
                <EditableText id="spec.h2Part1" fallback="Clean architectural CAD plates." />{' '}
                <EditableText
                  id="spec.h2Part2"
                  fallback="Built to specify."
                  className="font-semibold"
                />
              </h2>
              <EditableText
                id="spec.desc"
                multiline
                as="p"
                fallback="Review our standard assembly CAD elevation sheets and substrate-specific wall fixing details. Project-specific shop drawings and custom sign-off packs are issued directly upon quote approval."
                className="text-sm text-zinc-600 leading-relaxed"
              />
            </div>
            <button
              type="button"
              onClick={() => setShowPamphlet(true)}
              className="inline-flex items-center gap-2 px-5 py-3 text-xs uppercase tracking-[0.15em] font-semibold bg-[#141619] text-white hover:bg-zinc-800 transition"
            >
              <Printer className="w-4 h-4" />
              Open Printable PDF Pamphlet
            </button>
          </div>

          {/* TWO CLEAN REDACTED CAD DRAWING PLATES (Client info deleted; Proprietary production downloads removed!) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* CAD PLATE 1: Box Window Hood Standard Assembly (Redacted Cameron Best Box 1) */}
            <div className="bg-white border border-zinc-300 p-4 sm:p-5 shadow-sm space-y-3 flex flex-col justify-between">
              <div className="flex items-center justify-between text-[11px] font-mono text-zinc-500 border-b border-zinc-200 pb-2.5">
                <EditableText
                  id="spec.cad1Header"
                  fallback="CAD PLATE 01 · FULL BOX WINDOW HOOD ASSEMBLY"
                />
                <span>SCALE NTS · ALL DIMS MM</span>
              </div>
              <div
                onClick={() =>
                  !editMode &&
                  setLightboxImg({
                    src: getImg('spec.cadBox', MEDIA.cadBoxSheetClean),
                    title: 'Hoodee Box Window Hood — Standard Assembly CAD',
                    profile: 'Front, Top, Section A-A, Section B-B & Isometric Views (Client info removed)',
                  })
                }
                className="overflow-hidden bg-white relative cursor-zoom-in group"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={getImg('spec.cadBox', MEDIA.cadBoxSheetClean)}
                  alt="Hoodee full box window hood CAD assembly sheet with front, top, section and isometric views"
                  className="w-full h-auto object-contain transition duration-300 group-hover:scale-[1.02]"
                />
                <EditableImageOverlay
                  id="spec.cadBox"
                  label="CAD Plate 01 (Box Assembly)"
                  currentUrl={getImg('spec.cadBox', MEDIA.cadBoxSheetClean)}
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-zinc-200 text-[11px] font-mono text-zinc-600">
                <span>1° Fall · 40mm Front Fold · Bolt-Together Box Corners</span>
                <span className="text-[#9a4d2e] font-semibold">Click to Inspect Full-Size</span>
              </div>
            </div>

            {/* CAD PLATE 2: Tapered L-Hood Main Assembly & Splice Bracket (David's NEW CAD sheet, client info removed) */}
            <div className="bg-white border border-zinc-300 p-4 sm:p-5 shadow-sm space-y-3 flex flex-col justify-between">
              <div className="flex items-center justify-between text-[11px] font-mono text-zinc-500 border-b border-zinc-200 pb-2.5">
                <EditableText
                  id="spec.cad2Header"
                  fallback="CAD PLATE 02 · TAPERED L-HOOD &amp; SPAN JOINT ASSEMBLY"
                />
                <span>SCALE NTS · ALL DIMS MM</span>
              </div>
              <div
                onClick={() =>
                  !editMode &&
                  setLightboxImg({
                    src: getImg('spec.cadTaperL', MEDIA.cadTaperedLSheetClean),
                    title: 'Tapered L-Hood Main Assembly & Span Join CAD',
                    profile: '500mm → 350mm Tapered Top & Side Panels · 5mm Alu · M6 SS Bolted Join',
                  })
                }
                className="overflow-hidden bg-white relative cursor-zoom-in group"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={getImg('spec.cadTaperL', MEDIA.cadTaperedLSheetClean)}
                  alt="Hoodee tapered L-shaped window hood CAD main assembly with 500mm to 350mm taper and joint bracket"
                  className="w-full h-auto object-contain transition duration-300 group-hover:scale-[1.02]"
                />
                <EditableImageOverlay
                  id="spec.cadTaperL"
                  label="CAD Plate 02 (Tapered L Assembly)"
                  currentUrl={getImg('spec.cadTaperL', MEDIA.cadTaperedLSheetClean)}
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-zinc-200 text-[11px] font-mono text-zinc-600">
                <span>500→350mm Taper · 5mm Alu · Concealed Joint Bracket</span>
                <span className="text-[#9a4d2e] font-semibold">Click to Inspect Full-Size</span>
              </div>
            </div>
          </div>

          {/* UNIFORM ARCHITECTURAL WALL FIXING DETAILS LIBRARY (David's 8 Original CAD Drawings + Full Edit Mode!) */}
          <WallFixingDetailsLibrary
            editMode={editMode}
            getText={getText}
            onSetText={(key, val) => {
              setTexts((prev) => ({ ...prev, [key]: val }))
              setDirty(true)
            }}
            getImg={getImg}
            onPickImage={openImagePicker}
          />

          {/* BOTTOM ROW: Specifier Pamphlet + WA Modular & Project Builders */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
            <div className="bg-white border border-zinc-300 p-5 sm:p-6 shadow-sm space-y-3 flex flex-col justify-between">
              <div className="space-y-2.5">
                <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#9a4d2e] font-bold">
                  Architect &amp; Specifier Pack
                </div>
                <EditableText
                  id="spec.packTitle"
                  fallback="Architectural Specifier Pamphlet & Custom Shop Sign-Off"
                  as="h3"
                  className="text-base font-bold text-zinc-900"
                />
                <EditableText
                  id="spec.packBody"
                  multiline
                  as="p"
                  fallback="Download our one-page Architectural Specifier Pamphlet for DA submissions and client selections. Full project-specific SolidWorks approval drawings are issued within 2–3 days once your schedule is submitted."
                  className="text-xs text-zinc-600 leading-relaxed"
                />
              </div>
              <div className="pt-2 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowPamphlet(true)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] bg-[#141619] text-white hover:bg-zinc-800 transition"
                >
                  <Download className="w-3.5 h-3.5" />
                  Preview Specifier PDF
                </button>
                <a
                  href="/prototype/index.html"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] border border-zinc-900 text-zinc-900 hover:bg-zinc-100 transition"
                >
                  Submit Window Schedule
                </a>
              </div>
            </div>

            <div id="builders" className="bg-[#141619] text-white p-5 sm:p-6 space-y-3 flex flex-col justify-between">
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#d68c67]">
                  <ShieldCheck className="w-4 h-4" />
                  WA Project &amp; Modular Builders
                </div>
                <EditableText
                  id="spec.buildersTitle"
                  fallback="Standardised Schedules & Pre-Start Supply"
                  as="h3"
                  className="text-base font-semibold"
                />
                <EditableText
                  id="spec.buildersBody"
                  multiline
                  as="p"
                  fallback="Custom-matched to WA standard window schedules (Jason, Dowell, Bradnams) and LGS/timber frames. Flat-pack kits load inside modular homes during transport — zero wide-load overhang, reliable Booragoon WA turnaround."
                  className="text-xs text-zinc-300 leading-relaxed"
                />
              </div>
              <a
                href="/prototype/index.html"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-[#e69a74] hover:text-white font-semibold pt-2"
              >
                Open Multi-Window Schedule Estimator <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </section>
    ),

    projects: (
      <section id="projects" className="py-20 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-2">
              <div className="text-[11px] uppercase tracking-[0.25em] text-[#d68c67] flex items-center gap-2">
                <Images className="w-3.5 h-3.5" />
                Real Installations &amp; Project Vault
              </div>
              <h2 className="text-3xl sm:text-4xl font-light text-white">
                <EditableText id="proj.h2Part1" fallback="Built for Australian light." />{' '}
                <EditableText
                  id="proj.h2Part2"
                  fallback="Proven across WA."
                  className="text-zinc-400"
                />
              </h2>
            </div>
            <EditableText
              id="proj.desc"
              multiline
              as="p"
              fallback="Click any installation below to inspect full-size — spanning coastal residences, commercial warehouses, rural Colorbond sheds, and pre-cladding steel frames."
              className="text-xs text-zinc-400 max-w-sm"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            {GALLERY_PHOTOS.map((proj) => {
              const imgUrl = getImg(`gallery.${proj.id}`, proj.image)
              return (
                <div
                  key={proj.id}
                  onClick={() =>
                    !editMode &&
                    setLightboxImg({
                      src: imgUrl,
                      title: getText(`gallery.${proj.id}.title`, proj.title),
                      profile: getText(`gallery.${proj.id}.profile`, proj.profile),
                    })
                  }
                  className={`${proj.span} text-left group relative overflow-hidden bg-[#14161a] border border-white/10 min-h-[250px] sm:min-h-[290px] flex items-end ${
                    editMode ? '' : 'cursor-zoom-in'
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imgUrl}
                    alt={proj.title}
                    loading="lazy"
                    className="absolute inset-0 w-full h-full object-cover transition duration-700 group-hover:scale-105"
                  />
                  <EditableImageOverlay
                    id={`gallery.${proj.id}`}
                    label={`Gallery · ${proj.title}`}
                    currentUrl={imgUrl}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0b0c0e]/90 via-[#0b0c0e]/20 to-transparent pointer-events-none" />
                  <div className="relative z-10 p-4 w-full space-y-0.5">
                    <EditableText
                      id={`gallery.${proj.id}.loc`}
                      fallback={proj.location}
                      as="div"
                      className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#e69a74]"
                    />
                    <EditableText
                      id={`gallery.${proj.id}.title`}
                      fallback={proj.title}
                      as="div"
                      className="text-sm font-semibold text-white"
                    />
                    <EditableText
                      id={`gallery.${proj.id}.profile`}
                      fallback={proj.profile}
                      as="div"
                      className="text-[11px] text-zinc-300/80"
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>
    ),

    finishes: (
      <section id="finishes" className="py-20 border-b border-white/10 bg-[#101215]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="space-y-2 max-w-xl">
            <div className="text-[11px] uppercase tracking-[0.25em] text-[#d68c67]">
              Surface &amp; Patina
            </div>
            <EditableText
              id="fin.h2"
              fallback="Architectural finishes engineered for WA coastal UV."
              as="h2"
              className="text-3xl sm:text-4xl font-light text-white"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 grid grid-cols-2 sm:grid-cols-3 gap-3">
              {FINISHES.map((fin) => {
                const active = activeFinish.name === fin.name
                return (
                  <button
                    key={fin.name}
                    type="button"
                    onClick={() => setActiveFinish(fin)}
                    className={`text-left p-3.5 border transition space-y-3 ${
                      active
                        ? 'border-white bg-white/10'
                        : 'border-white/10 bg-[#15181d] hover:border-white/30'
                    }`}
                  >
                    <div
                      className="w-full h-14 border border-white/15"
                      style={{ backgroundColor: fin.hex }}
                    />
                    <div>
                      <div className="text-xs font-semibold text-white">{fin.name}</div>
                      <div className="text-[10px] text-zinc-400 mt-0.5 truncate">{fin.range}</div>
                    </div>
                  </button>
                )
              })}
            </div>

            <div className="lg:col-span-6 border border-white/15 bg-[#15181d] p-6 sm:p-8 space-y-5">
              <div className="flex items-center gap-4">
                <div
                  className="w-16 h-16 border border-white/25 shrink-0"
                  style={{ backgroundColor: activeFinish.hex }}
                />
                <div>
                  <div className="text-[11px] font-mono text-[#d68c67]">{activeFinish.code}</div>
                  <div className="text-2xl font-semibold text-white">{activeFinish.name}</div>
                  <div className="text-xs text-zinc-400">{activeFinish.range}</div>
                </div>
              </div>
              <p className="text-sm text-zinc-300 leading-relaxed">{activeFinish.notes}</p>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/10 text-xs">
                <span className="text-zinc-400">
                  Warranty: <strong className="text-white">{activeFinish.warranty}</strong>
                </span>
                <a
                  href="/prototype/index.html"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#e69a74] hover:text-white font-semibold uppercase tracking-[0.14em]"
                >
                  Preview in 3D <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    ),

    'service-areas': (
      <section id="service-areas" className="py-20 border-b border-white/10 bg-[#0b0c0e]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <div className="text-[11px] uppercase tracking-[0.25em] text-[#d68c67] flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5" />
                <EditableText id="areas.eyebrow" fallback="Service Areas · Perth WA & Australia-Wide Freight" />
              </div>
              <h2 className="text-3xl sm:text-4xl font-light text-white tracking-tight">
                <EditableText id="areas.h2Part1" fallback="Locally made in Perth." />{' '}
                <EditableText
                  id="areas.h2Part2"
                  fallback="Shipped flat-pack Australia-wide."
                  className="font-semibold"
                />
              </h2>
              <EditableText
                id="areas.desc"
                multiline
                as="p"
                fallback="Direct local service, pickup, and delivery across every Perth metro suburb and regional Western Australia — plus insured flat-pack postage and pallet freight to every major city and state across Australia."
                className="text-xs sm:text-sm text-zinc-400 leading-relaxed"
              />
            </div>
            <div className="inline-flex items-center gap-2 border border-white/15 bg-[#14171d] px-4 py-2.5 text-xs font-mono text-zinc-200">
              <Truck className="w-4 h-4 text-[#e69a74]" />
              HEADQUARTERS OFFICE · 19A Shields Crescent, Booragoon WA
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* LEFT: All of Perth & Western Australia */}
            <div className="lg:col-span-6 border border-[#d68c67]/40 bg-[#14171d] p-6 sm:p-7 space-y-5">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#e69a74] font-semibold">
                    Local Workshop &amp; Direct Delivery
                  </div>
                  <EditableText
                    id="areas.waTitle"
                    fallback="All of Perth & Western Australia"
                    as="h3"
                    className="text-lg font-semibold text-white mt-0.5"
                  />
                </div>
                <span className="px-2.5 py-1 text-[10px] font-mono bg-[#b8643c]/25 text-[#f2c3aa] border border-[#d68c67]/40">
                  BOORAGOON HQ
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="space-y-1.5">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[#e69a74]">
                    Perth Metro · Central &amp; West
                  </div>
                  <p className="text-zinc-300 leading-relaxed">
                    Perth CBD, Belmont, Subiaco, Nedlands, Claremont, Cottesloe, City Beach,
                    Floreat, Wembley, Mosman Park, Fremantle, North Fremantle, East Fremantle
                  </p>
                </div>
                <div className="space-y-1.5">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[#e69a74]">
                    Perth Metro · North &amp; Coastal
                  </div>
                  <p className="text-zinc-300 leading-relaxed">
                    Scarborough, Trigg, Karrinyup, Hillarys, Joondalup, Wanneroo, Wangara,
                    Gnangara, Morley, Osborne Park, Alkimos, Yanchep
                  </p>
                </div>
                <div className="space-y-1.5">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[#e69a74]">
                    Perth Metro · South &amp; East
                  </div>
                  <p className="text-zinc-300 leading-relaxed">
                    South Perth, Como, Applecross, Melville, Canning Vale, Cockburn, Rockingham,
                    Baldivis, Mandurah, Midland, Kalamunda, Perth Hills, Armadale, Byford
                  </p>
                </div>
                <div className="space-y-1.5">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[#e69a74]">
                    Regional Western Australia
                  </div>
                  <p className="text-zinc-300 leading-relaxed">
                    Bunbury, Busselton, Dunsborough, Margaret River, Augusta, Albany, Denmark,
                    Geraldton, Kalgoorlie, Esperance, Exmouth, Karratha, Broome
                  </p>
                </div>
              </div>
            </div>

            {/* RIGHT: Australia-Wide Flat-Pack Postage (All Major Cities & States) */}
            <div className="lg:col-span-6 border border-white/15 bg-[#12151a] p-6 sm:p-7 space-y-5">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-zinc-400 font-semibold">
                    National Flat-Pack Postage &amp; Pallet Freight
                  </div>
                  <EditableText
                    id="areas.natTitle"
                    fallback="All Major Australian Cities & States"
                    as="h3"
                    className="text-lg font-semibold text-white mt-0.5"
                  />
                </div>
                <span className="px-2.5 py-1 text-[10px] font-mono bg-white/10 text-zinc-200">
                  INSURED DOOR-TO-DOOR
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                {[
                  { state: 'New South Wales (NSW)', cities: 'Sydney, Newcastle, Wollongong, Central Coast, Byron Bay, Coffs Harbour, Albury' },
                  { state: 'Victoria (VIC)', cities: 'Melbourne, Geelong, Mornington Peninsula, Ballarat, Bendigo, Surf Coast' },
                  { state: 'Queensland (QLD)', cities: 'Brisbane, Gold Coast, Sunshine Coast, Noosa, Toowoomba, Townsville, Cairns' },
                  { state: 'South Australia (SA)', cities: 'Adelaide, Adelaide Hills, Barossa Valley, Victor Harbor, Mount Gambier' },
                  { state: 'Australian Capital Territory (ACT)', cities: 'Canberra, Queanbeyan & surrounding capital region' },
                  { state: 'Tasmania (TAS) & Northern Territory (NT)', cities: 'Hobart, Launceston, Devonport, Darwin, Palmerston & Alice Springs' },
                ].map((loc) => (
                  <div key={loc.state} className="border border-white/10 bg-[#171b22] p-3 space-y-1">
                    <div className="font-semibold text-white text-xs">{loc.state}</div>
                    <div className="text-[11px] text-zinc-400 leading-relaxed">{loc.cities}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    ),

    founder: (
      <section id="founder" className="py-20 border-b border-white/10 bg-[#0d0f12]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center border border-white/10 bg-[#12151a] p-7 sm:p-10">
            <div className="lg:col-span-4 space-y-3">
              <div className="aspect-[4/4] border border-white/15 bg-[#0b0c0e] overflow-hidden relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={getImg('founder.portrait', MEDIA.davidPortrait)}
                  alt="David Borg — Owner & Director of Hoodee and Perth Metal Industries"
                  className="w-full h-full object-cover object-top"
                />
                <EditableImageOverlay
                  id="founder.portrait"
                  label="Founder Portrait Photo"
                  currentUrl={getImg('founder.portrait', MEDIA.davidPortrait)}
                />
                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-[#0b0c0e] via-[#0b0c0e]/75 to-transparent p-4">
                  <EditableText
                    id="founder.name"
                    fallback="David Borg"
                    as="div"
                    className="text-sm font-semibold text-white"
                  />
                  <EditableText
                    id="founder.role"
                    fallback="Owner & Director · Hoodee"
                    as="div"
                    className="text-[11px] font-mono text-[#e69a74]"
                  />
                </div>
              </div>
            </div>

            <div className="lg:col-span-8 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.24em] text-[#d68c67]">
                  <Layers className="w-3.5 h-3.5" />
                  Meet The Owner &amp; Director
                </div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={MEDIA.perthMetalLogo}
                  alt="Perth Metal Industries"
                  className="h-12 w-auto object-contain rounded border border-white/10"
                />
              </div>

              <h2 className="text-3xl sm:text-4xl font-light text-white leading-tight">
                <EditableText
                  id="founder.h2Part1"
                  fallback="20+ years in construction & specialty metalworks."
                />{' '}
                <EditableText
                  id="founder.h2Part2"
                  fallback="You deal direct with the maker."
                  className="font-semibold"
                />
              </h2>

              <EditableText
                id="founder.quote1"
                multiline
                as="p"
                fallback="“Working in construction for over 20 years — with a background ranging from architectural drafting and design, carpentry, project management, installation, and predominantly specialty metalworks — I bring a broad range of hands-on skills to deliver high-end architectural products through a genuinely design- and customer-focused company.”"
                className="text-sm sm:text-base text-zinc-200 leading-relaxed font-light"
              />

              <EditableText
                id="founder.quote2"
                multiline
                as="p"
                fallback="“At Hoodee, we’re looking to revolutionise the window hood space — offering ready-made, easy-to-install architectural sun protection at the best pricing in Australia, fabricated locally to the highest standard right here in Booragoon, Western Australia while keeping high-end design at the forefront.”"
                className="text-xs sm:text-sm text-zinc-400 leading-relaxed"
              />

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-white/10 text-xs">
                <div>
                  <div className="text-[10px] uppercase tracking-[0.18em] text-zinc-500">Headquarters Office</div>
                  <div className="text-zinc-100 font-medium mt-1">19A Shields Crescent, Booragoon WA</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-[0.18em] text-zinc-500">Direct Phone</div>
                  <a href="tel:0493717553" className="text-[#f2c3aa] hover:text-white font-mono font-semibold mt-1 block">0493 717 553</a>
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-[0.18em] text-zinc-500">Direct Email</div>
                  <a href="mailto:sales@hoodee.com.au" className="text-zinc-100 hover:text-[#f2c3aa] font-medium mt-1 block">sales@hoodee.com.au</a>
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-[0.18em] text-zinc-500">Fabricator</div>
                  <div className="text-zinc-100 font-mono mt-1">ABN 43 695 924 095</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    ),

    cta: (
      <section className="py-20 bg-[#0b0c0e]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center space-y-6">
          <div className="flex justify-center">
            <HoodeeBrandLogo className="h-20" />
          </div>
          <h2 className="text-3xl sm:text-5xl font-light text-white tracking-tight">
            <EditableText id="cta.h2Part1" fallback="Locally made. Architects' choice." />{' '}
            <EditableText
              id="cta.h2Part2"
              fallback="Purchase online now."
              className="font-semibold"
            />
          </h2>
          <EditableText
            id="cta.body"
            multiline
            as="p"
            fallback="Dial in your ideal shade depth with our Australian Sun Calculator, configure every window across your elevation in 3D, or download our printable specifier pamphlet."
            className="text-sm text-zinc-400 max-w-xl mx-auto leading-relaxed"
          />
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <a
              href="/prototype/index.html"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-7 py-3.5 text-xs uppercase tracking-[0.16em] font-semibold bg-white text-[#0b0c0e] hover:bg-zinc-200 transition"
            >
              Configure &amp; Purchase Online Now
              <ArrowUpRight className="w-4 h-4" />
            </a>
            <Link
              href="/sun-calculator"
              className="inline-flex items-center gap-2 px-6 py-3.5 text-xs uppercase tracking-[0.16em] border border-[#d68c67]/60 text-[#f2c3aa] hover:bg-[#d68c67]/15 transition"
            >
              Sun &amp; Depth Calculator
            </Link>
            <button
              type="button"
              onClick={() => setShowPamphlet(true)}
              className="inline-flex items-center gap-2 px-6 py-3.5 text-xs uppercase tracking-[0.16em] border border-white/25 text-white hover:bg-white/10 transition"
            >
              PDF Specifier Pamphlet
            </button>
          </div>
        </div>
      </section>
    ),
  }

  return (
    <EditModeContext.Provider
      value={{
        editMode,
        getText,
        startEditText,
        openImagePicker,
      }}
    >
      <div className="min-h-screen bg-[#0b0c0e] text-[#f3f3f1] selection:bg-[#b8643c] selection:text-white">
      {/* ============================================================
          LIVE CLICK-TO-EDIT RIBBON (ONLY SHOWN WHEN OPENED VIA /?edit=1 FROM /admin)
      ============================================================ */}
      {(showAdminRibbon || editMode) && (
      <div className="no-print sticky top-0 z-50 bg-[#14161a]/95 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 min-h-10 py-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <div className="flex flex-wrap items-center gap-2.5 text-zinc-300">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#b8643c]/25 text-[#e69a74] border border-[#b8643c]/40 font-semibold uppercase tracking-wider text-[10px]">
              <Sparkles className="w-3 h-3" />
              Hoodee Editor
            </span>
            <button
              type="button"
              onClick={() => {
                setEditMode((v) => !v)
                setEditingTextKey(null)
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-semibold transition border ${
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
                  className={`inline-flex items-center gap-1 px-3 py-1 rounded-full font-semibold transition ${
                    dirty
                      ? 'bg-emerald-500 text-zinc-950 hover:bg-emerald-400'
                      : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                  }`}
                >
                  <Save className="w-3 h-3" />
                  {saving ? 'Saving...' : dirty ? 'Save Live Changes' : 'Saved'}
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={resetAllEdits}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-white/20 text-zinc-300 hover:text-white hover:bg-white/10 transition"
                >
                  <RotateCcw className="w-3 h-3" /> Reset
                </button>
              </>
            )}
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/admin"
              className="hidden sm:inline-flex items-center gap-1 text-[#e69a74] hover:text-white font-semibold transition"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              Projects & CRM
            </Link>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1 text-white hover:text-[#e69a74] font-semibold transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Owner Portal (/admin)
            </Link>
          </div>
        </div>

        {/* Live Edit Mode Helper Banner + Hidden Sections Restore Bar */}
        {editMode && (
          <div className="bg-[#231915] border-t border-[#d68c67]/40 px-4 sm:px-6 py-2 text-[11px] text-[#f2c3aa]">
            <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
              <span>
                <strong>Click-to-Edit Active:</strong> Click any outlined text to edit inline · Click{' '}
                <strong>Swap / Upload Photo</strong> on any image · Use section headers to reorder or hide sections · Click{' '}
                <strong>Save Live Changes</strong> when done.
              </span>
              {hiddenSections.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-zinc-300">Hidden:</span>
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
              )}
            </div>
          </div>
        )}

        {saveToast && (
          <div className="bg-emerald-600 text-white text-center text-xs font-semibold py-1.5 px-4">
            ✓ {saveToast}
          </div>
        )}
      </div>
      )}

      {/* ============================================================
          ARCHITECTURAL NAVIGATION BAR (WITH MOBILE MENU!)
      ============================================================ */}
      <header className={`no-print sticky ${showAdminRibbon || editMode ? 'top-10' : 'top-0'} z-40 bg-[#0b0c0e]/92 backdrop-blur-md border-b border-white/10`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <a href="#top" className="flex items-center gap-3 group">
            <HoodeeBrandLogo className="h-11" />
          </a>

          <nav className="hidden lg:flex items-center gap-6 text-[11px] uppercase tracking-[0.16em] text-zinc-300">
            <a href="#estimator-demo" className="hover:text-white transition">3D Video Tour</a>
            <a href="#engineering" className="hover:text-white transition">Connections</a>
            <a href="#production-time" className="hover:text-white transition">Lead Times</a>
            <a href="#specifiers" className="hover:text-white transition">CAD &amp; Fixings</a>
            <a href="#projects" className="hover:text-white transition">Gallery</a>
            <a href="#service-areas" className="hover:text-white transition">Service Areas</a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowPamphlet(true)}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 text-[11px] uppercase tracking-[0.14em] border border-white/20 text-zinc-200 hover:border-white hover:text-white transition"
            >
              <FileText className="w-3.5 h-3.5" />
              PDF Pamphlet
            </button>
            <a
              href="/prototype/index.html"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 text-[11px] uppercase tracking-[0.14em] font-semibold bg-white text-[#0b0c0e] hover:bg-[#e8e5df] transition"
            >
              Purchase Online
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden p-2 border border-white/20 text-zinc-200 hover:text-white"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#12151c] border-t border-white/10 px-4 py-3 flex flex-col gap-2 text-xs uppercase tracking-[0.16em]">
            {[
              { href: '#estimator-demo', label: '3D Video Tour' },
              { href: '#engineering', label: 'Connections & Joints' },
              { href: '#production-time', label: 'Production Lead Times' },
              { href: '#tools', label: '3D & Sun Tools' },
              { href: '#specifiers', label: 'CAD & Wall Fixings' },
              { href: '#projects', label: 'Gallery' },
              { href: '#service-areas', label: 'Service Areas (WA & Aus)' },
              { href: '#founder', label: 'Meet David Borg' },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 border-b border-white/5 text-zinc-200 hover:text-[#e69a74]"
              >
                {item.label}
              </a>
            ))}
          </div>
        )}
      </header>

      {/* ============================================================
          DYNAMIC REORDERABLE SECTIONS
      ============================================================ */}
      <main>{sectionOrder.map((secId) => renderSectionWrapper(secId, sectionsMap[secId]))}</main>

      <footer className="border-t border-white/10 py-10 text-xs text-zinc-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={MEDIA.perthMetalLogo}
              alt="Perth Metal Industries"
              className="h-8 w-auto rounded border border-white/10"
            />
            <span>
              <strong className="text-white tracking-[0.2em] uppercase">HOODEE</strong> · Made in
              Booragoon, Western Australia by Perth Metal Industries ·{' '}
              <span className="text-zinc-300">HEADQUARTERS OFFICE: 19A Shields Crescent, Booragoon WA</span> ·{' '}
              <span className="font-mono">ABN 43 695 924 095</span>
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <a href="tel:0493717553" className="text-[#f2c3aa] hover:text-white font-mono font-semibold">0493 717 553</a>
            <a href="mailto:sales@hoodee.com.au" className="text-zinc-300 hover:text-white">sales@hoodee.com.au</a>
            <Link href="/privacy" className="text-zinc-400 hover:text-white transition">Privacy Policy</Link>
            <Link href="/terms" className="text-zinc-400 hover:text-white transition">Terms &amp; Warranty</Link>
          </div>
        </div>
      </footer>

      {/* ============================================================
          ADD / EDIT CUSTOM TEXT BOX OR PHOTO CAPTION MODAL
      ============================================================ */}
      {customBlockModal && (
        <div
          onClick={() => setCustomBlockModal(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-xl w-full bg-[#141821] border border-white/20 p-5 space-y-4 shadow-2xl text-white"
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-[10px] font-mono uppercase tracking-wider text-[#e69a74]">
                  {customBlockModal.mode === 'new' ? 'Add New Text Box' : 'Edit Custom Block'}
                </div>
                <div className="text-xs text-zinc-400 mt-0.5">
                  Section: {SECTION_LABELS[customBlockModal.sectionId] || customBlockModal.sectionId}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCustomBlockModal(null)}
                className="p-1 text-zinc-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="text-zinc-400">Placement:</span>
              {(['top', 'bottom'] as const).map((pos) => (
                <button
                  key={pos}
                  type="button"
                  onClick={() => setCustomBlockModal({ ...customBlockModal, position: pos })}
                  className={`px-3 py-1 rounded border text-xs capitalize ${
                    customBlockModal.position === pos
                      ? 'bg-[#b8643c] border-[#e69a74] text-white font-semibold'
                      : 'border-white/20 text-zinc-300 hover:bg-white/10'
                  }`}
                >
                  {pos === 'top' ? 'Top of Section' : 'Bottom of Section'}
                </button>
              ))}
            </div>

            {customBlockModal.type === 'photo' ? (
              <div className="space-y-1.5">
                <label className="block text-xs text-zinc-300">Photo Caption (optional)</label>
                <input
                  autoFocus
                  type="text"
                  value={customBlockModal.caption}
                  onChange={(e) =>
                    setCustomBlockModal({ ...customBlockModal, caption: e.target.value })
                  }
                  placeholder="e.g. Custom Monument 5mm Box Hood installed in City Beach WA"
                  className="w-full px-3.5 py-2 text-sm bg-[#0b0d12] border border-[#e69a74] text-white focus:outline-none rounded"
                />
              </div>
            ) : (
              <>
                <div className="space-y-1.5">
                  <label className="block text-xs text-zinc-300">Heading (optional)</label>
                  <input
                    autoFocus
                    type="text"
                    value={customBlockModal.heading}
                    onChange={(e) =>
                      setCustomBlockModal({ ...customBlockModal, heading: e.target.value })
                    }
                    placeholder="Enter heading..."
                    className="w-full px-3.5 py-2 text-sm bg-[#0b0d12] border border-white/25 focus:border-[#e69a74] text-white focus:outline-none rounded"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs text-zinc-300">Body Text</label>
                  <textarea
                    rows={5}
                    value={customBlockModal.body}
                    onChange={(e) =>
                      setCustomBlockModal({ ...customBlockModal, body: e.target.value })
                    }
                    placeholder="Type your paragraph text here..."
                    className="w-full px-3.5 py-2.5 text-sm bg-[#0b0d12] border border-[#e69a74] text-white focus:outline-none leading-relaxed rounded"
                  />
                </div>
              </>
            )}

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setCustomBlockModal(null)}
                className="px-3.5 py-1.5 text-xs border border-white/20 text-zinc-300 hover:bg-white/10 rounded"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={commitCustomBlockModal}
                className="px-4 py-1.5 text-xs font-semibold bg-[#b8643c] text-white hover:bg-[#9f512c] rounded"
              >
                {customBlockModal.mode === 'new' ? 'Insert Block' : 'Save Block'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================
          LIVE WEBSITE TEXT EDITOR MODAL (ZERO-GLITCH EDIT MODE)
      ============================================================ */}
      {editingTextKey && (
        <div
          onClick={() => setEditingTextKey(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-xl w-full bg-[#141821] border border-white/20 p-5 space-y-4 shadow-2xl text-white"
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-[10px] font-mono uppercase tracking-wider text-[#e69a74]">
                  Live Website Text Editor
                </div>
                <div className="text-xs text-zinc-400 font-mono mt-0.5">{editingTextKey}</div>
              </div>
              <button
                type="button"
                onClick={() => setEditingTextKey(null)}
                className="p-1 text-zinc-400 hover:text-white"
              >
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
                placeholder="Type your text here — or click 'Remove / Hide Text' below to remove it completely."
                className="w-full px-3.5 py-2.5 text-sm font-sans bg-[#0b0d12] border border-[#e69a74] text-white focus:outline-none leading-relaxed rounded"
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
                placeholder="Type your text here — or click 'Remove / Hide Text' below to remove it completely."
                className="w-full px-3.5 py-2.5 text-sm font-sans bg-[#0b0d12] border border-[#e69a74] text-white focus:outline-none rounded"
              />
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={removeEditText}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold border border-red-400/50 bg-red-950/50 text-red-200 hover:bg-red-500/25 rounded transition"
                >
                  <EyeOff className="w-3.5 h-3.5" /> Remove / Hide Text
                </button>
                <button
                  type="button"
                  onClick={() => setEditingTextDraft(editingTextFallback)}
                  className="text-[11px] text-zinc-400 hover:text-white underline px-1"
                >
                  Reset to default
                </button>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditingTextKey(null)}
                  className="px-3.5 py-1.5 text-xs border border-white/20 text-zinc-300 hover:bg-white/10 rounded"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={commitEditText}
                  className="px-4 py-1.5 text-xs font-semibold bg-[#b8643c] text-white hover:bg-[#9f512c] rounded"
                >
                  Apply Text
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================
          IMAGE SWAP / UPLOAD MODAL (EDIT MODE)
      ============================================================ */}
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
              <div>
                <div className="text-[10px] font-mono uppercase tracking-wider text-[#e69a74]">
                  Live Website Photo Editor
                </div>
                <div className="text-sm font-semibold text-white">Replace: {pickingImageLabel}</div>
              </div>
              <button
                type="button"
                onClick={() => setPickingImageKey(null)}
                className="p-1 text-zinc-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-5">
              {/* Upload direct from computer */}
              <div className="p-4 border border-dashed border-[#d68c67]/60 bg-[#1c1715] flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="text-xs font-semibold text-white">Upload a New Photo from Your Device</div>
                  <div className="text-[11px] text-zinc-400">JPG, PNG, WebP, or AVIF (up to 4.2MB)</div>
                </div>
                <label className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#b8643c] text-white hover:bg-[#a35530] cursor-pointer transition">
                  <Upload className="w-3.5 h-3.5" />
                  {uploadingImage ? 'Uploading...' : 'Choose File'}
                  <input
                    type="file"
                    accept="image/*"
                    disabled={uploadingImage}
                    onChange={handleDirectPhotoUpload}
                    className="hidden"
                  />
                </label>
              </div>

              {/* Paste custom URL */}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={imageUrlDraft}
                  onChange={(e) => setImageUrlDraft(e.target.value)}
                  placeholder="Or paste an image URL (/media/... or https://...)"
                  className="flex-1 px-3 py-2 text-xs bg-[#0b0d12] border border-white/20 text-white focus:outline-none focus:border-[#e69a74]"
                />
                <button
                  type="button"
                  onClick={() => applyPickedImage(imageUrlDraft)}
                  className="px-4 py-2 text-xs font-semibold bg-white text-[#0b0c0e] hover:bg-zinc-200"
                >
                  Use URL
                </button>
              </div>

              {/* Pick from Hoodee Vault */}
              <div className="space-y-2">
                <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">
                  Or Pick From Hoodee Photo &amp; CAD Vault ({vaultOptions.length})
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                  {vaultOptions.map((opt) => (
                    <button
                      key={opt.url}
                      type="button"
                      onClick={() => applyPickedImage(opt.url)}
                      className="group text-left border border-white/15 hover:border-[#e69a74] bg-[#0b0d12] overflow-hidden transition"
                    >
                      <div className="aspect-[16/10] overflow-hidden bg-zinc-900">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={opt.url}
                          alt={opt.label}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-105 transition"
                        />
                      </div>
                      <div className="p-1.5 text-[10px] text-zinc-300 truncate">{opt.label}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================
          CUSTOM VIDEO URL MODAL (EDIT MODE)
      ============================================================ */}
      {showVideoUrlModal && (
        <div
          onClick={() => setShowVideoUrlModal(false)}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-lg w-full bg-[#141821] border border-white/20 p-5 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <div className="text-sm font-semibold text-white">3D Estimator Showcase Video Source</div>
              <button
                type="button"
                onClick={() => setShowVideoUrlModal(false)}
                className="text-zinc-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Leave blank to keep the built-in <strong>Live Interactive 3D Walkthrough</strong> playing automatically, or paste a direct <code>.mp4</code>, YouTube embed, or Loom embed URL.
            </p>
            <input
              type="text"
              value={videoUrlDraft}
              onChange={(e) => setVideoUrlDraft(e.target.value)}
              placeholder="Leave blank for Live 3D Tour, or paste video URL..."
              className="w-full px-3 py-2 text-xs bg-[#0b0d12] border border-white/20 text-white focus:outline-none focus:border-[#e69a74]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setCustomVideoUrl('')
                  setDirty(true)
                  setShowVideoUrlModal(false)
                }}
                className="px-3 py-1.5 text-xs border border-white/20 text-zinc-300 hover:text-white"
              >
                Use Live 3D Tour
              </button>
              <button
                type="button"
                onClick={() => {
                  setCustomVideoUrl(videoUrlDraft.trim())
                  setDirty(true)
                  setShowVideoUrlModal(false)
                }}
                className="px-4 py-1.5 text-xs font-semibold bg-[#b8643c] text-white hover:bg-[#a35530]"
              >
                Apply Video
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================
          GALLERY & CAD LIGHTBOX MODAL
      ============================================================ */}
      {lightboxImg && (
        <div
          onClick={() => setLightboxImg(null)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-5xl w-full bg-[#121418] border border-white/15 overflow-hidden shadow-2xl"
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 text-xs">
              <div>
                <span className="font-semibold text-white">{lightboxImg.title}</span>
                <span className="text-zinc-400 ml-2">· {lightboxImg.profile}</span>
              </div>
              <button
                type="button"
                onClick={() => setLightboxImg(null)}
                className="p-1 text-zinc-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={lightboxImg.src}
              alt={lightboxImg.title}
              className="w-full max-h-[82vh] object-contain bg-white"
            />
          </div>
        </div>
      )}

      {/* ============================================================
          PRINTABLE ARCHITECT & BUILDER PDF PAMPHLET MODAL
      ============================================================ */}
      {showPamphlet && (
        <div
          onClick={() => setShowPamphlet(false)}
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white text-[#141619] max-w-4xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-zinc-300"
          >
            <div className="no-print sticky top-0 z-10 flex items-center justify-between px-6 py-3 bg-[#141619] text-white text-xs">
              <span className="font-semibold uppercase tracking-wider">
                Hoodee · Architect &amp; Builder Specifier Pamphlet (Print / Save PDF Preview)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-white text-[#141619] font-semibold hover:bg-zinc-200 transition"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print / Save as PDF
                </button>
                <button
                  type="button"
                  onClick={() => setShowPamphlet(false)}
                  className="p-1.5 hover:bg-white/10"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-8 sm:p-10 space-y-6">
              <div className="flex items-end justify-between border-b-2 border-[#141619] pb-4">
                <div>
                  <div className="text-3xl font-bold tracking-[0.28em] uppercase">HOODEE</div>
                  <div className="text-xs uppercase tracking-[0.2em] text-zinc-500 mt-1">
                    Locally Made Architectural Aluminium Sun Hoods · Technical Specifier Guide
                  </div>
                </div>
                <div className="text-right text-[11px] font-mono text-zinc-600">
                  <div>PERTH METAL INDUSTRIES · 19A SHIELDS CRESCENT, BOORAGOON WA</div>
                  <div>0493 717 553 · ABN 43 695 924 095 · sales@hoodee.com.au</div>
                </div>
              </div>

              <div className="grid grid-cols-12 gap-4">
                <div className="col-span-7 h-48 overflow-hidden border border-zinc-200">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={MEDIA.commercialChamferWide}
                    alt="Hoodee Commercial Wide Chamfered Shroud"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="col-span-5 h-48 overflow-hidden border border-zinc-200 bg-[#1d2026]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={MEDIA.cadCornerJoint}
                    alt="Hoodee Flush Corner Lap Joint Detail"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              <div className="grid grid-cols-12 gap-6 items-start">
                <div className="col-span-6 space-y-3 text-xs">
                  <div className="font-bold uppercase tracking-[0.16em] text-[#9a4d2e]">
                    Engineering Specification Summary
                  </div>
                  <table className="w-full border-collapse text-xs">
                    <tbody className="divide-y divide-zinc-200">
                      <tr>
                        <td className="py-1.5 text-zinc-500">Material &amp; Wind*</td>
                        <td className="py-1.5 font-semibold text-right">3mm (N2 ≤400) · 5mm (N3 &gt;400) · 6mm Blade</td>
                      </tr>
                      <tr>
                        <td className="py-1.5 text-zinc-500">Profiles</td>
                        <td className="py-1.5 font-semibold text-right">U, B (Box), L, J (Top), R (Chamfer) + Taper</td>
                      </tr>
                      <tr>
                        <td className="py-1.5 text-zinc-500">Front Edge</td>
                        <td className="py-1.5 font-semibold text-right">40mm Fold (Std) or 6mm No Fold (≤450mm)</td>
                      </tr>
                      <tr>
                        <td className="py-1.5 text-zinc-500">Drainage &amp; Flange</td>
                        <td className="py-1.5 font-semibold text-right">1° Fall · 70mm Toe-Out / Toe-In (Zero Gap)</td>
                      </tr>
                      <tr>
                        <td className="py-1.5 text-zinc-500">Wide Spans &amp; Bracing</td>
                        <td className="py-1.5 font-semibold text-right">Concealed Span Joins &gt;2m · Gussets @ 1.2m</td>
                      </tr>
                      <tr>
                        <td className="py-1.5 text-zinc-500">Wall Substrates</td>
                        <td className="py-1.5 font-semibold text-right">Brick (Mungo 200cts), Timber, Hebel, LGS</td>
                      </tr>
                      <tr>
                        <td className="py-1.5 text-zinc-500">Finishes &amp; BAL</td>
                        <td className="py-1.5 font-semibold text-right">Dulux / Colorbond / Corten · BAL-40</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="col-span-6 border border-zinc-200 p-3 space-y-2">
                  <div className="text-[10px] font-mono uppercase text-zinc-500">
                    6mm Blade &amp; Underside Panel Join CAD Details
                  </div>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={MEDIA.cadNoFrontFold6mm}
                    alt="6mm Blade CAD Detail"
                    className="w-full h-28 object-contain"
                  />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={MEDIA.cadPanelJointGusset}
                    alt="Underside Panel Splice Joint Detail"
                    className="w-full h-20 object-contain border-t border-zinc-200 pt-2"
                  />
                </div>
              </div>

              <div className="bg-[#141619] text-white px-5 py-3.5 flex items-center justify-between text-xs">
                <div>
                  <strong>Configure &amp; Purchase Online Now:</strong> hoodee.com.au
                </div>
                <div className="font-mono text-zinc-300">
                  Ready-Made · Easy to Install · Flat-Pack Nationwide
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      </div>
    </EditModeContext.Provider>
  )
}


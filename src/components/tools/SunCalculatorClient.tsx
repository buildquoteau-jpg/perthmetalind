'use client'

import React, { useMemo, useState } from 'react'
import Link from 'next/link'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  Compass,
  MapPin,
  MessageSquare,
  Sparkles,
  Sun,
  Wind,
} from 'lucide-react'

interface LocationPreset {
  id: string
  name: string
  state: string
  lat: number // Southern hemisphere negative
  climateNote: string
}

const LOCATIONS: LocationPreset[] = [
  { id: 'perth', name: 'Perth Metro', state: 'WA', lat: -31.95, climateNote: 'Hot dry summer · Strong afternoon west sun (Fremantle Doctor)' },
  { id: 'southwest', name: 'Margaret River / South West', state: 'WA', lat: -33.95, climateNote: 'Temperate coastal · High winter passive-solar value · BAL zones' },
  { id: 'geraldton', name: 'Geraldton / Mid West', state: 'WA', lat: -28.77, climateNote: 'High UV & coastal wind · Deep shading cuts AC load' },
  { id: 'pilbara', name: 'Karratha / Broome (North WA)', state: 'WA', lat: -19.5, climateNote: 'Tropical / Cyclonic C1–C2 · Year-round intense sun' },
  { id: 'sydney', name: 'Sydney', state: 'NSW', lat: -33.87, climateNote: 'Warm temperate · Strong north & west summer exposure' },
  { id: 'melbourne', name: 'Melbourne', state: 'VIC', lat: -37.81, climateNote: 'Cool temperate · Balance summer shade with deep winter sun' },
  { id: 'brisbane', name: 'Brisbane / Gold Coast', state: 'QLD', lat: -27.47, climateNote: 'Subtropical · High sun angles & intense summer cooling load' },
  { id: 'adelaide', name: 'Adelaide', state: 'SA', lat: -34.93, climateNote: 'Mediterranean · Intense dry summer heatwaves' },
]

type FacingDir = 'N' | 'NW' | 'NE' | 'W' | 'E' | 'S'

const DIRECTIONS: { id: FacingDir; label: string; short: string; risk: string }[] = [
  { id: 'N', label: 'North (Best Passive Solar)', short: 'N', risk: 'Ideal for horizontal overhang shading' },
  { id: 'NW', label: 'North-West (Hot Afternoon)', short: 'NW', risk: 'High summer heat · Needs top + west cheek' },
  { id: 'NE', label: 'North-East (Morning Sun)', short: 'NE', risk: 'Warm mornings · Top + east cheek helps' },
  { id: 'W', label: 'West (Harshest Afternoon)', short: 'W', risk: 'Low-angle 3pm sun · Deep 3/4-sided shroud' },
  { id: 'E', label: 'East (Low Morning Sun)', short: 'E', risk: 'Low morning glare · Side return recommended' },
  { id: 'S', label: 'South (Weather & Style)', short: 'S', risk: 'Minimal heat gain · Rain & architectural line' },
]

type SeasonKey = 'summer' | 'equinox' | 'winter'

const SEASONS: { id: SeasonKey; label: string; date: string; decl: number }[] = [
  { id: 'summer', label: 'Summer Peak', date: 'Dec 21 (Solstice)', decl: -23.44 },
  { id: 'equinox', label: 'Spring / Autumn', date: 'Mar 21 / Sep 21', decl: 0 },
  { id: 'winter', label: 'Winter Sun', date: 'Jun 21 (Solstice)', decl: 23.44 },
]

function degToRad(d: number) {
  return (d * Math.PI) / 180
}

export default function SunCalculatorClient() {
  const [locationId, setLocationId] = useState('perth')
  const [facing, setFacing] = useState<FacingDir>('N')
  const [storey, setStorey] = useState<1 | 2 | 3>(1)
  const [windowHeightMm, setWindowHeightMm] = useState(1200)
  const [sillHeightMm, setSillHeightMm] = useState(900)
  const [headGapMm, setHeadGapMm] = useState(50)
  const [season, setSeason] = useState<SeasonKey>('summer')
  const [overrideDepthMm, setOverrideDepthMm] = useState<number | null>(null)

  const handleStoreyChange = (nextStorey: 1 | 2 | 3) => {
    setStorey(nextStorey)
    setOverrideDepthMm(null)
    if (nextStorey === 1) setSillHeightMm(900)
    else if (nextStorey === 2) setSillHeightMm(3800)
    else setSillHeightMm(6800)
  }

  const loc = LOCATIONS.find((l) => l.id === locationId) || LOCATIONS[0]
  const absLat = Math.abs(loc.lat)

  const calc = useMemo(() => {
    // Solar noon altitudes for Southern Hemisphere
    const summerNoonAlt = Math.min(89, 90 - Math.abs(absLat - 23.44))
    const equinoxNoonAlt = 90 - absLat
    const winterNoonAlt = Math.max(15, 90 - absLat - 23.44)

    // Effective critical summer shading vertical angle (VSA) by orientation:
    // North shades late-Oct to late-Feb midday sun (~equinox + 10 deg) while admitting winter sun
    // NW/NE faces oblique afternoon/morning sun (~55 deg effective VSA)
    // W/E faces harsh low afternoon/morning sun (~46 deg effective VSA + requires vertical side cheeks)
    let designAlt = Math.min(76, Math.max(52, equinoxNoonAlt + 11))
    let recommendedProfile = 'U-Hood (3-Sided) or Straight Eyebrow'
    let sideCheekNote =
      'Horizontal top projection blocks high summer sun while allowing low winter sun to warm the glass.'

    if (facing === 'NW' || facing === 'NE') {
      designAlt = Math.min(64, Math.max(48, equinoxNoonAlt + 1))
      recommendedProfile = facing === 'NW' ? 'U-Hood or L-Hood (West Cheek)' : 'U-Hood or L-Hood (East Cheek)'
      sideCheekNote =
        'Angled afternoon/morning rays slip past a flat awning — adding a side return cheek dramatically improves 7-Star shading.'
    } else if (facing === 'W' || facing === 'E') {
      designAlt = Math.min(58, Math.max(44, equinoxNoonAlt - 6))
      recommendedProfile = 'Deep B-Hood (4-Sided) or Chamfered U-Hood'
      sideCheekNote =
        'Low-angle West/East sun drops below 30° late afternoon. Pair a deep 450–600mm shroud with full side returns for maximum heat reduction.'
    } else if (facing === 'S') {
      designAlt = 78
      recommendedProfile = 'Compact Eyebrow or 250–300mm U-Hood'
      sideCheekNote =
        'South-facing glass receives minimal direct summer sun — choose 250–300mm for crisp facade shadow lines and rain protection.'
    }

    // Ideal projection depth to shade 80–90% of summer glass (clamped to practical Hoodee fabrication 200–650mm, rounded to 50mm)
    const rawDepth = (windowHeightMm * 0.85 + headGapMm) / Math.tan(degToRad(designAlt))
    const idealClamped =
      facing === 'S'
        ? 250
        : Math.max(250, Math.min(650, Math.round(rawDepth / 50) * 50))

    const activeDepth = overrideDepthMm ?? idealClamped

    // Calculate shaded glass % for each season at activeDepth
    const shadePctAtAngle = (altDeg: number) => {
      // For W/E, afternoon/morning sun hits lower than solar noon
      const effectiveAlt =
        facing === 'W' || facing === 'E'
          ? Math.max(24, altDeg * 0.62)
          : facing === 'NW' || facing === 'NE'
            ? Math.max(28, altDeg * 0.8)
            : altDeg
      const verticalShadow = activeDepth * Math.tan(degToRad(effectiveAlt)) - headGapMm
      const shadedGlass = Math.max(0, Math.min(windowHeightMm, verticalShadow))
      return {
        pct: Math.round((shadedGlass / Math.max(1, windowHeightMm)) * 100),
        shadowDropMm: Math.max(0, Math.round(activeDepth * Math.tan(degToRad(effectiveAlt)))),
        effectiveAlt: Math.round(effectiveAlt),
      }
    }

    const summerShade = shadePctAtAngle(summerNoonAlt - 8) // peak afternoon heat band
    const equinoxShade = shadePctAtAngle(equinoxNoonAlt)
    const winterShade = shadePctAtAngle(winterNoonAlt)
    const winterSunAdmittedPct = Math.max(0, 100 - winterShade.pct)

    // Height from ground engineering checks
    const hoodBottomFromGroundMm = sillHeightMm + windowHeightMm + headGapMm
    const headClearanceWarning = storey === 1 && sillHeightMm < 1500 && hoodBottomFromGroundMm < 2100
    const isUpperStorey = storey >= 2 || sillHeightMm >= 2700

    return {
      summerNoonAlt: Math.round(summerNoonAlt),
      equinoxNoonAlt: Math.round(equinoxNoonAlt),
      winterNoonAlt: Math.round(winterNoonAlt),
      recommendedDepth: idealClamped,
      activeDepth,
      recommendedProfile,
      sideCheekNote,
      summerShade,
      equinoxShade,
      winterShade,
      winterSunAdmittedPct,
      hoodBottomFromGroundMm,
      headClearanceWarning,
      isUpperStorey,
    }
  }, [absLat, facing, windowHeightMm, sillHeightMm, headGapMm, overrideDepthMm])

  const activeSeasonData =
    season === 'summer'
      ? { ...calc.summerShade, color: '#f59e0b', label: 'Summer Sun Ray' }
      : season === 'equinox'
        ? { ...calc.equinoxShade, color: '#fb923c', label: 'Equinox Sun Ray' }
        : { ...calc.winterShade, color: '#38bdf8', label: 'Winter Passive Sun' }

  // ============================================================
  // SVG ARCHITECTURAL CROSS-SECTION DIAGRAM COORDINATES
  // ============================================================
  const groundY = 325
  const wallX = 165
  // Keep upper-storey windows clearly scaled & readable while showing floor slab below
  const floorBaseMm = storey === 1 ? 0 : storey === 2 ? 2900 : 5900
  const localSillAboveFloorMm = Math.max(200, sillHeightMm - floorBaseMm)
  const displayWallSpanMm = Math.max(2900, localSillAboveFloorMm + windowHeightMm + headGapMm + 600)
  const floorLineY = storey === 1 ? groundY : 275
  const pxPerMm = (floorLineY - 45) / displayWallSpanMm

  const winBottomY = floorLineY - localSillAboveFloorMm * pxPerMm
  const winTopY = floorLineY - (localSillAboveFloorMm + windowHeightMm) * pxPerMm
  const hoodY = floorLineY - (localSillAboveFloorMm + windowHeightMm + headGapMm) * pxPerMm
  const depthScale = Math.max(pxPerMm * 1.65, 0.21)
  const hoodDepthPx = Math.max(30, Math.min(185, calc.activeDepth * depthScale))
  const optimalDepthPx = Math.max(30, Math.min(185, calc.recommendedDepth * depthScale))
  const hoodTipX = wallX + hoodDepthPx
  const optimalTipX = wallX + optimalDepthPx

  // Shadow hit point directly synced to real calculated vertical shadow drop
  const rayAngleRad = degToRad(activeSeasonData.effectiveAlt)
  const shadowHitY = Math.min(floorLineY, hoodY + activeSeasonData.shadowDropMm * pxPerMm)
  const shadedWinEndY = Math.max(winTopY, Math.min(winBottomY, shadowHitY))

  // Sun ray origin traced cleanly back through hoodTipX along the real shadow line
  const rayDx = hoodTipX - wallX
  const rayDy = shadowHitY - hoodY
  const rayLen = Math.hypot(rayDx, rayDy) || 1
  const rayStartX = hoodTipX + (rayDx / rayLen) * 180
  const rayStartY = hoodY - (rayDy / rayLen) * 180

  return (
    <div className="min-h-screen bg-[#f5f6f8] text-zinc-900">
      {/* Top Bar */}
      <div className="no-print sticky top-0 z-50 bg-zinc-950 text-white border-b border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-11 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 font-semibold text-[10px] uppercase tracking-wider">
              <Sparkles className="w-3 h-3" />
              Solar Tool Concept
            </span>
            <span className="hidden sm:inline text-zinc-400">
              Hoodee Passive Solar &amp; Eave Depth Calculator · Southern Hemisphere Solar Geometry
            </span>
          </div>
          <Link
            href="/#sun-calc"
            className="inline-flex items-center gap-1 text-white hover:text-amber-300 font-semibold transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Pre-Work Hub
          </Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Header */}
        <div className="bg-white border border-zinc-200 rounded-2xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-amber-700">
              <Sun className="w-4 h-4" />
              Australian Passive Solar Shading Calculator
            </div>
            <h1 className="text-2xl font-bold text-zinc-950">
              What Hoodee Depth Gives the Best Sun Protection?
            </h1>
            <p className="text-xs sm:text-sm text-zinc-600">
              Enter your Australian location, window facing direction, glass height, and sill height from ground. We calculate the exact projection depth to block summer heat while keeping winter passive warmth for 7-Star NCC homes.
            </p>
          </div>
          <a
            href="/prototype/index.html"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-zinc-950 text-white text-xs font-semibold hover:bg-zinc-800 transition shrink-0"
          >
            Price {calc.activeDepth}mm Hood in 3D
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>

        {/* Main 2-Column Calculator Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* LEFT: Inputs (5 cols) */}
          <div className="lg:col-span-5 bg-white border border-zinc-200 rounded-2xl p-5 space-y-5">
            {/* 1. Location */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-amber-600" />
                01 · Australian Location (Latitude)
              </label>
              <select
                value={locationId}
                onChange={(e) => {
                  setLocationId(e.target.value)
                  setOverrideDepthMm(null)
                }}
                className="w-full px-3 py-2.5 rounded-xl border border-zinc-300 bg-zinc-50 text-sm font-semibold text-zinc-900"
              >
                {LOCATIONS.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}, {l.state} ({l.lat.toFixed(1)}°)
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-zinc-500">{loc.climateNote}</p>
            </div>

            {/* 2. Facing Direction */}
            <div className="space-y-2 pt-3 border-t border-zinc-100">
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5 text-amber-600" />
                02 · Window Facing Direction
              </label>
              <div className="grid grid-cols-3 gap-2">
                {DIRECTIONS.map((d) => {
                  const active = facing === d.id
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => {
                        setFacing(d.id)
                        setOverrideDepthMm(null)
                      }}
                      className={`p-2.5 rounded-xl border text-left transition ${
                        active
                          ? 'bg-zinc-950 text-white border-zinc-950'
                          : 'bg-zinc-50 text-zinc-800 border-zinc-200 hover:bg-zinc-100'
                      }`}
                    >
                      <div className="text-sm font-bold">{d.short}</div>
                      <div className={`text-[10px] truncate ${active ? 'text-zinc-300' : 'text-zinc-500'}`}>
                        {d.label.split(' ')[0]}
                      </div>
                    </button>
                  )
                })}
              </div>
              <p className="text-[11px] text-zinc-600">
                {DIRECTIONS.find((d) => d.id === facing)?.risk}
              </p>
            </div>

            {/* 3. Storey + Window Geometry & Height From Ground */}
            <div className="space-y-3.5 pt-3 border-t border-zinc-100">
              <div className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                03 · Building Level, Window Size &amp; Height
              </div>

              {/* Storey Quick Toggle (Ground / 2nd Storey / 3rd Storey) */}
              <div className="grid grid-cols-3 gap-2 text-xs">
                {(
                  [
                    { lvl: 1, label: 'Ground Floor', sub: '~900mm sill' },
                    { lvl: 2, label: '2nd Storey', sub: '~3,800mm sill' },
                    { lvl: 3, label: '3rd Storey', sub: '~6,800mm sill' },
                  ] as const
                ).map((st) => {
                  const active = storey === st.lvl
                  return (
                    <button
                      key={st.lvl}
                      type="button"
                      onClick={() => handleStoreyChange(st.lvl)}
                      className={`p-2 rounded-xl border text-left transition ${
                        active
                          ? 'bg-zinc-950 text-white border-zinc-950'
                          : 'bg-zinc-50 text-zinc-800 border-zinc-200 hover:bg-zinc-100'
                      }`}
                    >
                      <div className="font-bold">{st.label}</div>
                      <div className={`text-[10px] font-mono ${active ? 'text-zinc-300' : 'text-zinc-500'}`}>
                        {st.sub}
                      </div>
                    </button>
                  )
                })}
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-zinc-700 font-medium">Window Sill Height from Ground</span>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      min={200}
                      max={9500}
                      step={100}
                      value={sillHeightMm}
                      onChange={(e) => {
                        const v = Math.max(200, Math.min(9500, Number(e.target.value) || 900))
                        setSillHeightMm(v)
                        if (v >= 5800) setStorey(3)
                        else if (v >= 2700) setStorey(2)
                        else setStorey(1)
                      }}
                      className="w-20 px-2 py-0.5 text-right font-mono font-bold text-xs border border-zinc-300 rounded bg-zinc-50"
                    />
                    <span className="font-mono text-zinc-500">mm</span>
                  </div>
                </div>
                <input
                  type="range"
                  min={200}
                  max={8000}
                  step={100}
                  value={Math.min(8000, sillHeightMm)}
                  onChange={(e) => {
                    const v = Number(e.target.value)
                    setSillHeightMm(v)
                    if (v >= 5800) setStorey(3)
                    else if (v >= 2700) setStorey(2)
                    else setStorey(1)
                  }}
                  className="w-full accent-zinc-900"
                />
                <div className="flex justify-between text-[10px] text-zinc-400 font-mono">
                  <span>900mm (Ground)</span>
                  <span>3,800mm (2nd Storey)</span>
                  <span>6,800mm (3rd)</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-zinc-600 font-medium mb-1">
                    Window Glass Height (mm)
                  </label>
                  <input
                    type="number"
                    min={400}
                    max={2700}
                    step={50}
                    value={windowHeightMm}
                    onChange={(e) => {
                      setWindowHeightMm(Math.max(400, Math.min(2700, Number(e.target.value) || 1200)))
                      setOverrideDepthMm(null)
                    }}
                    className="w-full px-3 py-2 rounded-lg border border-zinc-300 bg-zinc-50 font-mono text-xs font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-600 font-medium mb-1">
                    Gap Above Glass (mm)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={400}
                    step={25}
                    value={headGapMm}
                    onChange={(e) => {
                      setHeadGapMm(Math.max(0, Math.min(400, Number(e.target.value) || 0)))
                      setOverrideDepthMm(null)
                    }}
                    className="w-full px-3 py-2 rounded-lg border border-zinc-300 bg-zinc-50 font-mono text-xs font-semibold"
                  />
                </div>
              </div>
            </div>

            {/* 4. Interactive Depth Comparison Slider */}
            <div className="space-y-2 pt-3 border-t border-zinc-100">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-zinc-800">Test Hood Projection Depth</span>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-amber-700">{calc.activeDepth} mm</span>
                  {overrideDepthMm !== null && (
                    <button
                      type="button"
                      onClick={() => setOverrideDepthMm(null)}
                      className="text-[11px] underline text-zinc-500 hover:text-zinc-900"
                    >
                      Auto ({calc.recommendedDepth}mm)
                    </button>
                  )}
                </div>
              </div>
              <input
                type="range"
                min={200}
                max={650}
                step={25}
                value={calc.activeDepth}
                onChange={(e) => setOverrideDepthMm(Number(e.target.value))}
                className="w-full accent-amber-600"
              />
              <div className="flex justify-between text-[10px] text-zinc-400 font-mono">
                <span>200mm</span>
                <span>300mm</span>
                <span>450mm</span>
                <span>650mm</span>
              </div>
            </div>
          </div>

          {/* RIGHT: Recommendation + Live Solar Cross-Section Diagram (7 cols) */}
          <div className="lg:col-span-7 space-y-5">
            {/* Hero Recommendation Card */}
            <div className="rounded-2xl bg-zinc-950 text-white p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="text-[11px] font-mono uppercase tracking-widest text-amber-400">
                    {overrideDepthMm !== null
                      ? `Testing Custom Depth · ${loc.name} (${facing}-Facing)`
                      : `Optimal Hoodee Depth · ${loc.name} (${facing}-Facing)`}
                  </div>
                  <div className="flex flex-wrap items-baseline gap-3 mt-1">
                    <span className="text-4xl font-bold font-mono">{calc.activeDepth} mm</span>
                    {overrideDepthMm !== null && overrideDepthMm !== calc.recommendedDepth ? (
                      <button
                        type="button"
                        onClick={() => setOverrideDepthMm(null)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/20 border border-amber-400/40 text-amber-300 hover:bg-amber-500/30 text-xs font-semibold transition"
                      >
                        Optimal is {calc.recommendedDepth}mm · Snap to Optimal ↺
                      </button>
                    ) : (
                      <span className="text-xs text-zinc-400">recommended optimal projection</span>
                    )}
                  </div>
                  <div className="text-xs text-zinc-300 mt-1.5">
                    Suggested Profile: <strong className="text-white">{calc.recommendedProfile}</strong>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 text-center">
                  <div className="rounded-xl bg-zinc-900 border border-zinc-800 px-4 py-2.5">
                    <div className="text-[10px] uppercase tracking-wider text-zinc-400">
                      Summer Shade ({calc.activeDepth}mm)
                    </div>
                    <div className="text-xl font-bold font-mono text-amber-400 mt-0.5">
                      {calc.summerShade.pct}%
                    </div>
                  </div>
                  <div className="rounded-xl bg-zinc-900 border border-zinc-800 px-4 py-2.5">
                    <div className="text-[10px] uppercase tracking-wider text-zinc-400">
                      Winter Sun In ({calc.activeDepth}mm)
                    </div>
                    <div className="text-xl font-bold font-mono text-sky-400 mt-0.5">
                      {calc.winterSunAdmittedPct}%
                    </div>
                  </div>
                </div>
              </div>

              <p className="text-xs text-zinc-300 leading-relaxed border-t border-zinc-800 pt-3">
                {calc.sideCheekNote}
              </p>

              {/* Ground Clearance & Wind Height Checks */}
              <div className="flex flex-wrap gap-2 text-xs">
                {calc.headClearanceWarning ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/40">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Head Clearance Note: Hood sits at {calc.hoodBottomFromGroundMm}mm — check walkway clearance (&ge;2,100mm).
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Clearance OK ({calc.hoodBottomFromGroundMm}mm above ground)
                  </span>
                )}

                {calc.isUpperStorey && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-sky-500/15 text-sky-300 border border-sky-500/30">
                    <Wind className="w-3.5 h-3.5" />
                    Upper-Storey Elevation: Flat-pack bolt-together ideal for safe scaffold lift &amp; AS1170.2 wind fixing.
                  </span>
                )}
              </div>
            </div>

            {/* Interactive Solar Cross-Section SVG */}
            <div className="bg-white border border-zinc-200 rounded-2xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-bold text-zinc-900">
                    Live Sun-Angle Cross-Section ({activeSeasonData.effectiveAlt}° Angle)
                  </h2>
                  <p className="text-xs text-zinc-500">
                    Switch seasons below to watch how the {calc.activeDepth}mm hood blocks summer heat and welcomes winter sun.
                  </p>
                </div>

                <div className="inline-flex rounded-lg border border-zinc-200 bg-zinc-50 p-0.5 text-xs">
                  {SEASONS.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSeason(s.id)}
                      className={`px-2.5 py-1.5 rounded-md font-semibold transition ${
                        season === s.id
                          ? 'bg-zinc-950 text-white'
                          : 'text-zinc-600 hover:text-zinc-900'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-zinc-200 bg-gradient-to-b from-sky-50 via-white to-zinc-50 overflow-hidden">
                <svg viewBox="0 0 640 360" className="w-full h-auto block">
                  {/* Ground Plane */}
                  <rect x="0" y={groundY} width="640" height="35" fill="#e4e4e7" />
                  <line x1="0" y1={groundY} x2="640" y2={groundY} stroke="#52525b" strokeWidth="2" />
                  <text x="530" y={groundY + 20} fontSize="10" fill="#52525b" fontFamily="monospace" fontWeight="700">
                    GROUND LEVEL (0 mm)
                  </text>

                  {/* Building Wall Interior + Exterior Face */}
                  <rect x="45" y="25" width={wallX - 45} height={groundY - 25} fill="#f4f4f5" stroke="#a1a1aa" strokeWidth="1.5" />
                  <text x="105" y="46" textAnchor="middle" fontSize="10" fill="#71717a" fontFamily="monospace" fontWeight="700">
                    {storey === 1 ? 'GROUND FLOOR' : storey === 2 ? '2ND STOREY' : '3RD STOREY'}
                  </text>

                  {/* Floor Slab Divider for 2nd / 3rd Storey */}
                  {storey >= 2 && (
                    <g>
                      <rect x="45" y={floorLineY} width={wallX - 45} height="10" fill="#71717a" />
                      <line x1="165" y1={floorLineY + 5} x2="290" y2={floorLineY + 5} stroke="#71717a" strokeWidth="1" strokeDasharray="4 3" />
                      <text x="172" y={floorLineY + 18} fontSize="9.5" fill="#52525b" fontFamily="monospace" fontWeight="700">
                        {storey === 2 ? '2ND STOREY FLOOR SLAB (~2.9m)' : '3RD STOREY FLOOR SLAB (~5.9m)'}
                      </text>
                      <text x="105" y={floorLineY + 34} textAnchor="middle" fontSize="9" fill="#a1a1aa" fontFamily="monospace">
                        LOWER FLOOR BELOW
                      </text>
                    </g>
                  )}

                  {/* Window Glazing Cutout */}
                  <rect
                    x={wallX - 10}
                    y={winTopY}
                    width="12"
                    height={Math.max(10, winBottomY - winTopY)}
                    fill="#93c5fd"
                    stroke="#1e3a8a"
                    strokeWidth="1.5"
                  />

                  {/* Shaded Portion of Window (Cool Dark Tint) */}
                  {shadedWinEndY > winTopY && (
                    <rect
                      x={wallX - 10}
                      y={winTopY}
                      width="12"
                      height={shadedWinEndY - winTopY}
                      fill="#1e293b"
                      fillOpacity="0.6"
                    />
                  )}

                  {/* Unshaded Sunlit Glass Highlight */}
                  {winBottomY > shadedWinEndY && (
                    <polygon
                      points={`${wallX + 2},${shadedWinEndY} ${wallX + 2},${winBottomY} ${Math.min(620, wallX + 180)},${Math.max(20, winBottomY - 180 * Math.tan(rayAngleRad))} ${Math.min(620, wallX + 180)},${Math.max(20, shadedWinEndY - 180 * Math.tan(rayAngleRad))}`}
                      fill={activeSeasonData.color}
                      fillOpacity="0.16"
                    />
                  )}

                  {/* Cast Shadow Zone Under Hood */}
                  <polygon
                    points={`${wallX},${hoodY + 6} ${hoodTipX},${hoodY + 6} ${wallX},${shadowHitY}`}
                    fill="#0f172a"
                    fillOpacity="0.16"
                  />

                  {/* Optional Optimal Ghost Outline when testing a custom depth */}
                  {overrideDepthMm !== null && overrideDepthMm !== calc.recommendedDepth && (
                    <g opacity="0.55">
                      <line
                        x1={wallX}
                        y1={hoodY + 3}
                        x2={optimalTipX}
                        y2={hoodY + 6}
                        stroke="#b45309"
                        strokeWidth="2.5"
                        strokeDasharray="4 3"
                      />
                      <text
                        x={optimalTipX + 6}
                        y={hoodY + 8}
                        fontSize="9.5"
                        fill="#b45309"
                        fontFamily="monospace"
                        fontWeight="700"
                      >
                        OPT: {calc.recommendedDepth}mm
                      </text>
                    </g>
                  )}

                  {/* Hoodee Projecting Shroud Profile */}
                  <polygon
                    points={`${wallX},${hoodY} ${hoodTipX},${hoodY + 4} ${hoodTipX},${hoodY + 11} ${wallX},${hoodY + 7}`}
                    fill="#18181b"
                  />
                  {/* Rear Flange */}
                  <rect x={wallX} y={hoodY - 14} width="5" height="16" fill="#18181b" />

                  {/* Sun Ray Line grazing hood tip */}
                  <line
                    x1={rayStartX}
                    y1={rayStartY}
                    x2={wallX}
                    y2={shadowHitY}
                    stroke={activeSeasonData.color}
                    strokeWidth="2.5"
                    strokeDasharray="7 4"
                  />
                  {/* Sun Orb */}
                  <circle
                    cx={Math.min(595, Math.max(290, rayStartX))}
                    cy={Math.max(32, Math.min(240, rayStartY))}
                    r="14"
                    fill={activeSeasonData.color}
                  />
                  <text
                    x={Math.min(595, Math.max(290, rayStartX))}
                    y={Math.max(58, Math.min(266, rayStartY + 26))}
                    textAnchor="middle"
                    fontSize="10"
                    fill="#3f3f46"
                    fontFamily="monospace"
                    fontWeight="700"
                  >
                    {activeSeasonData.label} ({activeSeasonData.effectiveAlt}°)
                  </text>

                  {/* Hood Depth Dimension Callout */}
                  <line x1={wallX} y1={hoodY - 24} x2={hoodTipX} y2={hoodY - 24} stroke="#b45309" strokeWidth="1.5" />
                  <line x1={wallX} y1={hoodY - 29} x2={wallX} y2={hoodY - 19} stroke="#b45309" strokeWidth="1.5" />
                  <line x1={hoodTipX} y1={hoodY - 29} x2={hoodTipX} y2={hoodY - 19} stroke="#b45309" strokeWidth="1.5" />
                  <text
                    x={(wallX + hoodTipX) / 2}
                    y={hoodY - 30}
                    textAnchor="middle"
                    fontSize="11"
                    fill="#b45309"
                    fontFamily="monospace"
                    fontWeight="700"
                  >
                    DEPTH: {calc.activeDepth} mm
                  </text>

                  {/* Sill Height Dimension Callout */}
                  <line x1="25" y1={winBottomY} x2="25" y2={groundY} stroke="#52525b" strokeWidth="1.2" />
                  <text
                    x="18"
                    y={(winBottomY + groundY) / 2}
                    textAnchor="middle"
                    fontSize="9.5"
                    fill="#52525b"
                    fontFamily="monospace"
                    transform={`rotate(-90 18 ${(winBottomY + groundY) / 2})`}
                  >
                    SILL: {sillHeightMm}mm
                  </text>

                  {/* Window Height Dimension Callout */}
                  <line x1="138" y1={winTopY} x2="138" y2={winBottomY} stroke="#1d4ed8" strokeWidth="1.2" />
                  <text
                    x="130"
                    y={(winTopY + winBottomY) / 2}
                    textAnchor="middle"
                    fontSize="9.5"
                    fill="#1d4ed8"
                    fontFamily="monospace"
                    fontWeight="700"
                    transform={`rotate(-90 130 ${(winTopY + winBottomY) / 2})`}
                  >
                    WIN: {windowHeightMm}mm
                  </text>

                  {/* Status Readout Box */}
                  <rect x="425" y="255" width="195" height="54" rx="8" fill="#ffffff" stroke="#d4d4d8" />
                  <text x="438" y="275" fontSize="10" fill="#71717a" fontFamily="monospace">
                    GLASS SHADED ({season.toUpperCase()}):
                  </text>
                  <text x="438" y="297" fontSize="16" fill="#18181b" fontFamily="monospace" fontWeight="700">
                    {activeSeasonData.pct}% shaded · {100 - activeSeasonData.pct}% lit
                  </text>
                </svg>
              </div>

              <div className="grid grid-cols-3 gap-3 text-xs text-center pt-1">
                <div className="rounded-lg bg-zinc-50 border border-zinc-200 p-2.5">
                  <div className="text-zinc-500">Summer Peak Noon</div>
                  <div className="font-mono font-bold text-zinc-900 mt-0.5">{calc.summerNoonAlt}° alt</div>
                </div>
                <div className="rounded-lg bg-zinc-50 border border-zinc-200 p-2.5">
                  <div className="text-zinc-500">Equinox Noon</div>
                  <div className="font-mono font-bold text-zinc-900 mt-0.5">{calc.equinoxNoonAlt}° alt</div>
                </div>
                <div className="rounded-lg bg-zinc-50 border border-zinc-200 p-2.5">
                  <div className="text-zinc-500">Winter Solstice Noon</div>
                  <div className="font-mono font-bold text-zinc-900 mt-0.5">{calc.winterNoonAlt}° alt</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Feedback Pill */}
      <Link
        href="/#sun-calc"
        className="no-print fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-amber-600 text-white text-xs font-semibold shadow-xl hover:bg-amber-700 transition"
      >
        <MessageSquare className="w-4 h-4" />
        Comment on Sun Calculator
      </Link>
    </div>
  )
}

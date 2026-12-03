'use client'

import React, { useMemo, useState } from 'react'
import Link from 'next/link'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Compass,
  MapPin,
  ShieldCheck,
  Sparkles,
  Sun,
  Sunrise,
  Sunset,
  Wind,
} from 'lucide-react'
import {
  evaluateFullDaySideRecommendation,
  evaluateShadingAtTime,
  formatSolarHour,
  type FacingDir,
  type SeasonKey,
} from '@/domain/engineering/solar'

interface LocationPreset {
  id: string
  name: string
  state: string
  lat: number
  climateNote: string
}

const LOCATIONS: LocationPreset[] = [
  { id: 'perth', name: 'Perth Metro', state: 'WA', lat: -31.95, climateNote: 'Hot dry summer · Brutal low afternoon west sun' },
  { id: 'southwest', name: 'Margaret River / South West', state: 'WA', lat: -33.95, climateNote: 'Temperate coastal · High winter passive-solar value' },
  { id: 'geraldton', name: 'Geraldton / Mid West', state: 'WA', lat: -28.77, climateNote: 'High UV & coastal wind · Deep shading cuts AC load' },
  { id: 'pilbara', name: 'Karratha / Broome (North WA)', state: 'WA', lat: -19.5, climateNote: 'Tropical / Cyclonic C1–C2 · Year-round intense sun' },
  { id: 'sydney', name: 'Sydney', state: 'NSW', lat: -33.87, climateNote: 'Warm temperate · Strong north & west summer exposure' },
  { id: 'melbourne', name: 'Melbourne', state: 'VIC', lat: -37.81, climateNote: 'Cool temperate · Balance summer shade with winter sun' },
  { id: 'brisbane', name: 'Brisbane / Gold Coast', state: 'QLD', lat: -27.47, climateNote: 'Subtropical · Early eastern sun & intense summer heat' },
  { id: 'adelaide', name: 'Adelaide', state: 'SA', lat: -34.93, climateNote: 'Mediterranean · Intense dry afternoon heatwaves' },
]

const DIRECTIONS: { id: FacingDir; label: string; short: string; risk: string }[] = [
  { id: 'N', label: 'North (Best Passive Solar)', short: 'N', risk: 'Overhead noon sun + oblique early/late rays' },
  { id: 'NW', label: 'North-West (Hot Afternoon)', short: 'NW', risk: 'Low afternoon west sun · Side panel recommended' },
  { id: 'W', label: 'West (Harshest Sunset)', short: 'W', risk: 'Brutal low setting sun · Full side panels essential' },
  { id: 'SW', label: 'South-West (Late Sunset)', short: 'SW', risk: 'Late low summer sunset · West side panel helps' },
  { id: 'NE', label: 'North-East (Warm Morning)', short: 'NE', risk: 'Low rising east sun · East side panel helps' },
  { id: 'E', label: 'East (Low Sunrise)', short: 'E', risk: 'Low morning glare · Full side panels recommended' },
  { id: 'SE', label: 'South-East (Early Sunrise)', short: 'SE', risk: 'Early summer sunrise · East side panel helps' },
  { id: 'S', label: 'South (Weather & Style)', short: 'S', risk: 'Minimal direct heat · Rain & crisp architectural line' },
]

const SEASONS: { id: SeasonKey; label: string; date: string }[] = [
  { id: 'summer', label: 'Summer Peak', date: 'Dec 21' },
  { id: 'equinox', label: 'Spring / Autumn', date: 'Mar / Sep 21' },
  { id: 'winter', label: 'Winter Sun', date: 'Jun 21' },
]

const TIME_PRESETS = [
  { hour: 7.5, label: '7:30 AM', sub: 'Sunrise' },
  { hour: 9.5, label: '9:30 AM', sub: 'Morning' },
  { hour: 12.0, label: '12:00 PM', sub: 'Noon' },
  { hour: 15.5, label: '3:30 PM', sub: 'Hot West' },
  { hour: 17.0, label: '5:00 PM', sub: 'Sunset' },
]

function degToRad(d: number) {
  return (d * Math.PI) / 180
}

export default function SunCalculatorClient() {
  const [locationId, setLocationId] = useState('perth')
  const [facing, setFacing] = useState<FacingDir>('NW')
  const [storey, setStorey] = useState<1 | 2 | 3>(1)
  const [windowWidthMm, setWindowWidthMm] = useState(1800)
  const [windowHeightMm, setWindowHeightMm] = useState(1200)
  const [sillHeightMm, setSillHeightMm] = useState(900)
  const [headGapMm, setHeadGapMm] = useState(50)
  const [season, setSeason] = useState<SeasonKey>('summer')
  const [solarHour, setSolarHour] = useState(15.5) // 3:30 PM default so user immediately sees low-angle West sun & side-panel relief!
  const [showSidePanels, setShowSidePanels] = useState(true)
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
    const summerNoonAlt = Math.min(89, 90 - Math.abs(absLat - 23.44))
    const equinoxNoonAlt = 90 - absLat
    const winterNoonAlt = Math.max(15, 90 - absLat - 23.44)

    let designAlt = Math.min(76, Math.max(52, equinoxNoonAlt + 11))
    if (facing === 'NW' || facing === 'NE') designAlt = Math.min(64, Math.max(48, equinoxNoonAlt + 1))
    else if (facing === 'W' || facing === 'E') designAlt = Math.min(58, Math.max(44, equinoxNoonAlt - 6))
    else if (facing === 'SW' || facing === 'SE') designAlt = Math.min(62, Math.max(46, equinoxNoonAlt - 2))
    else if (facing === 'S') designAlt = 78

    const rawDepth = (windowHeightMm * 0.85 + headGapMm) / Math.tan(degToRad(designAlt))
    const idealClamped =
      facing === 'S'
        ? 250
        : Math.max(250, Math.min(650, Math.round(rawDepth / 50) * 50))

    const activeDepth = overrideDepthMm ?? idealClamped

    // Live exact solar altitude + azimuth + side-panel calculation at the selected Time of Day
    const live = evaluateShadingAtTime({
      latDeg: loc.lat,
      season,
      solarHour,
      facing,
      windowWidthMm,
      windowHeightMm,
      headGapMm,
      depthMm: activeDepth,
    })

    // Winter passive solar midday check
    const winterNoon = evaluateShadingAtTime({
      latDeg: loc.lat,
      season: 'winter',
      solarHour: 12,
      facing,
      windowWidthMm,
      windowHeightMm,
      headGapMm,
      depthMm: activeDepth,
    })

    // Full summer day scan (6:30 AM -> 5:30 PM) to recommend side panels automatically
    const fullDay = evaluateFullDaySideRecommendation({
      latDeg: loc.lat,
      facing,
      windowWidthMm,
      windowHeightMm,
      headGapMm,
      depthMm: activeDepth,
    })

    const hoodBottomFromGroundMm = sillHeightMm + windowHeightMm + headGapMm
    const headClearanceWarning = storey === 1 && sillHeightMm < 1500 && hoodBottomFromGroundMm < 2100
    const isUpperStorey = storey >= 2 || sillHeightMm >= 2700

    return {
      summerNoonAlt: Math.round(summerNoonAlt),
      equinoxNoonAlt: Math.round(equinoxNoonAlt),
      winterNoonAlt: Math.round(winterNoonAlt),
      recommendedDepth: idealClamped,
      activeDepth,
      live,
      winterSunAdmittedPct: Math.max(0, 100 - winterNoon.topOnlyShadePct),
      fullDay,
      hoodBottomFromGroundMm,
      headClearanceWarning,
      isUpperStorey,
    }
  }, [absLat, loc.lat, facing, windowWidthMm, windowHeightMm, sillHeightMm, headGapMm, overrideDepthMm, season, solarHour, storey])

  const displayedShadePct = showSidePanels
    ? calc.live.withSidePanelsShadePct
    : calc.live.topOnlyShadePct

  // ============================================================
  // SVG 1: SIDE CROSS-SECTION COORDINATES
  // ============================================================
  const groundY = 310
  const wallX = 148
  const floorBaseMm = storey === 1 ? 0 : storey === 2 ? 2900 : 5900
  const localSillAboveFloorMm = Math.max(200, sillHeightMm - floorBaseMm)
  const displayWallSpanMm = Math.max(2900, localSillAboveFloorMm + windowHeightMm + headGapMm + 600)
  const floorLineY = storey === 1 ? groundY : 265
  const pxPerMm = (floorLineY - 45) / displayWallSpanMm

  const winBottomY = floorLineY - localSillAboveFloorMm * pxPerMm
  const winTopY = floorLineY - (localSillAboveFloorMm + windowHeightMm) * pxPerMm
  const hoodY = floorLineY - (localSillAboveFloorMm + windowHeightMm + headGapMm) * pxPerMm
  const depthScale = Math.max(pxPerMm * 1.65, 0.21)
  const hoodDepthPx = Math.max(30, Math.min(180, calc.activeDepth * depthScale))
  const hoodTipX = wallX + hoodDepthPx

  const rayColor = season === 'summer' ? '#f59e0b' : season === 'equinox' ? '#fb923c' : '#38bdf8'
  const shadowHitY = calc.live.hitsWindow
    ? Math.min(floorLineY, hoodY + calc.live.verticalShadowDropMm * pxPerMm)
    : floorLineY
  const shadedWinEndY = Math.max(winTopY, Math.min(winBottomY, shadowHitY))
  const rayDx = hoodTipX - wallX
  const rayDy = shadowHitY - hoodY
  const rayLen = Math.hypot(rayDx, rayDy) || 1
  const rayStartX = hoodTipX + (rayDx / rayLen) * 165
  const rayStartY = hoodY - (rayDy / rayLen) * 165

  // ============================================================
  // SVG 2: TOP-DOWN PLAN VIEW (HORIZONTAL AZIMUTH & SIDE-PANEL SHADOW!)
  // Wall runs horizontally along y=190; exterior is ABOVE (y < 190).
  // Looking outward (upward), Left Side Panel is at x=winX1, Right Side Panel is at x=winX2.
  // Positive HSA = sun clockwise of wall normal (to the RIGHT in top-down view).
  // ============================================================
  const planWallY = 192
  const planCenterX = 290
  const planWinWpx = Math.max(120, Math.min(270, windowWidthMm * 0.12))
  const planX1 = planCenterX - planWinWpx / 2
  const planX2 = planCenterX + planWinWpx / 2
  const planDepthPx = Math.max(32, Math.min(115, calc.activeDepth * 0.165))
  const planHoodFrontY = planWallY - planDepthPx

  const hsaRad = degToRad(Math.max(-84, Math.min(84, calc.live.hsaDeg)))
  const sunDistPlan = 145
  const planSunX = planCenterX + Math.sin(hsaRad) * sunDistPlan
  const planSunY = planHoodFrontY - Math.cos(hsaRad) * Math.min(115, sunDistPlan * 0.72)

  // Horizontal shadow width cast across the window by the blocking side panel
  const horizShadowFrac = Math.min(1, calc.live.horizontalShadowWidthMm / Math.max(1, windowWidthMm))
  const horizShadowPx = horizShadowFrac * planWinWpx
  const blockingRightPanel = calc.live.hitsWindow && calc.live.hsaDeg > 5
  const blockingLeftPanel = calc.live.hitsWindow && calc.live.hsaDeg < -5

  return (
    <div className="min-h-screen bg-[#0b0c0e] text-[#f3f3f1]">
      {/* Unified Hoodee Obsidian Header */}
      <div className="no-print sticky top-0 z-50 bg-[#12151c]/95 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-12 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#b8643c]/25 text-[#f2c3aa] border border-[#d68c67]/40 font-semibold text-[10px] uppercase tracking-wider">
              <Sparkles className="w-3 h-3" />
              3D Solar &amp; Side-Panel Calculator
            </span>
            <span className="hidden sm:inline text-zinc-400">
              Time-of-Day Sun Altitude + Azimuth · Sunrise/Sunset Side-Panel Relief
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1 text-white hover:text-[#e69a74] font-semibold transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Hoodee
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Hero Header */}
        <div className="bg-[#14171d] border border-white/10 rounded-2xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1 max-w-3xl">
            <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.2em] text-[#e69a74]">
              <Sun className="w-4 h-4" />
              Australian Time-of-Day Solar &amp; Side-Panel Calculator
            </div>
            <h1 className="text-2xl sm:text-3xl font-light text-white tracking-tight">
              Find the right depth <span className="font-semibold">&amp; whether you need side panels.</span>
            </h1>
            <p className="text-xs sm:text-sm text-zinc-400">
              Drag the <strong className="text-zinc-200">Time of Day</strong> slider from sunrise to sunset to see how low East or West sun slips under a top-only hood — and how adding Hoodee side panels (<strong className="text-zinc-200">U-Hood, L-Hood, or B-Hood</strong>) blocks oblique heat gain.
            </p>
          </div>
          <a
            href="/prototype/index.html"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-5 py-3 rounded-lg bg-white text-[#0b0c0e] text-xs uppercase tracking-[0.12em] font-bold hover:bg-zinc-200 transition shrink-0"
          >
            Price {calc.activeDepth}mm Hood in 3D
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>

        {/* Main 2-Column Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* LEFT: Inputs (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            {/* Step 1: Location & Window Direction */}
            <div className="bg-[#14171d] border border-white/10 rounded-2xl p-5 space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#e69a74]" />
                  1. Australian Location
                </label>
                <select
                  value={locationId}
                  onChange={(e) => {
                    setLocationId(e.target.value)
                    setOverrideDepthMm(null)
                  }}
                  className="w-full px-3 py-2.5 rounded-lg border border-white/15 bg-[#0b0d12] text-sm font-medium text-white"
                >
                  {LOCATIONS.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name} ({l.state}) — {Math.abs(l.lat).toFixed(1)}°S
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-zinc-400">{loc.climateNote}</p>
              </div>

              <div className="space-y-2 pt-2 border-t border-white/10">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5 text-[#e69a74]" />
                  2. Which Direction Does the Window Face?
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {DIRECTIONS.map((d) => {
                    const active = facing === d.id
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => {
                          setFacing(d.id)
                          setOverrideDepthMm(null)
                          // Auto-jump time slider to peak sun hour for that direction so user sees instant impact!
                          if (d.id === 'E' || d.id === 'NE' || d.id === 'SE') setSolarHour(8.5)
                          else if (d.id === 'W' || d.id === 'NW' || d.id === 'SW') setSolarHour(16.0)
                          else setSolarHour(12.0)
                        }}
                        className={`p-2 rounded-lg border text-center transition ${
                          active
                            ? 'bg-white text-[#0b0c0e] border-white font-bold'
                            : 'bg-[#0b0d12] text-zinc-300 border-white/15 hover:border-white/40'
                        }`}
                      >
                        <div className="font-mono text-sm">{d.short}</div>
                      </button>
                    )
                  })}
                </div>
                <p className="text-[11px] text-[#f2c3aa]">
                  {DIRECTIONS.find((d) => d.id === facing)?.label} — {DIRECTIONS.find((d) => d.id === facing)?.risk}
                </p>
              </div>

              {/* Step 3: Time of Day & Season Control */}
              <div className="space-y-3 pt-2 border-t border-white/10">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#e69a74]" />
                    3. Time of Day (Sunrise → Sunset)
                  </label>
                  <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded bg-[#b8643c] text-white">
                    {formatSolarHour(solarHour)}
                  </span>
                </div>

                <input
                  type="range"
                  min={6.5}
                  max={17.5}
                  step={0.25}
                  value={solarHour}
                  onChange={(e) => setSolarHour(Number(e.target.value))}
                  className="w-full accent-[#e69a74]"
                />

                <div className="grid grid-cols-5 gap-1.5">
                  {TIME_PRESETS.map((tp) => {
                    const active = Math.abs(solarHour - tp.hour) < 0.2
                    return (
                      <button
                        key={tp.label}
                        type="button"
                        onClick={() => setSolarHour(tp.hour)}
                        className={`py-1.5 px-1 rounded border text-center transition ${
                          active
                            ? 'bg-[#b8643c] border-[#f2c3aa] text-white'
                            : 'bg-[#0b0d12] border-white/15 text-zinc-300 hover:border-white/40'
                        }`}
                      >
                        <div className="font-mono text-[10px] font-bold">{tp.label}</div>
                        <div className="text-[9px] opacity-80">{tp.sub}</div>
                      </button>
                    )
                  })}
                </div>

                <div className="grid grid-cols-3 gap-1.5 pt-1">
                  {SEASONS.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSeason(s.id)}
                      className={`py-1.5 px-2 rounded border text-[11px] font-semibold transition ${
                        season === s.id
                          ? 'bg-white text-[#0b0c0e] border-white'
                          : 'bg-[#0b0d12] text-zinc-300 border-white/15 hover:border-white/35'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Step 4: Window Dimensions & Storey */}
              <div className="space-y-3 pt-2 border-t border-white/10">
                <div className="text-xs font-bold uppercase tracking-wider text-zinc-300">
                  4. Window Size &amp; Building Storey
                </div>

                <div className="grid grid-cols-3 gap-1.5">
                  {([1, 2, 3] as const).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => handleStoreyChange(lvl)}
                      className={`py-1.5 px-2 rounded-lg border text-xs font-semibold transition ${
                        storey === lvl
                          ? 'bg-white text-[#0b0c0e] border-white'
                          : 'bg-[#0b0d12] text-zinc-300 border-white/15 hover:border-white/35'
                      }`}
                    >
                      {lvl === 1 ? 'Ground Floor' : lvl === 2 ? '2nd Storey' : '3rd Storey'}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-zinc-400">Window Width</span>
                      <span className="font-mono font-bold text-white">{windowWidthMm} mm</span>
                    </div>
                    <input
                      type="range"
                      min={600}
                      max={3600}
                      step={100}
                      value={windowWidthMm}
                      onChange={(e) => setWindowWidthMm(Number(e.target.value))}
                      className="w-full accent-white"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-zinc-400">Window Height</span>
                      <span className="font-mono font-bold text-white">{windowHeightMm} mm</span>
                    </div>
                    <input
                      type="range"
                      min={600}
                      max={2400}
                      step={100}
                      value={windowHeightMm}
                      onChange={(e) => {
                        setWindowHeightMm(Number(e.target.value))
                        setOverrideDepthMm(null)
                      }}
                      className="w-full accent-white"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-zinc-400">Hood Depth</span>
                      <span className="font-mono font-bold text-[#e69a74]">{calc.activeDepth} mm</span>
                    </div>
                    <input
                      type="range"
                      min={200}
                      max={650}
                      step={50}
                      value={calc.activeDepth}
                      onChange={(e) => setOverrideDepthMm(Number(e.target.value))}
                      className="w-full accent-[#e69a74]"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-zinc-400">Head Gap</span>
                      <span className="font-mono font-bold text-white">{headGapMm} mm</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={200}
                      step={25}
                      value={headGapMm}
                      onChange={(e) => setHeadGapMm(Number(e.target.value))}
                      className="w-full accent-white"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* SMART SIDE-PANEL & PROFILE RECOMMENDATION CARD */}
            <div className="rounded-2xl border border-[#d68c67]/50 bg-gradient-to-br from-[#231915] to-[#14171d] p-5 space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#e69a74] font-bold">
                    Smart Full-Day Hoodee Recommendation
                  </div>
                  <div className="text-xl font-bold text-white mt-0.5">
                    {calc.fullDay.recommendedProfile}
                  </div>
                </div>
                <span className="text-[10px] font-mono font-bold px-2.5 py-1 rounded bg-[#b8643c] text-white shrink-0">
                  {calc.fullDay.recommendedSideBadge}
                </span>
              </div>

              <p className="text-xs text-zinc-200 leading-relaxed">
                {calc.fullDay.sideRecommendationHeadline}
              </p>

              {/* Top-Only vs Side-Panels Live Comparison at Selected Time */}
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-black/40 border border-white/10 p-2.5">
                  <div className="text-[10px] text-zinc-400 uppercase">Top-Only (J)</div>
                  <div className="text-lg font-mono font-bold text-zinc-200 mt-0.5">
                    {calc.live.topOnlyShadePct}%
                  </div>
                </div>
                <div className="rounded-xl bg-emerald-950/60 border border-emerald-500/40 p-2.5">
                  <div className="text-[10px] text-emerald-300 uppercase">With Side Panels</div>
                  <div className="text-lg font-mono font-bold text-emerald-300 mt-0.5">
                    {calc.live.withSidePanelsShadePct}%
                  </div>
                </div>
                <div className="rounded-xl bg-[#b8643c]/25 border border-[#d68c67]/50 p-2.5">
                  <div className="text-[10px] text-[#f2c3aa] uppercase">Side-Panel Gain</div>
                  <div className="text-lg font-mono font-bold text-[#f2c3aa] mt-0.5">
                    +{calc.live.sidePanelBonusPct}%
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10 text-[11px] text-zinc-300">
                <span className="inline-flex items-center gap-1">
                  <Sunrise className="w-3.5 h-3.5 text-amber-400" />
                  Peak AM side gain: <strong>+{calc.fullDay.peakMorningBonus}%</strong> ({formatSolarHour(calc.fullDay.peakMorningHour)})
                </span>
                <span className="inline-flex items-center gap-1">
                  <Sunset className="w-3.5 h-3.5 text-orange-400" />
                  Peak PM side gain: <strong>+{calc.fullDay.peakAfternoonBonus}%</strong> ({formatSolarHour(calc.fullDay.peakAfternoonHour)})
                </span>
              </div>

              {calc.headClearanceWarning && (
                <div className="rounded-lg bg-amber-500/15 border border-amber-400/40 p-2.5 text-[11px] text-amber-200 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>Head clearance below 2,100mm ({calc.hoodBottomFromGroundMm}mm) — verify walkway clearance.</span>
                </div>
              )}
              {calc.isUpperStorey && (
                <div className="rounded-lg bg-sky-500/15 border border-sky-400/40 p-2.5 text-[11px] text-sky-200 flex items-start gap-2">
                  <Wind className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>Upper storey ({storey === 2 ? '2nd' : '3rd'} floor): 5mm marine aluminium (N3) recommended for depths &gt;400mm.</span>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT: DUAL LIVE ARCHITECTURAL DIAGRAMS (7 cols) */}
          <div className="lg:col-span-7 space-y-5">
            {/* DIAGRAM 1: TOP-DOWN PLAN VIEW — HORIZONTAL SUN AZIMUTH & SIDE-PANEL RELIEF! */}
            <div className="bg-[#14171d] border border-white/10 rounded-2xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#e69a74] font-bold">
                    Top-Down Plan View · Sunrise / Sunset Side-Panel Relief
                  </div>
                  <h2 className="text-base font-bold text-white">
                    {calc.live.hitsWindow
                      ? `Sun at ${calc.live.timeLabel} (${calc.live.solar.altitudeDeg}° alt · ${calc.live.solar.azimuthDeg}° ${calc.live.solar.compassLabel})`
                      : `Sun at ${calc.live.timeLabel} — Naturally Shaded Behind Wall`}
                  </h2>
                </div>

                {/* Live Side Panel Comparison Toggle */}
                <div className="inline-flex rounded-lg border border-white/15 bg-[#0b0d12] p-0.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setShowSidePanels(true)}
                    className={`px-3 py-1 rounded-md font-semibold transition ${
                      showSidePanels ? 'bg-[#b8643c] text-white' : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    With Side Panels (U / L / B)
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowSidePanels(false)}
                    className={`px-3 py-1 rounded-md font-semibold transition ${
                      !showSidePanels ? 'bg-white text-[#0b0c0e]' : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    Top Only (J-Hood)
                  </button>
                </div>
              </div>

              <div className="rounded-xl bg-[#f8f9fb] border border-zinc-200 p-3 overflow-hidden">
                <svg viewBox="0 0 580 250" className="w-full h-auto" role="img" aria-label="Top-down architectural plan view showing side panel sun shadow">
                  <rect x="0" y="0" width="580" height="250" fill="#f8f9fb" />

                  {/* Exterior / Interior labels */}
                  <text x="16" y="22" fontSize="10" fill="#71717a" fontFamily="monospace" fontWeight="700">
                    EXTERIOR · WINDOW FACING {facing} ({calc.live.activeCompassSide !== 'None' && showSidePanels ? `ACTIVE: ${calc.live.activeCompassSide.toUpperCase()}` : 'PLAN VIEW'})
                  </text>
                  <text x="16" y="236" fontSize="10" fill="#71717a" fontFamily="monospace">
                    INTERIOR ROOM (BELOW WALL)
                  </text>

                  {/* Building Wall */}
                  <rect x="40" y={planWallY} width="500" height="22" fill="#d4d4d8" stroke="#52525b" strokeWidth="1.5" />

                  {/* Window Glass Opening */}
                  <rect x={planX1} y={planWallY + 2} width={planWinWpx} height="14" fill="#93c5fd" stroke="#1d4ed8" strokeWidth="1.5" />

                  {/* Hood Top Projection Outline (dashed overhead) */}
                  <rect
                    x={planX1}
                    y={planHoodFrontY}
                    width={planWinWpx}
                    height={planDepthPx}
                    fill="#18181b"
                    fillOpacity="0.06"
                    stroke="#52525b"
                    strokeWidth="1.2"
                    strokeDasharray="5 3"
                  />

                  {/* Side Panels (U / L / B Hood) */}
                  {showSidePanels && (
                    <>
                      {/* Left Side Panel (looking out) */}
                      <rect
                        x={planX1 - 5}
                        y={planHoodFrontY}
                        width="6"
                        height={planDepthPx + 2}
                        fill={blockingLeftPanel ? '#b8643c' : '#18181b'}
                      />
                      {/* Right Side Panel (looking out) */}
                      <rect
                        x={planX2 - 1}
                        y={planHoodFrontY}
                        width="6"
                        height={planDepthPx + 2}
                        fill={blockingRightPanel ? '#b8643c' : '#18181b'}
                      />
                    </>
                  )}

                  {/* Horizontal Shadow Cast Across Glass by Active Side Panel! */}
                  {showSidePanels && blockingRightPanel && horizShadowPx > 2 && (
                    <polygon
                      points={`${planX2},${planHoodFrontY} ${planX2},${planWallY} ${Math.max(planX1, planX2 - horizShadowPx)},${planWallY}`}
                      fill="#0f172a"
                      fillOpacity="0.30"
                    />
                  )}
                  {showSidePanels && blockingLeftPanel && horizShadowPx > 2 && (
                    <polygon
                      points={`${planX1},${planHoodFrontY} ${planX1},${planWallY} ${Math.min(planX2, planX1 + horizShadowPx)},${planWallY}`}
                      fill="#0f172a"
                      fillOpacity="0.30"
                    />
                  )}

                  {/* Highlighted Shaded Glass Portion from Side Panel */}
                  {showSidePanels && blockingRightPanel && horizShadowPx > 2 && (
                    <rect
                      x={Math.max(planX1, planX2 - horizShadowPx)}
                      y={planWallY + 2}
                      width={Math.min(planWinWpx, horizShadowPx)}
                      height="14"
                      fill="#1e293b"
                      fillOpacity="0.72"
                    />
                  )}
                  {showSidePanels && blockingLeftPanel && horizShadowPx > 2 && (
                    <rect
                      x={planX1}
                      y={planWallY + 2}
                      width={Math.min(planWinWpx, horizShadowPx)}
                      height="14"
                      fill="#1e293b"
                      fillOpacity="0.72"
                    />
                  )}

                  {/* Live Sun Orb & Azimuth Rays */}
                  {calc.live.hitsWindow && (
                    <>
                      <line
                        x1={planSunX}
                        y1={Math.max(26, planSunY)}
                        x2={blockingRightPanel ? Math.max(planX1, planX2 - horizShadowPx) : blockingLeftPanel ? Math.min(planX2, planX1 + horizShadowPx) : planCenterX}
                        y2={planWallY}
                        stroke={rayColor}
                        strokeWidth="2.4"
                        strokeDasharray="6 4"
                      />
                      <circle cx={Math.max(36, Math.min(544, planSunX))} cy={Math.max(28, planSunY)} r="13" fill={rayColor} />
                      <text
                        x={Math.max(52, Math.min(528, planSunX))}
                        y={Math.max(54, planSunY + 26)}
                        textAnchor="middle"
                        fontSize="10"
                        fill="#18181b"
                        fontFamily="monospace"
                        fontWeight="700"
                      >
                        {calc.live.timeLabel} ({calc.live.solar.compassLabel})
                      </text>
                    </>
                  )}

                  {/* Side Panel Callout Badge */}
                  {showSidePanels && calc.live.sidePanelBonusPct > 0 && (
                    <g>
                      <rect x="365" y="10" width="202" height="36" rx="6" fill="#18181b" />
                      <text x="376" y="25" fontSize="9.5" fill="#f2c3aa" fontFamily="monospace" fontWeight="700">
                        SIDE PANEL BLOCKING LOW SUN
                      </text>
                      <text x="376" y="39" fontSize="10" fill="#ffffff" fontFamily="monospace" fontWeight="700">
                        +{calc.live.sidePanelBonusPct}% EXTRA SHADE ({calc.live.horizontalShadowWidthMm}mm)
                      </text>
                    </g>
                  )}

                  {/* Window Width Label */}
                  <text x={planCenterX} y={planWallY + 34} textAnchor="middle" fontSize="10" fill="#1d4ed8" fontFamily="monospace" fontWeight="700">
                    WINDOW WIDTH: {windowWidthMm} mm · COMBINED SHADE: {displayedShadePct}%
                  </text>
                </svg>
              </div>
            </div>

            {/* DIAGRAM 2: SIDE CROSS-SECTION VIEW (VERTICAL SUN ALTITUDE & TOP PROJECTION) */}
            <div className="bg-[#14171d] border border-white/10 rounded-2xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-zinc-400 font-bold">
                    Side Cross-Section View · Vertical Sun Altitude ({calc.live.solar.altitudeDeg}°)
                  </div>
                  <h2 className="text-base font-bold text-white">
                    Top Projection ({calc.activeDepth}mm) &amp; Vertical Shadow Drop
                  </h2>
                </div>
                <span className="text-[11px] font-mono px-2.5 py-1 rounded bg-white/10 text-zinc-200">
                  Winter Noon Sun In: {calc.winterSunAdmittedPct}%
                </span>
              </div>

              <div className="rounded-xl bg-[#f8f9fb] border border-zinc-200 p-3 overflow-hidden">
                <svg viewBox="0 0 600 330" className="w-full h-auto" role="img" aria-label="Side elevation cross-section showing vertical sun ray and hood shadow">
                  <rect x="0" y="0" width="600" height="330" fill="#f8f9fb" />

                  {/* Ground / Floor Slab */}
                  <line x1="20" y1={groundY} x2="580" y2={groundY} stroke="#52525b" strokeWidth="2" />
                  <rect x="75" y="34" width="73" height={groundY - 34} fill="#e4e4e7" stroke="#71717a" strokeWidth="1.5" />
                  <text x="111" y="54" textAnchor="middle" fontSize="9.5" fill="#52525b" fontFamily="monospace" fontWeight="700">
                    WALL
                  </text>

                  {storey > 1 && (
                    <g>
                      <rect x="75" y={floorLineY} width="73" height="8" fill="#52525b" />
                      <text x="158" y={floorLineY + 14} fontSize="9.5" fill="#52525b" fontFamily="monospace" fontWeight="700">
                        {storey === 2 ? '2ND STOREY SLAB (~2.9m)' : '3RD STOREY SLAB (~5.9m)'}
                      </text>
                    </g>
                  )}

                  {/* Window Glazing */}
                  <rect
                    x={wallX - 10}
                    y={winTopY}
                    width="12"
                    height={Math.max(10, winBottomY - winTopY)}
                    fill="#93c5fd"
                    stroke="#1e3a8a"
                    strokeWidth="1.5"
                  />

                  {/* Shaded Vertical Glass */}
                  {shadedWinEndY > winTopY && (
                    <rect
                      x={wallX - 10}
                      y={winTopY}
                      width="12"
                      height={shadedWinEndY - winTopY}
                      fill="#1e293b"
                      fillOpacity="0.65"
                    />
                  )}

                  {/* Vertical Shadow Zone */}
                  {calc.live.hitsWindow && (
                    <polygon
                      points={`${wallX},${hoodY + 6} ${hoodTipX},${hoodY + 6} ${wallX},${shadowHitY}`}
                      fill="#0f172a"
                      fillOpacity="0.16"
                    />
                  )}

                  {/* Hoodee Projecting Shroud */}
                  <polygon
                    points={`${wallX},${hoodY} ${hoodTipX},${hoodY + 4} ${hoodTipX},${hoodY + 11} ${wallX},${hoodY + 7}`}
                    fill="#18181b"
                  />
                  <rect x={wallX} y={hoodY - 14} width="5" height="16" fill="#18181b" />

                  {/* Sun Ray */}
                  {calc.live.hitsWindow && (
                    <>
                      <line
                        x1={rayStartX}
                        y1={rayStartY}
                        x2={wallX}
                        y2={shadowHitY}
                        stroke={rayColor}
                        strokeWidth="2.5"
                        strokeDasharray="7 4"
                      />
                      <circle cx={Math.min(565, Math.max(270, rayStartX))} cy={Math.max(30, Math.min(220, rayStartY))} r="13" fill={rayColor} />
                      <text
                        x={Math.min(565, Math.max(270, rayStartX))}
                        y={Math.max(54, Math.min(246, rayStartY + 25))}
                        textAnchor="middle"
                        fontSize="10"
                        fill="#3f3f46"
                        fontFamily="monospace"
                        fontWeight="700"
                      >
                        VSA {calc.live.vsaDeg}° · ALT {calc.live.solar.altitudeDeg}°
                      </text>
                    </>
                  )}

                  {/* Depth Callout */}
                  <line x1={wallX} y1={hoodY - 22} x2={hoodTipX} y2={hoodY - 22} stroke="#9a4d2e" strokeWidth="1.5" />
                  <text x={(wallX + hoodTipX) / 2} y={hoodY - 28} textAnchor="middle" fontSize="11" fill="#9a4d2e" fontFamily="monospace" fontWeight="700">
                    DEPTH: {calc.activeDepth} mm
                  </text>

                  {/* Status Readout Box */}
                  <rect x="370" y="242" width="212" height="54" rx="8" fill="#18181b" />
                  <text x="384" y="261" fontSize="9.5" fill="#e69a74" fontFamily="monospace" fontWeight="700">
                    TOTAL SHADE @ {calc.live.timeLabel}
                  </text>
                  <text x="384" y="283" fontSize="14.5" fill="#ffffff" fontFamily="monospace" fontWeight="700">
                    {displayedShadePct}% shaded {showSidePanels ? '(w/ Sides)' : '(Top Only)'}
                  </text>
                </svg>
              </div>

              <div className="grid grid-cols-3 gap-3 text-xs text-center">
                <div className="rounded-lg bg-[#0b0d12] border border-white/10 p-2.5">
                  <div className="text-zinc-400">Summer Noon</div>
                  <div className="font-mono font-bold text-white mt-0.5">{calc.summerNoonAlt}° alt</div>
                </div>
                <div className="rounded-lg bg-[#0b0d12] border border-white/10 p-2.5">
                  <div className="text-zinc-400">Equinox Noon</div>
                  <div className="font-mono font-bold text-white mt-0.5">{calc.equinoxNoonAlt}° alt</div>
                </div>
                <div className="rounded-lg bg-[#0b0d12] border border-white/10 p-2.5">
                  <div className="text-zinc-400">Winter Noon</div>
                  <div className="font-mono font-bold text-white mt-0.5">{calc.winterNoonAlt}° alt</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Action Bar */}
        <div className="rounded-2xl border border-white/10 bg-[#14171d] p-5 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-2 text-zinc-300">
            <ShieldCheck className="w-4 h-4 text-[#e69a74]" />
            <span>
              Calculations use true Southern Hemisphere solar altitude &amp; azimuth ({Math.abs(loc.lat).toFixed(2)}°S) for {loc.name}.
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
              <CheckCircle2 className="w-4 h-4" /> Recommended: {calc.fullDay.recommendedProfile}
            </span>
            <a
              href="/prototype/index.html"
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2 rounded-lg bg-[#b8643c] text-white font-semibold hover:bg-[#9f512c] transition"
            >
              Configure in 3D →
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}

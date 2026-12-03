export type FacingDir = 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW'
export type SeasonKey = 'summer' | 'equinox' | 'winter'

export interface SolarPosition {
  altitudeDeg: number
  azimuthDeg: number // 0=N, 90=E, 180=S, 270=W
  compassLabel: string
}

export interface HourlyShadingResult {
  hour: number
  timeLabel: string
  solar: SolarPosition
  hitsWindow: boolean
  /** Signed horizontal incidence angle relative to wall normal (-90..+90). Positive = sun clockwise of facing direction */
  hsaDeg: number
  vsaDeg: number
  topOnlyShadePct: number
  withSidePanelsShadePct: number
  sidePanelBonusPct: number
  activeSide: 'none' | 'left-looking-out' | 'right-looking-out'
  activeCompassSide: 'None' | 'East Side Panel' | 'West Side Panel' | 'North Side Panel' | 'South Side Panel'
  verticalShadowDropMm: number
  horizontalShadowWidthMm: number
}

export const FACING_AZIMUTH: Record<FacingDir, number> = {
  N: 0,
  NE: 45,
  E: 90,
  SE: 135,
  S: 180,
  SW: 225,
  W: 270,
  NW: 315,
}

export const SEASON_DECLINATION: Record<SeasonKey, number> = {
  summer: -23.44,
  equinox: 0,
  winter: 23.44,
}

function degToRad(d: number) {
  return (d * Math.PI) / 180
}

function radToDeg(r: number) {
  return (r * 180) / Math.PI
}

export function formatSolarHour(hour: number): string {
  const hWhole = Math.floor(hour)
  const mins = Math.round((hour - hWhole) * 60)
  const ampm = hWhole >= 12 ? 'PM' : 'AM'
  const h12 = hWhole % 12 === 0 ? 12 : hWhole % 12
  return `${h12}:${mins.toString().padStart(2, '0')} ${ampm}`
}

function azimuthToCompass(az: number): string {
  const dirs = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW']
  return dirs[Math.round(((az % 360) + 360) % 360 / 22.5) % 16]
}

/**
 * Computes true Southern Hemisphere solar altitude & azimuth at a given latitude, season declination, and solar hour.
 */
export function computeSolarPosition(latDeg: number, declDeg: number, solarHour: number): SolarPosition {
  const phi = degToRad(latDeg)
  const delta = degToRad(declDeg)
  const H = degToRad((solarHour - 12) * 15)

  const sinAlt = Math.sin(phi) * Math.sin(delta) + Math.cos(phi) * Math.cos(delta) * Math.cos(H)
  const altDeg = radToDeg(Math.asin(Math.max(-1, Math.min(1, sinAlt))))

  // East & North unit components of sun vector
  const east = -Math.cos(delta) * Math.sin(H)
  const north = Math.cos(phi) * Math.sin(delta) - Math.sin(phi) * Math.cos(delta) * Math.cos(H)
  const azDeg = (radToDeg(Math.atan2(east, north)) + 360) % 360

  return {
    altitudeDeg: Math.round(altDeg * 10) / 10,
    azimuthDeg: Math.round(azDeg * 10) / 10,
    compassLabel: azimuthToCompass(azDeg),
  }
}

function compassSideName(wallAz: number, sideDir: 'left-looking-out' | 'right-looking-out'): HourlyShadingResult['activeCompassSide'] {
  // Looking outward along wallAz: right side panel is at wallAz + 90°, left side panel is at wallAz - 90°
  const panelAz = ((wallAz + (sideDir === 'right-looking-out' ? 90 : -90)) + 360) % 360
  if (panelAz >= 45 && panelAz < 135) return 'East Side Panel'
  if (panelAz >= 225 && panelAz < 315) return 'West Side Panel'
  if (panelAz >= 315 || panelAz < 45) return 'North Side Panel'
  return 'South Side Panel'
}

/**
 * Evaluates exact 2D glass shading at a specific solar hour, comparing:
 *   1) Top-Only Hood (J-Hood) using Vertical Shadow Angle (VSA)
 *   2) Hood with Side Panels (U / L / B-Hood) adding Horizontal Shadow Angle (HSA) relief
 */
export function evaluateShadingAtTime(params: {
  latDeg: number
  season: SeasonKey
  solarHour: number
  facing: FacingDir
  windowWidthMm: number
  windowHeightMm: number
  headGapMm: number
  depthMm: number
}): HourlyShadingResult {
  const { latDeg, season, solarHour, facing, windowWidthMm, windowHeightMm, headGapMm, depthMm } = params
  const solar = computeSolarPosition(latDeg, SEASON_DECLINATION[season], solarHour)
  const wallAz = FACING_AZIMUTH[facing]

  // Signed angular difference in [-180, +180]
  let diff = ((solar.azimuthDeg - wallAz + 540) % 360) - 180
  if (diff < -180) diff += 360

  const hitsWindow = solar.altitudeDeg > 2 && Math.abs(diff) < 88

  if (!hitsWindow) {
    return {
      hour: solarHour,
      timeLabel: formatSolarHour(solarHour),
      solar,
      hitsWindow: false,
      hsaDeg: Math.round(diff),
      vsaDeg: 90,
      topOnlyShadePct: 100,
      withSidePanelsShadePct: 100,
      sidePanelBonusPct: 0,
      activeSide: 'none',
      activeCompassSide: 'None',
      verticalShadowDropMm: windowHeightMm + headGapMm,
      horizontalShadowWidthMm: 0,
    }
  }

  const cosHsa = Math.max(0.05, Math.cos(degToRad(Math.abs(diff))))
  const tanVsa = Math.tan(degToRad(solar.altitudeDeg)) / cosHsa
  const vsaDeg = Math.min(89, Math.round(radToDeg(Math.atan(tanVsa))))

  const verticalShadowDropMm = Math.max(0, Math.round(depthMm * tanVsa))
  const shadedH = Math.max(0, Math.min(windowHeightMm, verticalShadowDropMm - headGapMm))
  const fTop = shadedH / Math.max(1, windowHeightMm)

  const tanHsa = Math.tan(degToRad(Math.min(84, Math.abs(diff))))
  const horizontalShadowWidthMm = Math.max(0, Math.round(depthMm * tanHsa))
  const shadedW = Math.max(0, Math.min(windowWidthMm, horizontalShadowWidthMm))
  const fSide = shadedW / Math.max(1, windowWidthMm)

  // Combined 2D rectangle coverage: 1 - (unshaded height fraction * unshaded width fraction)
  const topOnlyShadePct = Math.round(fTop * 100)
  const withSidePanelsShadePct = Math.round((1 - (1 - fTop) * (1 - fSide)) * 100)
  const sidePanelBonusPct = Math.max(0, withSidePanelsShadePct - topOnlyShadePct)

  const activeSide: HourlyShadingResult['activeSide'] =
    Math.abs(diff) < 10 ? 'none' : diff > 0 ? 'right-looking-out' : 'left-looking-out'

  return {
    hour: solarHour,
    timeLabel: formatSolarHour(solarHour),
    solar,
    hitsWindow: true,
    hsaDeg: Math.round(diff),
    vsaDeg,
    topOnlyShadePct,
    withSidePanelsShadePct,
    sidePanelBonusPct,
    activeSide,
    activeCompassSide: activeSide === 'none' ? 'None' : compassSideName(wallAz, activeSide),
    verticalShadowDropMm,
    horizontalShadowWidthMm,
  }
}

/**
 * Sweeps the entire summer day (6:30 AM -> 5:30 PM) to see if rising East or setting West low-angle sun
 * significantly benefits from side panels, returning a smart Hoodee profile recommendation.
 */
export function evaluateFullDaySideRecommendation(params: {
  latDeg: number
  facing: FacingDir
  windowWidthMm: number
  windowHeightMm: number
  headGapMm: number
  depthMm: number
}) {
  const samples: HourlyShadingResult[] = []
  for (let h = 6.5; h <= 17.5; h += 0.5) {
    samples.push(
      evaluateShadingAtTime({
        ...params,
        season: 'summer',
        solarHour: h,
      })
    )
  }

  let peakMorningBonus = 0
  let peakMorningHour = 8.5
  let peakAfternoonBonus = 0
  let peakAfternoonHour = 16.0
  let leftSideNeeded = false
  let rightSideNeeded = false

  for (const s of samples) {
    if (!s.hitsWindow) continue
    if (s.hour < 11.5 && s.sidePanelBonusPct > peakMorningBonus) {
      peakMorningBonus = s.sidePanelBonusPct
      peakMorningHour = s.hour
    }
    if (s.hour > 12.5 && s.sidePanelBonusPct > peakAfternoonBonus) {
      peakAfternoonBonus = s.sidePanelBonusPct
      peakAfternoonHour = s.hour
    }
    if (s.sidePanelBonusPct >= 12) {
      if (s.activeSide === 'left-looking-out') leftSideNeeded = true
      if (s.activeSide === 'right-looking-out') rightSideNeeded = true
    }
  }

  const maxSideBonusPct = Math.max(peakMorningBonus, peakAfternoonBonus)
  const needsBothSides =
    (leftSideNeeded && rightSideNeeded) || params.facing === 'W' || params.facing === 'E'

  let recommendedProfile = 'J-Hood (Top Blade) or Compact U-Hood'
  let sideRecommendationHeadline = 'Overhead sun dominates — Top Hood handles midday heat cleanly.'
  let recommendedSideBadge: 'Both Sides (U / B-Hood)' | 'West Side Panel (L / U-Hood)' | 'East Side Panel (L / U-Hood)' | 'Top Only Optional (J-Hood)' =
    'Top Only Optional (J-Hood)'

  if (params.facing === 'W' || params.facing === 'SW') {
    recommendedProfile = 'U-Hood (3-Sided) or B-Hood (4-Sided Full Box)'
    recommendedSideBadge = 'Both Sides (U / B-Hood)'
    sideRecommendationHeadline = `Setting West sun drops low in the afternoon — side panels add up to +${maxSideBonusPct}% extra glass shade around ${formatSolarHour(peakAfternoonHour)}.`
  } else if (params.facing === 'E' || params.facing === 'SE') {
    recommendedProfile = 'U-Hood (3-Sided) or B-Hood (4-Sided Full Box)'
    recommendedSideBadge = 'Both Sides (U / B-Hood)'
    sideRecommendationHeadline = `Rising East sun hits at low morning angles — side panels add up to +${maxSideBonusPct}% extra relief around ${formatSolarHour(peakMorningHour)}.`
  } else if (needsBothSides && maxSideBonusPct >= 15) {
    recommendedProfile = 'U-Hood (3-Sided) or R-Hood (Chamfered Sides)'
    recommendedSideBadge = 'Both Sides (U / B-Hood)'
    sideRecommendationHeadline = `Oblique morning & afternoon sun slips under a top-only hood — adding both side panels boosts shade by up to +${maxSideBonusPct}%.`
  } else if (peakAfternoonBonus >= 12 && peakAfternoonBonus >= peakMorningBonus) {
    recommendedProfile = 'L-Hood (Top + West Side Panel) or U-Hood'
    recommendedSideBadge = 'West Side Panel (L / U-Hood)'
    sideRecommendationHeadline = `Low afternoon setting sun strikes obliquely around ${formatSolarHour(peakAfternoonHour)} — a West side panel adds +${peakAfternoonBonus}% extra relief.`
  } else if (peakMorningBonus >= 12) {
    recommendedProfile = 'L-Hood (Top + East Side Panel) or U-Hood'
    recommendedSideBadge = 'East Side Panel (L / U-Hood)'
    sideRecommendationHeadline = `Low morning rising sun strikes obliquely around ${formatSolarHour(peakMorningHour)} — an East side panel adds +${peakMorningBonus}% extra relief.`
  }

  return {
    samples,
    peakMorningBonus,
    peakMorningHour,
    peakAfternoonBonus,
    peakAfternoonHour,
    maxSideBonusPct,
    recommendedProfile,
    recommendedSideBadge,
    sideRecommendationHeadline,
  }
}

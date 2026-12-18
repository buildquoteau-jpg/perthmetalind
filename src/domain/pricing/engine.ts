import type { HoodWindowSpec, PricingFormulaConfig } from '../types'

export type HoodProfileId = 'U' | 'B' | 'L' | 'J' | 'R'
export type FrontEdgeType = 'fold40' | 'no-fold'
export type FlangeType = 'toe-out' | 'toe-in'

export const DEFAULT_PRICING_CONFIG: PricingFormulaConfig = {
  base3mm: 245,
  area3mm: 390,
  base5mm: 330,
  area5mm: 525,
  premMultPct: 18,
  blade6mmSurchargePct: 30,
  joinCost: 110,
  gussetCost: 45,
  shopDrawingsDays: '2–3 Days',
  fabricationWeeks: '2 Weeks',
  powderCoatWeeks: '1–2 Weeks',
}

export interface WindowCalculationResult {
  thicknessMm: 3 | 5 | 6
  windClass: 'N2' | 'N3'
  effDepth: number
  isTapered: boolean
  panelCount: number
  backToBackJoins: number
  totalGussets: number
  weightKg: number
  fabUnitAud: number
  finishUnitAud: number
  hardwareUnitAud: number
  unitPriceExGstAud: number
  lineSubtotalExGstAud: number
}

export function calculateWindowPrice(params: {
  win: HoodWindowSpec
  profile: HoodProfileId
  orientation?: 'open-bottom' | 'open-left' | 'open-right' | 'top-left' | 'top-right'
  frontEdge: FrontEdgeType
  isPremiumFinish: boolean
  config?: PricingFormulaConfig
}): WindowCalculationResult {
  const { win, profile, orientation = 'open-bottom', frontEdge, isPremiumFinish } = params
  const f = params.config || DEFAULT_PRICING_CONFIG
  const isNoFold = frontEdge === 'no-fold'
  const maxD = isNoFold ? 450 : 750
  const clamp = (v: number | undefined) => Math.max(100, Math.min(maxD, Number(v) || 350))

  const baseD = clamp(win.depth)
  const dTL = win.taperEnabled ? clamp(win.dTL ?? baseD) : baseD
  const dTR = win.taperEnabled ? clamp(win.dTR ?? baseD) : baseD
  const dBL = win.taperEnabled ? clamp(win.dBL ?? baseD) : profile === 'R' ? Math.max(100, Math.round(baseD * 0.25)) : baseD
  const dBR = win.taperEnabled ? clamp(win.dBR ?? baseD) : profile === 'R' ? Math.max(100, Math.round(baseD * 0.25)) : baseD

  const hasBottom = profile === 'B' || (profile === 'U' && (orientation === 'open-left' || orientation === 'open-right'))
  const hasLeft =
    profile === 'B' ||
    (profile === 'U' && orientation !== 'open-left') ||
    (profile === 'L' && orientation === 'top-left') ||
    profile === 'R'
  const hasRight =
    profile === 'B' ||
    (profile === 'U' && orientation !== 'open-right') ||
    (profile === 'L' && orientation === 'top-right') ||
    profile === 'R'

  const activeCorners = [dTL, dTR]
  if (hasLeft) activeCorners.push(dBL)
  if (hasRight) activeCorners.push(dBR)
  const effDepth = Math.max(...activeCorners)
  const minDepth = Math.min(...activeCorners)
  const isTapered = Boolean(win.taperEnabled) && effDepth !== minDepth

  const thicknessMm: 3 | 5 | 6 = isNoFold ? 6 : effDepth > 400 ? 5 : 3
  const windClass: 'N2' | 'N3' = thicknessMm >= 5 ? 'N3' : 'N2'
  const effHoodH = profile === 'B' ? win.winH : profile === 'J' ? (isNoFold ? 6 : 40) : win.hoodH

  const panelSpecs: { len: number; maxD: number }[] = [{ len: win.hoodW, maxD: Math.max(dTL, dTR) }]
  if (hasBottom) panelSpecs.push({ len: win.hoodW, maxD: Math.max(dBL, dBR) })
  if (hasLeft) panelSpecs.push({ len: effHoodH, maxD: Math.max(dTL, dBL) })
  if (hasRight) panelSpecs.push({ len: effHoodH, maxD: Math.max(dTR, dBR) })

  let backToBackJoins = 0
  let totalGussets = 0
  let panelCostSum = 0
  let totalAreaM2 = 0
  const baseRate = thicknessMm >= 5 ? f.base5mm : f.base3mm
  const areaRate = thicknessMm >= 5 ? f.area5mm : f.area3mm

  for (const p of panelSpecs) {
    const subPanels = Math.max(1, Math.ceil(p.len / 2000))
    if (subPanels > 1) backToBackJoins += subPanels - 1
    totalGussets += Math.max(1, Math.floor(p.len / 1200))
    const blankM = (p.maxD + (isNoFold ? 70 : 110)) / 1000
    const areaM2 = (p.len / 1000) * blankM
    totalAreaM2 += areaM2
    panelCostSum += baseRate * (subPanels > 1 ? 1 + (subPanels - 1) * 0.45 : 1) + areaM2 * areaRate
  }

  if (isNoFold) {
    panelCostSum = panelCostSum * (1 + f.blade6mmSurchargePct / 100)
  }

  const kgPerM2 = thicknessMm === 6 ? 16.2 : thicknessMm === 5 ? 13.4 : 8.04
  const weightKg = Math.round(totalAreaM2 * kgPerM2 * 10) / 10
  const fabUnitAud = Math.round(panelCostSum)
  const finishUnitAud = isPremiumFinish ? Math.round(fabUnitAud * (f.premMultPct / 100)) : 0
  const hardwareUnitAud = backToBackJoins * f.joinCost + totalGussets * f.gussetCost
  const unitPriceExGstAud = fabUnitAud + finishUnitAud + hardwareUnitAud
  const qty = Math.max(1, Math.round(win.qty || 1))

  return {
    thicknessMm,
    windClass,
    effDepth,
    isTapered,
    panelCount: panelSpecs.length,
    backToBackJoins,
    totalGussets,
    weightKg,
    fabUnitAud,
    finishUnitAud,
    hardwareUnitAud,
    unitPriceExGstAud,
    lineSubtotalExGstAud: unitPriceExGstAud * qty,
  }
}

export function estimateAustraliaFreightExGst(
  totalWeightKg: number,
  postcode?: string,
  options?: { freightMode?: 'deliver' | 'pickup'; residentialTailgate?: boolean }
): {
  label: string
  costAud: number
} {
  if (options?.freightMode === 'pickup') {
    return { label: 'Pickup — 19A Shields Cres, Booragoon WA ($0)', costAud: 0 }
  }
  const pc = String(postcode || '6154').trim()
  const skids = Math.max(1, Math.ceil(totalWeightKg / 140))
  const tailgateAud = options?.residentialTailgate ? 65 : 0
  const tailgateSuffix = tailgateAud > 0 ? ' + Tailgate' : ''
  // WA Metro (6000–6199)
  if (/^6[01]\d\d$/.test(pc)) {
    return {
      label: `Perth Metro Delivery (${skids} flat-pack skid${skids > 1 ? 's' : ''} · Booragoon WA${tailgateSuffix})`,
      costAud: skids * 120 + tailgateAud,
    }
  }
  // Regional WA (6200–6999)
  if (/^6[2-9]\d\d$/.test(pc)) {
    return {
      label: `Regional WA Flat-Pack Freight (${skids} skid${skids > 1 ? 's' : ''}${tailgateSuffix})`,
      costAud: skids * 240 + tailgateAud,
    }
  }
  // Interstate Capital & Major Cities (NSW, VIC, QLD, SA, ACT, TAS, NT)
  return {
    label: `Australia-Wide Flat-Pack Freight (${skids} skid${skids > 1 ? 's' : ''} · Insured${tailgateSuffix})`,
    costAud: skids * 310 + tailgateAud,
  }
}

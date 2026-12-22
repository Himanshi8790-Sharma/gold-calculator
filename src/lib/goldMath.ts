/**
 * Centralized, framework-free gold calculation engine.
 * Zero external dependencies and zero path aliases so it can run directly
 * in Next.js, browsers, and Node.js native test runner (node --test).
 */

export const GRAMS_PER_TROY_OUNCE = 31.1034768
export const GRAMS_PER_PENNYWEIGHT = GRAMS_PER_TROY_OUNCE / 20 // 1.55517384
export const GRAMS_PER_GRAIN = GRAMS_PER_TROY_OUNCE / 480 // 0.06479891
export const GRAMS_PER_KILOGRAM = 1000

export const STANDARD_KARATS = [12, 14, 16, 18, 22, 24] as const
export type StandardKarat = (typeof STANDARD_KARATS)[number]

export const FINENESS_PRESETS = [
  { id: 'f585', label: '14K 585', fineness: 585, percentLabel: '58.50%' },
  { id: 'f999', label: '999 Fine', fineness: 999, percentLabel: '99.90%' },
  { id: 'f9999', label: '999.9 Fine', fineness: 999.9, percentLabel: '99.99%' },
] as const

export function formatPurityPercent(percent: number): string {
  if (!Number.isFinite(percent)) return '0%'
  return `${Number(percent.toFixed(3))}%`
}

export const UNIT_FACTORS = {
  g: 1,
  'oz t': GRAMS_PER_TROY_OUNCE,
  dwt: GRAMS_PER_PENNYWEIGHT,
  gr: GRAMS_PER_GRAIN,
  kg: GRAMS_PER_KILOGRAM,
} as const

export type WeightUnit = keyof typeof UNIT_FACTORS

export type PurityInput =
  | { mode: 'karat'; karat: number }
  | { mode: 'fineness'; fineness: number }

export type ChargeMode = 'fixed' | 'percent' | 'per_gram'
export type DealerAdjustMode = 'none' | 'fixed' | 'percent'

export interface MeltValueParams {
  grossWeight: number
  unit: WeightUnit
  deductionWeight?: number
  deductionUnit?: WeightUnit
  purity: PurityInput
  spotUsdPerOzt: number
  fxRate: number
}

export interface MeltValueResult {
  valid: boolean
  error?: string
  grossGrams: number
  deductionGrams: number
  netGrams: number
  purityFraction: number
  purityPercent: number
  fineGoldGrams: number
  fineGoldOzt: number
  spotPerOzt: number
  spotPerGram24K: number
  ratePerGram: number
  ratePerOzt: number
  meltValue: number
}

export interface BuyEstimateParams extends MeltValueParams {
  makingMode?: ChargeMode
  makingValue?: number
  additionalFees?: number
  dealerMode?: DealerAdjustMode
  dealerValue?: number
  taxPercent?: number
}

export interface BuyEstimateResult extends MeltValueResult {
  makingCharge: number
  additionalFees: number
  dealerAdjustment: number
  subtotal: number
  taxPercent: number
  taxAmount: number
  finalTotal: number
  spreadAmount: number
  spreadPercent: number
  warnings: string[]
}

export interface SellEstimateParams extends MeltValueParams {
  deductionMode?: 'percent' | 'fixed'
  deductionValue?: number
  additionalFees?: number
}

export interface SellEstimateResult extends MeltValueResult {
  deductionMode: 'percent' | 'fixed'
  deductionValue: number
  dealerDeduction: number
  additionalFees: number
  estimatedPayout: number
  payoutPercentOfMelt: number
  warnings: string[]
}

export interface ScrapPayoutParams extends MeltValueParams {
  payoutPercent: number
  refiningMode?: 'fixed' | 'percent'
  refiningValue?: number
}

export interface ScrapPayoutResult extends MeltValueResult {
  payoutPercent: number
  offerBeforeFees: number
  refiningFee: number
  estimatedPayout: number
  dealerSpread: number
  effectivePayoutPercent: number
  warnings: string[]
}

export interface BudgetParams {
  budget: number
  unit: WeightUnit
  purity: PurityInput
  spotUsdPerOzt: number
  fxRate: number
  makingMode?: ChargeMode
  makingValue?: number
  dealerMode?: DealerAdjustMode
  dealerValue?: number
  taxPercent?: number
}

export interface BudgetResult {
  valid: boolean
  feasible: boolean
  message?: string
  budget: number
  purityFraction: number
  purityPercent: number
  spotPerOzt: number
  spotPerGram24K: number
  ratePerGram: number
  maxAlloyGrams: number
  maxAlloyInUnit: number
  maxFineGoldGrams: number
  maxFineGoldOzt: number
  meltValue: number
  makingCharge: number
  dealerAdjustment: number
  subtotal: number
  taxAmount: number
  totalUsed: number
}

export interface MultiItemInput {
  id: string
  label: string
  grossWeight: number
  unit: WeightUnit
  deductionWeight?: number
  deductionUnit?: WeightUnit
  purity: PurityInput
  quantity?: number
}

export interface MultiItemRowResult extends MeltValueResult {
  id: string
  label: string
  quantity: number
  lineGrossGrams: number
  lineNetGrams: number
  lineFineGoldGrams: number
  lineFineGoldOzt: number
  lineMeltValue: number
}

export interface MultiItemLotOptions {
  mode: 'melt' | 'sell' | 'buy'
  payoutPercent?: number
  refiningFee?: number
  dealerPercent?: number
  taxPercent?: number
}

export interface MultiItemLotResult {
  rows: MultiItemRowResult[]
  validCount: number
  invalidCount: number
  totalGrossGrams: number
  totalDeductionGrams: number
  totalNetGrams: number
  totalFineGoldGrams: number
  totalFineGoldOzt: number
  totalMeltValue: number
  adjustmentAmount: number
  refiningFee: number
  subtotal: number
  taxAmount: number
  finalTotal: number
  effectivePercentOfMelt: number
  warnings: string[]
}

export interface UsCoinEstimateParams {
  fineGoldOzPerCoin: number
  grossWeightGramsPerCoin: number
  quantity: number
  spotUsdPerOzt: number
  fxRate: number
  tradeMode: 'buy' | 'sell'
  premiumMode: DealerAdjustMode
  premiumValue?: number
  taxPercent?: number
}

export interface UsCoinEstimateResult {
  valid: boolean
  error?: string
  quantity: number
  fineGoldOzt: number
  fineGoldGrams: number
  grossWeightGrams: number
  grossWeightOzt: number
  spotPerOzt: number
  meltValue: number
  meltPerCoin: number
  dealerAdjustment: number
  subtotal: number
  taxPercent: number
  taxAmount: number
  total: number
  pricePerCoin: number
  spreadAmount: number
  spreadPercent: number
  warnings: string[]
}

export function toFiniteNumber(value: number | string | undefined, fallback = 0): number {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : fallback
  }
  if (typeof value === 'string') {
    const trimmed = value.trim()
    if (!trimmed) return fallback
    const parsed = Number(trimmed)
    return Number.isFinite(parsed) ? parsed : fallback
  }
  return fallback
}

export function roundTo(value: number, decimals = 2): number {
  if (!Number.isFinite(value)) return 0
  const factor = 10 ** decimals
  const rounded = Math.round((value + Number.EPSILON) * factor) / factor
  return Object.is(rounded, -0) ? 0 : rounded
}

export function convertWeightToGrams(weight: number, unit: WeightUnit): number {
  if (!Number.isFinite(weight)) return 0
  return weight * UNIT_FACTORS[unit]
}

export function convertGramsToUnit(grams: number, unit: WeightUnit): number {
  if (!Number.isFinite(grams)) return 0
  return grams / UNIT_FACTORS[unit]
}

export function resolvePurityFraction(purity: PurityInput): number {
  if (purity.mode === 'karat') {
    if (!Number.isFinite(purity.karat) || purity.karat <= 0) return 0
    return Math.min(1, purity.karat / 24)
  }
  if (!Number.isFinite(purity.fineness) || purity.fineness <= 0) return 0
  return Math.min(1, purity.fineness / 1000)
}

export function getPurityPercent(purity: PurityInput): number {
  return resolvePurityFraction(purity) * 100
}

export function calculateSpotPerOzt(usdPricePerOzt: number, fxRate: number): number {
  if (!Number.isFinite(usdPricePerOzt) || !Number.isFinite(fxRate)) return 0
  return Math.max(0, usdPricePerOzt) * Math.max(0, fxRate)
}

export function calculateSpotPerGram24K(usdPricePerOzt: number, fxRate: number): number {
  return calculateSpotPerOzt(usdPricePerOzt, fxRate) / GRAMS_PER_TROY_OUNCE
}

export function calculateRatePerGram(
  usdPricePerOzt: number,
  fxRate: number,
  purity: PurityInput
): number {
  return calculateSpotPerGram24K(usdPricePerOzt, fxRate) * resolvePurityFraction(purity)
}

export function calculateChargeAmount(
  mode: ChargeMode,
  value: number,
  meltValue: number,
  netGrams: number
): number {
  const safeValue = Number.isFinite(value) && value > 0 ? value : 0
  if (mode === 'fixed') return safeValue
  if (mode === 'percent') return meltValue * (safeValue / 100)
  return netGrams * safeValue
}

function emptyMeltResult(error: string): MeltValueResult {
  return {
    valid: false,
    error,
    grossGrams: 0,
    deductionGrams: 0,
    netGrams: 0,
    purityFraction: 0,
    purityPercent: 0,
    fineGoldGrams: 0,
    fineGoldOzt: 0,
    spotPerOzt: 0,
    spotPerGram24K: 0,
    ratePerGram: 0,
    ratePerOzt: 0,
    meltValue: 0,
  }
}

export function calculateMeltValue(params: MeltValueParams): MeltValueResult {
  const {
    grossWeight,
    unit,
    deductionWeight = 0,
    deductionUnit = unit,
    purity,
    spotUsdPerOzt,
    fxRate,
  } = params

  if (!Number.isFinite(grossWeight) || grossWeight <= 0) {
    return emptyMeltResult('Enter a gold weight greater than 0.')
  }
  if (!Number.isFinite(deductionWeight) || deductionWeight < 0) {
    return emptyMeltResult('Non-gold deduction cannot be negative.')
  }
  if (!Number.isFinite(spotUsdPerOzt) || spotUsdPerOzt <= 0 || !Number.isFinite(fxRate) || fxRate <= 0) {
    return emptyMeltResult('Market gold rate or exchange rate is invalid.')
  }

  const maxPurity = purity.mode === 'karat' ? 24 : 1000
  const rawPurity = purity.mode === 'karat' ? purity.karat : purity.fineness
  if (!Number.isFinite(rawPurity) || rawPurity <= 0 || rawPurity > maxPurity) {
    return emptyMeltResult(
      purity.mode === 'karat'
        ? 'Enter a karat purity between 0.1 and 24.'
        : 'Enter a fineness between 1 and 1000.'
    )
  }

  const grossGrams = convertWeightToGrams(grossWeight, unit)
  const deductionGrams = convertWeightToGrams(deductionWeight, deductionUnit)
  if (!Number.isFinite(grossGrams) || !Number.isFinite(deductionGrams)) {
    return emptyMeltResult('Entered weight is too large to calculate safely.')
  }
  if (deductionGrams >= grossGrams) {
    return emptyMeltResult('Non-gold deduction must be less than gross weight.')
  }

  const netGrams = grossGrams - deductionGrams
  const purityFraction = resolvePurityFraction(purity)
  const purityPercent = purityFraction * 100
  const fineGoldGrams = netGrams * purityFraction
  const fineGoldOzt = fineGoldGrams / GRAMS_PER_TROY_OUNCE
  const spotPerOzt = calculateSpotPerOzt(spotUsdPerOzt, fxRate)
  const spotPerGram24K = spotPerOzt / GRAMS_PER_TROY_OUNCE
  const ratePerGram = spotPerGram24K * purityFraction
  const ratePerOzt = spotPerOzt * purityFraction
  const meltValue = fineGoldGrams * spotPerGram24K

  if (
    !Number.isFinite(spotPerOzt) ||
    !Number.isFinite(fineGoldGrams) ||
    !Number.isFinite(meltValue)
  ) {
    return emptyMeltResult('Calculation overflowed. Enter a smaller weight or rate.')
  }

  return {
    valid: true,
    grossGrams,
    deductionGrams,
    netGrams,
    purityFraction,
    purityPercent,
    fineGoldGrams,
    fineGoldOzt,
    spotPerOzt,
    spotPerGram24K,
    ratePerGram,
    ratePerOzt,
    meltValue,
  }
}

export function calculateBuyEstimate(params: BuyEstimateParams): BuyEstimateResult {
  const {
    makingMode = 'fixed',
    makingValue = 0,
    additionalFees = 0,
    dealerMode = 'none',
    dealerValue = 0,
    taxPercent = 0,
  } = params

  const melt = calculateMeltValue(params)
  const safeTax = Number.isFinite(taxPercent) && taxPercent >= 0 ? Math.min(100, taxPercent) : 0
  if (!melt.valid) {
    return {
      ...melt,
      makingCharge: 0,
      additionalFees: 0,
      dealerAdjustment: 0,
      subtotal: 0,
      taxPercent: safeTax,
      taxAmount: 0,
      finalTotal: 0,
      spreadAmount: 0,
      spreadPercent: 0,
      warnings: [],
    }
  }

  const warnings: string[] = []
  if (!Number.isFinite(makingValue) || makingValue < 0) {
    warnings.push('Negative making charges were treated as 0.')
  }
  if (!Number.isFinite(additionalFees) || additionalFees < 0) {
    warnings.push('Negative additional fees were treated as 0.')
  }
  if (taxPercent < 0 || taxPercent > 100) {
    warnings.push('Sales tax percentage was clamped between 0% and 100%.')
  }

  const makingCharge = calculateChargeAmount(makingMode, makingValue, melt.meltValue, melt.netGrams)
  const safeAdditionalFees =
    Number.isFinite(additionalFees) && additionalFees > 0 ? additionalFees : 0

  let dealerAdjustment = 0
  if (dealerMode === 'fixed') {
    dealerAdjustment = Number.isFinite(dealerValue) ? dealerValue : 0
  } else if (dealerMode === 'percent') {
    const safePct = Number.isFinite(dealerValue) ? dealerValue : 0
    dealerAdjustment = melt.meltValue * (safePct / 100)
  }

  const rawSubtotal = melt.meltValue + makingCharge + safeAdditionalFees + dealerAdjustment
  if (rawSubtotal < 0) {
    warnings.push('Dealer discount exceeds gold value; subtotal was clamped to 0.')
  }
  const subtotal = Math.max(0, rawSubtotal)
  const taxAmount = subtotal * (safeTax / 100)
  const finalTotal = subtotal + taxAmount
  if (!Number.isFinite(finalTotal) || !Number.isFinite(taxAmount)) {
    return {
      ...melt,
      valid: false,
      error: 'Calculation overflowed. Enter smaller fee or weight values.',
      makingCharge: 0,
      additionalFees: 0,
      dealerAdjustment: 0,
      subtotal: 0,
      taxPercent: safeTax,
      taxAmount: 0,
      finalTotal: 0,
      spreadAmount: 0,
      spreadPercent: 0,
      warnings,
    }
  }
  const spreadAmount = finalTotal - melt.meltValue
  const spreadPercent = melt.meltValue > 0 ? (spreadAmount / melt.meltValue) * 100 : 0

  return {
    ...melt,
    makingCharge,
    additionalFees: safeAdditionalFees,
    dealerAdjustment,
    subtotal,
    taxPercent: safeTax,
    taxAmount,
    finalTotal,
    spreadAmount,
    spreadPercent,
    warnings,
  }
}

export function calculateSellEstimate(params: SellEstimateParams): SellEstimateResult {
  const {
    deductionMode = 'percent',
    deductionValue = 0,
    additionalFees = 0,
  } = params

  const melt = calculateMeltValue(params)
  const safeDeductionVal =
    Number.isFinite(deductionValue) && deductionValue > 0 ? deductionValue : 0
  const safeFees =
    Number.isFinite(additionalFees) && additionalFees > 0 ? additionalFees : 0

  if (!melt.valid) {
    return {
      ...melt,
      deductionMode,
      deductionValue: safeDeductionVal,
      dealerDeduction: 0,
      additionalFees: safeFees,
      estimatedPayout: 0,
      payoutPercentOfMelt: 0,
      warnings: [],
    }
  }

  const warnings: string[] = []
  if (!Number.isFinite(deductionValue) || deductionValue < 0) {
    warnings.push('Negative dealer deduction was treated as 0.')
  }
  if (!Number.isFinite(additionalFees) || additionalFees < 0) {
    warnings.push('Negative additional fees were treated as 0.')
  }

  const dealerDeduction =
    deductionMode === 'percent'
      ? melt.meltValue * (safeDeductionVal / 100)
      : safeDeductionVal

  const rawPayout = melt.meltValue - dealerDeduction - safeFees
  if (!Number.isFinite(dealerDeduction) || !Number.isFinite(rawPayout)) {
    return {
      ...melt,
      valid: false,
      error: 'Calculation overflowed. Enter smaller deduction or fee values.',
      deductionMode,
      deductionValue: safeDeductionVal,
      dealerDeduction: 0,
      additionalFees: 0,
      estimatedPayout: 0,
      payoutPercentOfMelt: 0,
      warnings,
    }
  }

  if (rawPayout < 0) {
    warnings.push(
      'Dealer deduction and additional fees exceed gold value; estimated payout is clamped to 0.'
    )
  }

  const estimatedPayout = Math.max(0, rawPayout)
  const payoutPercentOfMelt =
    melt.meltValue > 0 ? (estimatedPayout / melt.meltValue) * 100 : 0

  return {
    ...melt,
    deductionMode,
    deductionValue: safeDeductionVal,
    dealerDeduction,
    additionalFees: safeFees,
    estimatedPayout,
    payoutPercentOfMelt,
    warnings,
  }
}

export function calculateScrapPayout(params: ScrapPayoutParams): ScrapPayoutResult {
  const { payoutPercent, refiningMode = 'fixed', refiningValue = 0 } = params
  const melt = calculateMeltValue(params)
  const safePayoutPct = Number.isFinite(payoutPercent) && payoutPercent >= 0 ? payoutPercent : 0

  if (!melt.valid) {
    return {
      ...melt,
      payoutPercent: safePayoutPct,
      offerBeforeFees: 0,
      refiningFee: 0,
      estimatedPayout: 0,
      dealerSpread: 0,
      effectivePayoutPercent: 0,
      warnings: [],
    }
  }

  const warnings: string[] = []
  if (safePayoutPct > 100) {
    warnings.push('Payout percentage exceeds 100% of melt value (rare outside collector pieces).')
  }
  if (!Number.isFinite(refiningValue) || refiningValue < 0) {
    warnings.push('Negative refining fee was treated as 0.')
  }

  const safeRefiningValue = Number.isFinite(refiningValue) && refiningValue > 0 ? refiningValue : 0
  const offerBeforeFees = melt.meltValue * (safePayoutPct / 100)
  const refiningFee =
    refiningMode === 'percent'
      ? melt.meltValue * (safeRefiningValue / 100)
      : safeRefiningValue

  if (refiningFee > offerBeforeFees) {
    warnings.push('Refining fee exceeds the dealer offer; estimated payout is clamped to 0.')
  }

  const estimatedPayout = Math.max(0, offerBeforeFees - refiningFee)
  const dealerSpread = melt.meltValue - estimatedPayout
  const effectivePayoutPercent =
    melt.meltValue > 0 ? (estimatedPayout / melt.meltValue) * 100 : 0

  return {
    ...melt,
    payoutPercent: safePayoutPct,
    offerBeforeFees,
    refiningFee,
    estimatedPayout,
    dealerSpread,
    effectivePayoutPercent,
    warnings,
  }
}

export function calculateByBudget(params: BudgetParams): BudgetResult {
  const {
    budget,
    unit,
    purity,
    spotUsdPerOzt,
    fxRate,
    makingMode = 'fixed',
    makingValue = 0,
    dealerMode = 'none',
    dealerValue = 0,
    taxPercent = 0,
  } = params

  const invalid = (message: string): BudgetResult => ({
    valid: false,
    feasible: false,
    message,
    budget: Number.isFinite(budget) ? budget : 0,
    purityFraction: 0,
    purityPercent: 0,
    spotPerOzt: 0,
    spotPerGram24K: 0,
    ratePerGram: 0,
    maxAlloyGrams: 0,
    maxAlloyInUnit: 0,
    maxFineGoldGrams: 0,
    maxFineGoldOzt: 0,
    meltValue: 0,
    makingCharge: 0,
    dealerAdjustment: 0,
    subtotal: 0,
    taxAmount: 0,
    totalUsed: 0,
  })

  if (!Number.isFinite(budget) || budget <= 0) {
    return invalid('Enter a budget greater than 0.')
  }
  if (!Number.isFinite(spotUsdPerOzt) || spotUsdPerOzt <= 0 || !Number.isFinite(fxRate) || fxRate <= 0) {
    return invalid('Market gold rate or exchange rate is invalid.')
  }

  const maxPurity = purity.mode === 'karat' ? 24 : 1000
  const rawPurity = purity.mode === 'karat' ? purity.karat : purity.fineness
  if (!Number.isFinite(rawPurity) || rawPurity <= 0 || rawPurity > maxPurity) {
    return invalid(
      purity.mode === 'karat'
        ? 'Enter a karat purity between 0.1 and 24.'
        : 'Enter a fineness between 1 and 1000.'
    )
  }

  const safeTax = Number.isFinite(taxPercent) && taxPercent >= 0 ? Math.min(100, taxPercent) : 0
  const purityFraction = resolvePurityFraction(purity)
  const purityPercent = purityFraction * 100
  const spotPerOzt = calculateSpotPerOzt(spotUsdPerOzt, fxRate)
  const spotPerGram24K = spotPerOzt / GRAMS_PER_TROY_OUNCE
  const ratePerGram = spotPerGram24K * purityFraction

  const safeMaking = Number.isFinite(makingValue) && makingValue > 0 ? makingValue : 0
  const safeDealer = Number.isFinite(dealerValue) ? dealerValue : 0

  const flatMaking = makingMode === 'fixed' ? safeMaking : 0
  const pctMaking = makingMode === 'percent' ? safeMaking / 100 : 0
  const perGramMaking = makingMode === 'per_gram' ? safeMaking : 0

  const flatDealer = dealerMode === 'fixed' ? safeDealer : 0
  const pctDealer = dealerMode === 'percent' ? safeDealer / 100 : 0

  const preTaxBudget = budget / (1 + safeTax / 100)
  const flatFees = flatMaking + flatDealer
  const costPerAlloyGram = ratePerGram * (1 + pctMaking + pctDealer) + perGramMaking

  if (costPerAlloyGram <= 0) {
    return invalid('Combined discount leaves no positive price per gram.')
  }

  const availableForGold = preTaxBudget - flatFees
  if (availableForGold <= 0) {
    return {
      valid: true,
      feasible: false,
      message: 'Your budget does not cover the fixed fees and sales tax.',
      budget,
      purityFraction,
      purityPercent,
      spotPerOzt,
      spotPerGram24K,
      ratePerGram,
      maxAlloyGrams: 0,
      maxAlloyInUnit: 0,
      maxFineGoldGrams: 0,
      maxFineGoldOzt: 0,
      meltValue: 0,
      makingCharge: flatMaking,
      dealerAdjustment: flatDealer,
      subtotal: Math.max(0, flatFees),
      taxAmount: Math.max(0, flatFees) * (safeTax / 100),
      totalUsed: 0,
    }
  }

  const maxAlloyGrams = availableForGold / costPerAlloyGram
  const maxAlloyInUnit = convertGramsToUnit(maxAlloyGrams, unit)
  const maxFineGoldGrams = maxAlloyGrams * purityFraction
  const maxFineGoldOzt = maxFineGoldGrams / GRAMS_PER_TROY_OUNCE

  const meltValue = maxAlloyGrams * ratePerGram
  const makingCharge = calculateChargeAmount(makingMode, safeMaking, meltValue, maxAlloyGrams)
  const dealerAdjustment =
    dealerMode === 'fixed'
      ? flatDealer
      : dealerMode === 'percent'
        ? meltValue * pctDealer
        : 0
  const subtotal = Math.max(0, meltValue + makingCharge + dealerAdjustment)
  const taxAmount = subtotal * (safeTax / 100)
  const totalUsed = subtotal + taxAmount

  return {
    valid: true,
    feasible: true,
    budget,
    purityFraction,
    purityPercent,
    spotPerOzt,
    spotPerGram24K,
    ratePerGram,
    maxAlloyGrams,
    maxAlloyInUnit,
    maxFineGoldGrams,
    maxFineGoldOzt,
    meltValue,
    makingCharge,
    dealerAdjustment,
    subtotal,
    taxAmount,
    totalUsed,
  }
}

export function calculateMultiItemLot(
  items: MultiItemInput[],
  spotUsdPerOzt: number,
  fxRate: number,
  options: MultiItemLotOptions
): MultiItemLotResult {
  const rows: MultiItemRowResult[] = items.map((item) => {
    const rawQty = item.quantity ?? 1
    const validQty = Number.isFinite(rawQty) && Number.isInteger(rawQty) && rawQty >= 1
    const qty = validQty ? rawQty : 0
    const base = !validQty
      ? emptyMeltResult('Quantity must be a whole number of at least 1.')
      : calculateMeltValue({
          grossWeight: item.grossWeight,
          unit: item.unit,
          deductionWeight: item.deductionWeight,
          deductionUnit: item.deductionUnit,
          purity: item.purity,
          spotUsdPerOzt,
          fxRate,
        })

    return {
      ...base,
      id: item.id,
      label: item.label,
      quantity: qty,
      lineGrossGrams: base.valid ? base.grossGrams * qty : 0,
      lineNetGrams: base.valid ? base.netGrams * qty : 0,
      lineFineGoldGrams: base.valid ? base.fineGoldGrams * qty : 0,
      lineFineGoldOzt: base.valid ? base.fineGoldOzt * qty : 0,
      lineMeltValue: base.valid ? base.meltValue * qty : 0,
    }
  })

  const validRows = rows.filter((r) => r.valid)
  const totalGrossGrams = validRows.reduce((sum, r) => sum + r.lineGrossGrams, 0)
  const totalDeductionGrams = validRows.reduce(
    (sum, r) => sum + r.deductionGrams * r.quantity,
    0
  )
  const totalNetGrams = validRows.reduce((sum, r) => sum + r.lineNetGrams, 0)
  const totalFineGoldGrams = validRows.reduce((sum, r) => sum + r.lineFineGoldGrams, 0)
  const totalFineGoldOzt = validRows.reduce((sum, r) => sum + r.lineFineGoldOzt, 0)
  const totalMeltValue = validRows.reduce((sum, r) => sum + r.lineMeltValue, 0)

  const warnings: string[] = []
  let adjustmentAmount = 0
  let refiningFee = 0
  let subtotal = totalMeltValue
  let taxAmount = 0
  let finalTotal = totalMeltValue

  if (options.mode === 'sell') {
    const payoutPct =
      Number.isFinite(options.payoutPercent) && (options.payoutPercent ?? 0) >= 0
        ? options.payoutPercent ?? 100
        : 0
    const offerBeforeFees = totalMeltValue * (payoutPct / 100)
    adjustmentAmount = offerBeforeFees - totalMeltValue
    refiningFee =
      Number.isFinite(options.refiningFee) && (options.refiningFee ?? 0) > 0
        ? options.refiningFee ?? 0
        : 0
    if (refiningFee > offerBeforeFees && totalMeltValue > 0) {
      warnings.push('Refining fee exceeds total offer; payout was clamped to 0.')
    }
    subtotal = Math.max(0, offerBeforeFees - refiningFee)
    finalTotal = subtotal
  } else if (options.mode === 'buy') {
    const dealerPct = Number.isFinite(options.dealerPercent) ? options.dealerPercent ?? 0 : 0
    const taxPct =
      Number.isFinite(options.taxPercent) && (options.taxPercent ?? 0) >= 0
        ? Math.min(100, options.taxPercent ?? 0)
        : 0
    adjustmentAmount = totalMeltValue * (dealerPct / 100)
    subtotal = Math.max(0, totalMeltValue + adjustmentAmount)
    taxAmount = subtotal * (taxPct / 100)
    finalTotal = subtotal + taxAmount
  }

  const effectivePercentOfMelt =
    totalMeltValue > 0 ? (finalTotal / totalMeltValue) * 100 : 0

  return {
    rows,
    validCount: validRows.length,
    invalidCount: rows.length - validRows.length,
    totalGrossGrams,
    totalDeductionGrams,
    totalNetGrams,
    totalFineGoldGrams,
    totalFineGoldOzt,
    totalMeltValue,
    adjustmentAmount,
    refiningFee,
    subtotal,
    taxAmount,
    finalTotal,
    effectivePercentOfMelt,
    warnings,
  }
}

export function calculateUsCoinEstimate(params: UsCoinEstimateParams): UsCoinEstimateResult {
  const {
    fineGoldOzPerCoin,
    grossWeightGramsPerCoin,
    quantity,
    spotUsdPerOzt,
    fxRate,
    tradeMode,
    premiumMode,
    premiumValue = 0,
    taxPercent = 0,
  } = params

  const safeTax =
    tradeMode === 'buy' && Number.isFinite(taxPercent) && taxPercent >= 0
      ? Math.min(100, taxPercent)
      : 0

  if (!Number.isFinite(quantity) || quantity < 1 || !Number.isInteger(quantity)) {
    return {
      valid: false,
      error: 'Enter a whole-number coin quantity of at least 1.',
      quantity: 0,
      fineGoldOzt: 0,
      fineGoldGrams: 0,
      grossWeightGrams: 0,
      grossWeightOzt: 0,
      spotPerOzt: 0,
      meltValue: 0,
      meltPerCoin: 0,
      dealerAdjustment: 0,
      subtotal: 0,
      taxPercent: safeTax,
      taxAmount: 0,
      total: 0,
      pricePerCoin: 0,
      spreadAmount: 0,
      spreadPercent: 0,
      warnings: [],
    }
  }

  if (
    !Number.isFinite(spotUsdPerOzt) ||
    spotUsdPerOzt <= 0 ||
    !Number.isFinite(fxRate) ||
    fxRate <= 0
  ) {
    return {
      valid: false,
      error: 'Market gold rate or exchange rate is invalid.',
      quantity,
      fineGoldOzt: 0,
      fineGoldGrams: 0,
      grossWeightGrams: 0,
      grossWeightOzt: 0,
      spotPerOzt: 0,
      meltValue: 0,
      meltPerCoin: 0,
      dealerAdjustment: 0,
      subtotal: 0,
      taxPercent: safeTax,
      taxAmount: 0,
      total: 0,
      pricePerCoin: 0,
      spreadAmount: 0,
      spreadPercent: 0,
      warnings: [],
    }
  }

  const warnings: string[] = []
  const spotPerOzt = calculateSpotPerOzt(spotUsdPerOzt, fxRate)
  const fineGoldOzt = fineGoldOzPerCoin * quantity
  const fineGoldGrams = fineGoldOzt * GRAMS_PER_TROY_OUNCE
  const grossWeightGrams = grossWeightGramsPerCoin * quantity
  const grossWeightOzt = grossWeightGrams / GRAMS_PER_TROY_OUNCE
  const meltPerCoin = fineGoldOzPerCoin * spotPerOzt
  const meltValue = fineGoldOzt * spotPerOzt

  const safePremium = Number.isFinite(premiumValue) ? premiumValue : 0
  const rawAdjustment =
    premiumMode === 'fixed'
      ? safePremium * quantity
      : premiumMode === 'percent'
        ? meltValue * (safePremium / 100)
        : 0

  const dealerAdjustment = tradeMode === 'sell' ? -Math.abs(rawAdjustment) : rawAdjustment
  const rawSubtotal = meltValue + dealerAdjustment
  if (rawSubtotal < 0) {
    warnings.push('Dealer discount exceeds coin melt value; subtotal was clamped to 0.')
  }
  const subtotal = Math.max(0, rawSubtotal)
  const taxAmount = tradeMode === 'buy' ? subtotal * (safeTax / 100) : 0
  const total = subtotal + taxAmount
  if (!Number.isFinite(meltValue) || !Number.isFinite(total)) {
    return {
      valid: false,
      error: 'Calculation overflowed. Enter a smaller quantity or premium.',
      quantity,
      fineGoldOzt: 0,
      fineGoldGrams: 0,
      grossWeightGrams: 0,
      grossWeightOzt: 0,
      spotPerOzt: 0,
      meltValue: 0,
      meltPerCoin: 0,
      dealerAdjustment: 0,
      subtotal: 0,
      taxPercent: safeTax,
      taxAmount: 0,
      total: 0,
      pricePerCoin: 0,
      spreadAmount: 0,
      spreadPercent: 0,
      warnings,
    }
  }
  const pricePerCoin = total / quantity
  const spreadAmount = total - meltValue
  const spreadPercent = meltValue > 0 ? (spreadAmount / meltValue) * 100 : 0

  return {
    valid: true,
    quantity,
    fineGoldOzt,
    fineGoldGrams,
    grossWeightGrams,
    grossWeightOzt,
    spotPerOzt,
    meltValue,
    meltPerCoin,
    dealerAdjustment,
    subtotal,
    taxPercent: safeTax,
    taxAmount,
    total,
    pricePerCoin,
    spreadAmount,
    spreadPercent,
    warnings,
  }
}

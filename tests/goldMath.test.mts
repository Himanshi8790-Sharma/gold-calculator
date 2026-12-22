import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  FINENESS_PRESETS,
  GRAMS_PER_GRAIN,
  GRAMS_PER_PENNYWEIGHT,
  GRAMS_PER_TROY_OUNCE,
  STANDARD_KARATS,
  calculateBuyEstimate,
  calculateByBudget,
  calculateMeltValue,
  calculateMultiItemLot,
  calculateScrapPayout,
  calculateSellEstimate,
  calculateUsCoinEstimate,
  convertGramsToUnit,
  convertWeightToGrams,
  formatPurityPercent,
  resolvePurityFraction,
  toFiniteNumber,
} from '../src/lib/goldMath.ts'

const SPOT_USD = 3657.75
const FX_USD = 1
const FX_INR = 92.31
const FX_EUR = 0.93423
const EXACT_100_PER_G_SPOT = 3110.34768

function assertClose(actual: number, expected: number, tolerance = 1e-4, msg?: string) {
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `${msg ? `${msg}: ` : ''}expected ${expected}, got ${actual} (diff ${Math.abs(actual - expected)})`
  )
}

describe('1. Standard karats, actual fineness (585, 999, 999.9) & formatting', () => {
  it('defines exact standard karats without 10K', () => {
    assert.deepEqual([...STANDARD_KARATS], [12, 14, 16, 18, 22, 24])
  })

  it('distinguishes 14K theoretical (583.33) from 14K 585 actual (58.5%)', () => {
    const f14k = resolvePurityFraction({ mode: 'karat', karat: 14 })
    const f585 = resolvePurityFraction({ mode: 'fineness', fineness: 585 })
    assertClose(f14k, 14 / 24, 1e-9)
    assertClose(f585, 0.585, 1e-9)
    assert.notEqual(f14k, f585)
    assertClose((f585 - f14k) * 100, 0.166667, 1e-4)

    const m14k = calculateMeltValue({
      grossWeight: 100,
      unit: 'g',
      purity: { mode: 'karat', karat: 14 },
      spotUsdPerOzt: EXACT_100_PER_G_SPOT,
      fxRate: 1,
    })
    const m585 = calculateMeltValue({
      grossWeight: 100,
      unit: 'g',
      purity: { mode: 'fineness', fineness: 585 },
      spotUsdPerOzt: EXACT_100_PER_G_SPOT,
      fxRate: 1,
    })
    assertClose(m14k.meltValue, 5833.3333, 1e-3)
    assertClose(m585.meltValue, 5850.0, 1e-6)
  })

  it('values 24K (100%), 999 (99.9%), and 999.9 (99.99%) accurately', () => {
    const m24 = calculateMeltValue({
      grossWeight: 1,
      unit: 'oz t',
      purity: { mode: 'karat', karat: 24 },
      spotUsdPerOzt: 3000,
      fxRate: 1,
    })
    const m999 = calculateMeltValue({
      grossWeight: 1,
      unit: 'oz t',
      purity: { mode: 'fineness', fineness: 999 },
      spotUsdPerOzt: 3000,
      fxRate: 1,
    })
    const m9999 = calculateMeltValue({
      grossWeight: 1,
      unit: 'oz t',
      purity: { mode: 'fineness', fineness: 999.9 },
      spotUsdPerOzt: 3000,
      fxRate: 1,
    })
    assertClose(m24.meltValue, 3000, 1e-6)
    assertClose(m999.meltValue, 2997, 1e-6)
    assertClose(m9999.meltValue, 2999.7, 1e-6)
    assert.equal(FINENESS_PRESETS.length, 3)
  })

  it('resolves all standard karats and formats purity percentages cleanly', () => {
    assert.equal(formatPurityPercent((12 / 24) * 100), '50%')
    assert.equal(formatPurityPercent((14 / 24) * 100), '58.333%')
    assert.equal(formatPurityPercent(0.585 * 100), '58.5%')
    assert.equal(formatPurityPercent((16 / 24) * 100), '66.667%')
    assert.equal(formatPurityPercent((18 / 24) * 100), '75%')
    assert.equal(formatPurityPercent((22 / 24) * 100), '91.667%')
    assert.equal(formatPurityPercent(99.9), '99.9%')
    assert.equal(formatPurityPercent(99.99), '99.99%')
    assert.equal(formatPurityPercent(100), '100%')
  })
})

describe('2. Weight unit conversions (g, oz t, dwt, gr, kg)', () => {
  it('uses exact standard conversion constants and round-trips', () => {
    assertClose(GRAMS_PER_TROY_OUNCE, 31.1034768, 1e-9)
    assertClose(GRAMS_PER_PENNYWEIGHT, 1.55517384, 1e-9)
    assertClose(GRAMS_PER_GRAIN, 0.06479891, 1e-9)
    assertClose(convertWeightToGrams(480, 'gr'), GRAMS_PER_TROY_OUNCE, 1e-7)
    assertClose(convertWeightToGrams(24, 'gr'), GRAMS_PER_PENNYWEIGHT, 1e-7)
    assertClose(convertWeightToGrams(20, 'dwt'), GRAMS_PER_TROY_OUNCE, 1e-7)
    assertClose(convertGramsToUnit(1000, 'kg'), 1, 1e-9)
    assertClose(convertGramsToUnit(convertWeightToGrams(123.45, 'gr'), 'gr'), 123.45, 1e-9)
  })
})

describe('3. Melt value, stone deduction, zero/negative/blank/huge inputs', () => {
  it('subtracts stone/non-gold deduction in mixed units', () => {
    const res = calculateMeltValue({
      grossWeight: 10,
      unit: 'g',
      deductionWeight: 1,
      deductionUnit: 'dwt',
      purity: { mode: 'karat', karat: 18 },
      spotUsdPerOzt: SPOT_USD,
      fxRate: FX_USD,
    })
    assert.equal(res.valid, true)
    assertClose(res.netGrams, 10 - GRAMS_PER_PENNYWEIGHT, 1e-6)
    assertClose(res.fineGoldGrams, (10 - GRAMS_PER_PENNYWEIGHT) * 0.75, 1e-6)
  })

  it('rejects zero, negative, blank, overflow, and deduction >= gross weight', () => {
    assert.equal(toFiniteNumber('', 0), 0)
    assert.equal(toFiniteNumber('   ', 0), 0)
    assert.equal(toFiniteNumber('abc', 0), 0)

    const cases = [
      { grossWeight: 0, deductionWeight: 0, karat: 14 },
      { grossWeight: -10, deductionWeight: 0, karat: 14 },
      { grossWeight: 5, deductionWeight: -1, karat: 14 },
      { grossWeight: 5, deductionWeight: 5, karat: 14 },
      { grossWeight: 5, deductionWeight: 6, karat: 14 },
      { grossWeight: 5, deductionWeight: 0, karat: 0 },
      { grossWeight: 5, deductionWeight: 0, karat: 25 },
      { grossWeight: 1e308, deductionWeight: 0, karat: 24 },
    ]
    for (const c of cases) {
      const res = calculateMeltValue({
        grossWeight: c.grossWeight,
        unit: 'kg',
        deductionWeight: c.deductionWeight,
        deductionUnit: 'kg',
        purity: { mode: 'karat', karat: c.karat },
        spotUsdPerOzt: SPOT_USD,
        fxRate: FX_USD,
      })
      assert.equal(res.valid, false, `Expected invalid for ${JSON.stringify(c)}`)
    }
  })

  it('handles extremely large valid weight cleanly without NaN/Infinity', () => {
    const res = calculateBuyEstimate({
      grossWeight: 1_000_000_000,
      unit: 'kg',
      purity: { mode: 'karat', karat: 24 },
      spotUsdPerOzt: SPOT_USD,
      fxRate: 1,
      makingMode: 'fixed',
      makingValue: 100,
      taxPercent: 8,
    })
    assert.equal(res.valid, true)
    assert.ok(Number.isFinite(res.finalTotal))
  })
})

describe('4. Value / Buy mode (making charges, dealer adjustment, FX, sales tax)', () => {
  it('supports fixed, percent, and per-gram making charges plus premium/discount', () => {
    const fixed = calculateBuyEstimate({
      grossWeight: 10,
      unit: 'g',
      purity: { mode: 'karat', karat: 18 },
      spotUsdPerOzt: EXACT_100_PER_G_SPOT,
      fxRate: 1,
      makingMode: 'fixed',
      makingValue: 50,
      taxPercent: 5,
    })
    assertClose(fixed.meltValue, 750, 1e-6)
    assertClose(fixed.makingCharge, 50, 1e-6)
    assertClose(fixed.taxAmount, 40, 1e-6)
    assertClose(fixed.finalTotal, 840, 1e-6)
    assertClose(fixed.spreadAmount, 90, 1e-6)
    assertClose(fixed.spreadPercent, 12, 1e-6)

    const pct = calculateBuyEstimate({
      grossWeight: 10,
      unit: 'g',
      purity: { mode: 'karat', karat: 18 },
      spotUsdPerOzt: EXACT_100_PER_G_SPOT,
      fxRate: 1,
      makingMode: 'percent',
      makingValue: 10,
      dealerMode: 'percent',
      dealerValue: 5,
      taxPercent: 0,
    })
    assertClose(pct.makingCharge, 75, 1e-6)
    assertClose(pct.dealerAdjustment, 37.5, 1e-6)
    assertClose(pct.finalTotal, 862.5, 1e-6)

    const perGram = calculateBuyEstimate({
      grossWeight: 10,
      unit: 'g',
      purity: { mode: 'karat', karat: 18 },
      spotUsdPerOzt: EXACT_100_PER_G_SPOT,
      fxRate: 1,
      makingMode: 'per_gram',
      makingValue: 12,
      dealerMode: 'fixed',
      dealerValue: -20,
      taxPercent: 8,
    })
    assertClose(perGram.makingCharge, 120, 1e-6)
    assertClose(perGram.subtotal, 850, 1e-6)
    assertClose(perGram.taxAmount, 68, 1e-6)
    assertClose(perGram.finalTotal, 918, 1e-6)
  })

  it('converts FX accurately across EUR and INR and clamps negative subtotal', () => {
    const eur = calculateBuyEstimate({
      grossWeight: 1,
      unit: 'oz t',
      purity: { mode: 'karat', karat: 24 },
      spotUsdPerOzt: SPOT_USD,
      fxRate: FX_EUR,
    })
    assertClose(eur.meltValue, SPOT_USD * FX_EUR, 1e-4)

    const inr = calculateBuyEstimate({
      grossWeight: 10,
      unit: 'g',
      purity: { mode: 'karat', karat: 22 },
      spotUsdPerOzt: SPOT_USD,
      fxRate: FX_INR,
      makingMode: 'fixed',
      makingValue: 5000,
      taxPercent: 3,
    })
    assertClose(inr.meltValue, 99509.6666, 0.01)
    assertClose(inr.finalTotal, 107644.96, 0.01)

    const hugeDiscount = calculateBuyEstimate({
      grossWeight: 1,
      unit: 'g',
      purity: { mode: 'karat', karat: 12 },
      spotUsdPerOzt: EXACT_100_PER_G_SPOT,
      fxRate: 1,
      dealerMode: 'fixed',
      dealerValue: -999,
    })
    assert.equal(hugeDiscount.finalTotal, 0)
    assert.ok(hugeDiscount.warnings.length >= 1)
  })
})

describe('5. Scrap / Sell payout calculator', () => {
  it('supports fixed and percentage refining fees and clamps payout to 0', () => {
    const res = calculateScrapPayout({
      grossWeight: 10,
      unit: 'g',
      purity: { mode: 'karat', karat: 18 },
      spotUsdPerOzt: EXACT_100_PER_G_SPOT,
      fxRate: 1,
      payoutPercent: 70,
      refiningMode: 'fixed',
      refiningValue: 25,
    })
    assertClose(res.meltValue, 750, 1e-6)
    assertClose(res.offerBeforeFees, 525, 1e-6)
    assertClose(res.estimatedPayout, 500, 1e-6)
    assertClose(res.dealerSpread, 250, 1e-6)
    assertClose(res.effectivePayoutPercent, (500 / 750) * 100, 1e-4)

    const pctFee = calculateScrapPayout({
      grossWeight: 10,
      unit: 'g',
      purity: { mode: 'karat', karat: 18 },
      spotUsdPerOzt: EXACT_100_PER_G_SPOT,
      fxRate: 1,
      payoutPercent: 85,
      refiningMode: 'percent',
      refiningValue: 5,
    })
    assertClose(pctFee.refiningFee, 37.5, 1e-6)
    assertClose(pctFee.estimatedPayout, 600, 1e-6)

    const clamped = calculateScrapPayout({
      grossWeight: 1,
      unit: 'g',
      purity: { mode: 'karat', karat: 12 },
      spotUsdPerOzt: EXACT_100_PER_G_SPOT,
      fxRate: 1,
      payoutPercent: 50,
      refiningMode: 'fixed',
      refiningValue: 100,
    })
    assert.equal(clamped.estimatedPayout, 0)
    assert.equal(clamped.warnings.length, 1)
  })
})

describe('6. Calculate Gold by Budget (exact algebraic inverse)', () => {
  it('round-trips cleanly back to target budget with mixed fees & tax', () => {
    const budget = 1500
    const res = calculateByBudget({
      budget,
      unit: 'dwt',
      purity: { mode: 'fineness', fineness: 585 },
      spotUsdPerOzt: SPOT_USD,
      fxRate: 1,
      makingMode: 'per_gram',
      makingValue: 8,
      dealerMode: 'percent',
      dealerValue: 4,
      taxPercent: 7.5,
    })
    assert.equal(res.feasible, true)
    assertClose(res.totalUsed, budget, 1e-4)

    const forwardCheck = calculateBuyEstimate({
      grossWeight: res.maxAlloyGrams,
      unit: 'g',
      purity: { mode: 'fineness', fineness: 585 },
      spotUsdPerOzt: SPOT_USD,
      fxRate: 1,
      makingMode: 'per_gram',
      makingValue: 8,
      dealerMode: 'percent',
      dealerValue: 4,
      taxPercent: 7.5,
    })
    assertClose(forwardCheck.finalTotal, budget, 1e-4)
  })

  it('flags infeasible budget when fixed fees consume it', () => {
    const res = calculateByBudget({
      budget: 50,
      unit: 'g',
      purity: { mode: 'karat', karat: 18 },
      spotUsdPerOzt: SPOT_USD,
      fxRate: 1,
      makingMode: 'fixed',
      makingValue: 60,
      taxPercent: 5,
    })
    assert.equal(res.valid, true)
    assert.equal(res.feasible, false)
  })
})

describe('7. Multi-item lot calculator (strict quantity validation fix)', () => {
  it('rejects 0, negative, and fractional quantities instead of silently using 1', () => {
    const lot = calculateMultiItemLot(
      [
        { id: '1', label: '14K 585', grossWeight: 10, unit: 'g', purity: { mode: 'fineness', fineness: 585 }, quantity: 2 },
        { id: '2', label: 'Zero qty', grossWeight: 10, unit: 'g', purity: { mode: 'karat', karat: 18 }, quantity: 0 },
        { id: '3', label: 'Neg qty', grossWeight: 10, unit: 'g', purity: { mode: 'karat', karat: 18 }, quantity: -2 },
        { id: '4', label: 'Frac qty', grossWeight: 10, unit: 'g', purity: { mode: 'karat', karat: 18 }, quantity: 1.5 },
      ],
      EXACT_100_PER_G_SPOT,
      1,
      { mode: 'melt' }
    )
    assert.equal(lot.validCount, 1)
    assert.equal(lot.invalidCount, 3)
    assertClose(lot.totalFineGoldGrams, 20 * 0.585, 1e-6)
    assertClose(lot.totalMeltValue, 20 * 58.5, 1e-4)
  })
})

describe('8. US Mint coins (American Gold Eagle & Buffalo)', () => {
  it('values fractional Eagles strictly by guaranteed fine gold oz, never gross weight', () => {
    const fractionalSpecs = [
      { fine: 1.0, gross: 33.931 },
      { fine: 0.5, gross: 16.966 },
      { fine: 0.25, gross: 8.483 },
      { fine: 0.1, gross: 3.393 },
    ]
    for (const s of fractionalSpecs) {
      const res = calculateUsCoinEstimate({
        fineGoldOzPerCoin: s.fine,
        grossWeightGramsPerCoin: s.gross,
        quantity: 3,
        spotUsdPerOzt: SPOT_USD,
        fxRate: 1,
        tradeMode: 'buy',
        premiumMode: 'percent',
        premiumValue: 5,
        taxPercent: 0,
      })
      assert.equal(res.valid, true)
      assertClose(res.fineGoldOzt, s.fine * 3, 1e-9)
      assertClose(res.meltValue, s.fine * 3 * SPOT_USD, 1e-6)
      assertClose(res.total, res.meltValue * 1.05, 1e-6)
      assertClose(res.grossWeightGrams, s.gross * 3, 1e-4)
      assert.ok(res.grossWeightGrams > res.fineGoldGrams, '22K Eagle gross must exceed fine weight')
    }
  })

  it('values Buffalo sell mode with negative spread and zero sales tax', () => {
    const buffalo = calculateUsCoinEstimate({
      fineGoldOzPerCoin: 1.0,
      grossWeightGramsPerCoin: 31.108,
      quantity: 2,
      spotUsdPerOzt: SPOT_USD,
      fxRate: 1,
      tradeMode: 'sell',
      premiumMode: 'fixed',
      premiumValue: 50,
      taxPercent: 8, // must be ignored in sell mode
    })
    assertClose(buffalo.meltValue, SPOT_USD * 2, 1e-6)
    assertClose(buffalo.dealerAdjustment, -100, 1e-6)
    assert.equal(buffalo.taxAmount, 0)
    assertClose(buffalo.total, SPOT_USD * 2 - 100, 1e-6)
  })

  it('rejects fractional or zero coin quantity and handles overflow', () => {
    const frac = calculateUsCoinEstimate({
      fineGoldOzPerCoin: 1,
      grossWeightGramsPerCoin: 33.931,
      quantity: 1.5,
      spotUsdPerOzt: SPOT_USD,
      fxRate: 1,
      tradeMode: 'buy',
      premiumMode: 'none',
    })
    assert.equal(frac.valid, false)

    const overflow = calculateUsCoinEstimate({
      fineGoldOzPerCoin: 1,
      grossWeightGramsPerCoin: 33.931,
      quantity: 1e308,
      spotUsdPerOzt: SPOT_USD,
      fxRate: 1,
      tradeMode: 'buy',
      premiumMode: 'none',
    })
    assert.equal(overflow.valid, false)
  })
})

describe('9. Unified calculator (additional fees, custom spot, unit switch conversion)', () => {
  it('keeps melt value strictly isolated from making charges, additional fees, and sales tax', () => {
    const res = calculateBuyEstimate({
      grossWeight: 10,
      unit: 'g',
      purity: { mode: 'fineness', fineness: 585 },
      spotUsdPerOzt: EXACT_100_PER_G_SPOT,
      fxRate: 1,
      makingMode: 'per_gram',
      makingValue: 15,
      additionalFees: 35,
      taxPercent: 8,
    })
    assert.equal(res.valid, true)
    assertClose(res.fineGoldGrams, 5.85, 1e-6)
    assertClose(res.meltValue, 585, 1e-6) // pure metal only
    assertClose(res.makingCharge, 150, 1e-6)
    assertClose(res.additionalFees, 35, 1e-6)
    assertClose(res.subtotal, 770, 1e-6)
    assertClose(res.taxAmount, 61.6, 1e-6)
    assertClose(res.finalTotal, 831.6, 1e-6)
  })

  it('clamps negative additional fees to 0 with warning', () => {
    const res = calculateBuyEstimate({
      grossWeight: 10,
      unit: 'g',
      purity: { mode: 'karat', karat: 24 },
      spotUsdPerOzt: EXACT_100_PER_G_SPOT,
      fxRate: 1,
      additionalFees: -25,
    })
    assert.equal(res.additionalFees, 0)
    assertClose(res.finalTotal, 1000, 1e-6)
    assert.ok(res.warnings.length >= 1)
  })

  it('supports custom spot price across all 9 unified purity levels', () => {
    const customSpot = 3000
    const purities = [
      { mode: 'karat' as const, karat: 12, expected: 0.5 },
      { mode: 'karat' as const, karat: 14, expected: 14 / 24 },
      { mode: 'fineness' as const, fineness: 585, expected: 0.585 },
      { mode: 'karat' as const, karat: 16, expected: 16 / 24 },
      { mode: 'karat' as const, karat: 18, expected: 0.75 },
      { mode: 'karat' as const, karat: 22, expected: 22 / 24 },
      { mode: 'karat' as const, karat: 24, expected: 1.0 },
      { mode: 'fineness' as const, fineness: 999, expected: 0.999 },
      { mode: 'fineness' as const, fineness: 999.9, expected: 0.9999 },
    ]
    for (const p of purities) {
      const res = calculateBuyEstimate({
        grossWeight: 1,
        unit: 'oz t',
        purity: p,
        spotUsdPerOzt: customSpot,
        fxRate: 1,
      })
      assertClose(res.meltValue, customSpot * p.expected, 1e-6)
    }
  })

  it('converts entered weight cleanly when switching between g, oz t, kg, and dwt', () => {
    const gToOzt = convertGramsToUnit(convertWeightToGrams(10, 'g'), 'oz t')
    const oztToKg = convertGramsToUnit(convertWeightToGrams(gToOzt, 'oz t'), 'kg')
    const kgToDwt = convertGramsToUnit(convertWeightToGrams(oztToKg, 'kg'), 'dwt')
    const dwtToG = convertGramsToUnit(convertWeightToGrams(kgToDwt, 'dwt'), 'g')
    assertClose(gToOzt, 0.3215074657, 1e-7)
    assertClose(oztToKg, 0.01, 1e-9)
    assertClose(kgToDwt, 6.43014931, 1e-6)
    assertClose(dwtToG, 10, 1e-9)
  })
})

describe('10. Buy/Sell mode (Sell Gold payout calculation)', () => {
  it('computes percentage and fixed dealer deductions minus additional fees', () => {
    const pctSell = calculateSellEstimate({
      grossWeight: 22,
      unit: 'g',
      purity: { mode: 'karat', karat: 24 },
      spotUsdPerOzt: 3585.2,
      fxRate: 1,
      deductionMode: 'percent',
      deductionValue: 10,
      additionalFees: 20,
    })
    assert.equal(pctSell.valid, true)
    assertClose(pctSell.meltValue, (22 * 3585.2) / GRAMS_PER_TROY_OUNCE, 1e-4)
    assertClose(pctSell.dealerDeduction, pctSell.meltValue * 0.1, 1e-4)
    assertClose(
      pctSell.estimatedPayout,
      pctSell.meltValue - pctSell.dealerDeduction - 20,
      1e-4
    )

    const fixedSell = calculateSellEstimate({
      grossWeight: 10,
      unit: 'g',
      purity: { mode: 'karat', karat: 18 },
      spotUsdPerOzt: EXACT_100_PER_G_SPOT,
      fxRate: 1,
      deductionMode: 'fixed',
      deductionValue: 100,
      additionalFees: 25,
    })
    assertClose(fixedSell.meltValue, 750, 1e-6)
    assertClose(fixedSell.estimatedPayout, 625, 1e-6)
  })

  it('clamps payout to 0 and warns when deductions exceed gold value or are negative', () => {
    const clamped = calculateSellEstimate({
      grossWeight: 1,
      unit: 'g',
      purity: { mode: 'karat', karat: 12 },
      spotUsdPerOzt: EXACT_100_PER_G_SPOT,
      fxRate: 1,
      deductionMode: 'fixed',
      deductionValue: 200,
      additionalFees: 50,
    })
    assert.equal(clamped.estimatedPayout, 0)
    assert.ok(clamped.warnings.length >= 1)

    const neg = calculateSellEstimate({
      grossWeight: 10,
      unit: 'g',
      purity: { mode: 'karat', karat: 24 },
      spotUsdPerOzt: EXACT_100_PER_G_SPOT,
      fxRate: 1,
      deductionMode: 'fixed',
      deductionValue: -50,
      additionalFees: -10,
    })
    assert.equal(neg.dealerDeduction, 0)
    assert.equal(neg.additionalFees, 0)
    assertClose(neg.estimatedPayout, 1000, 1e-6)
    assert.equal(neg.warnings.length, 2)
  })
})

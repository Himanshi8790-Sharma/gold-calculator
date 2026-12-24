'use client'

import { useState, type FormEvent } from 'react'
import { type Currency } from '@/lib/gold'
import {
  calculateBuyEstimate,
  calculateSellEstimate,
  convertGramsToUnit,
  convertWeightToGrams,
  toFiniteNumber,
} from '@/lib/goldMath'
import { containerClass } from '@/lib/styles'
import { useMarket } from '@/components/common/MarketProvider'
import BuySellCalculatorForm, {
  type BuySellFormState,
  type TradeMode,
} from './BuySellCalculatorForm'
import BuySellEstimateCard from './BuySellEstimateCard'
import { UNIFIED_PURITY_OPTIONS, type UnifiedUnit } from './CalculatorForm'
import PriceGuideSection from './PriceGuideSection'

const defaultBuySellState: BuySellFormState = {
  weight: '10',
  unit: 'g',
  purityId: '22k',
  useCustomSpot: false,
  customSpotPrice: '',
  makingMode: 'fixed',
  makingValue: '0',
  salesTax: '0',
  dealerDeductionMode: 'percent',
  dealerDeductionValue: '0',
  additionalFees: '0',
}

function formatConvertedWeight(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return ''
  if (value >= 100) return String(Number(value.toFixed(4)))
  if (value >= 1) return String(Number(value.toFixed(5)))
  return String(Number(value.toFixed(6)))
}

interface GoldCalculatorWorkspaceProps {
  overlapHero?: boolean
  showPriceGuide?: boolean
  homepageCopy?: boolean
}

export default function GoldCalculatorWorkspace({
  overlapHero = false,
  showPriceGuide = true,
  homepageCopy = false,
}: GoldCalculatorWorkspaceProps) {
  const [mode, setMode] = useState<TradeMode>('buy')
  const [inputs, setInputs] = useState<BuySellFormState>(defaultBuySellState)
  const [submitted, setSubmitted] = useState<BuySellFormState>(defaultBuySellState)
  const [announcement, setAnnouncement] = useState('')
  const [currencyWarning, setCurrencyWarning] = useState<string | null>(null)
  const [validationError, setValidationError] = useState<string | null>(null)

  const {
    quote,
    fx,
    feed,
    fxLive,
    isRefreshing,
    statusLabel,
    currency,
    setCurrency,
    refresh,
  } = useMarket()

  const handleModeChange = (nextMode: TradeMode) => {
    if (nextMode === mode) return
    setMode(nextMode)
    setValidationError(null)
    // Keep shared inputs (weight, unit, purity, currency, spot) synced in the result panel
    setSubmitted({ ...inputs })
    setAnnouncement(
      nextMode === 'sell'
        ? 'Switched to Sell Gold mode.'
        : 'Switched to Buy Gold mode.'
    )
  }

  const handleCurrencyChange = (nextCurrency: Currency) => {
    if (nextCurrency === currency) return
    const hasFlatMaking =
      mode === 'buy' &&
      inputs.makingMode !== 'percent' &&
      toFiniteNumber(inputs.makingValue, 0) > 0
    const hasFlatDeduction =
      mode === 'sell' &&
      inputs.dealerDeductionMode === 'fixed' &&
      toFiniteNumber(inputs.dealerDeductionValue, 0) > 0
    const hasFees = toFiniteNumber(inputs.additionalFees, 0) > 0
    const hasCustomSpot =
      inputs.useCustomSpot && toFiniteNumber(inputs.customSpotPrice, 0) > 0

    if (hasFlatMaking || hasFlatDeduction || hasFees || hasCustomSpot) {
      setCurrencyWarning(
        `Switched currency to ${nextCurrency}. Manually entered flat amounts stay at their typed numbers — adjust them if needed.`
      )
    } else {
      setCurrencyWarning(null)
    }
    setCurrency(nextCurrency)
    setAnnouncement(`Currency changed to ${nextCurrency}.`)
  }

  const handleWeightUnitChange = (nextUnit: UnifiedUnit) => {
    if (nextUnit === inputs.unit) return
    const numericWeight = toFiniteNumber(inputs.weight, 0)
    if (numericWeight > 0) {
      const grams = convertWeightToGrams(numericWeight, inputs.unit)
      const converted = convertGramsToUnit(grams, nextUnit)
      setInputs((current) => ({
        ...current,
        unit: nextUnit,
        weight: formatConvertedWeight(converted),
      }))
    } else {
      setInputs((current) => ({ ...current, unit: nextUnit }))
    }
    setValidationError(null)
    setAnnouncement('')
  }

  const handleUpdate = <K extends keyof BuySellFormState>(
    key: K,
    value: BuySellFormState[K]
  ) => {
    setInputs((current) => ({ ...current, [key]: value }))
    setValidationError(null)
    setAnnouncement('')
  }

  const handleCalculate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const w = toFiniteNumber(inputs.weight, 0)
    if (!Number.isFinite(w) || w <= 0) {
      setValidationError('Please enter a valid gold weight greater than 0.')
      return
    }
    if (inputs.useCustomSpot) {
      const custom = toFiniteNumber(inputs.customSpotPrice, 0)
      if (!Number.isFinite(custom) || custom <= 0) {
        setValidationError('Please enter a valid custom 24K spot price greater than 0.')
        return
      }
    }
    if (mode === 'sell') {
      const ded = toFiniteNumber(inputs.dealerDeductionValue, 0)
      if (ded < 0) {
        setValidationError('Dealer deduction cannot be negative.')
        return
      }
    }

    setValidationError(null)
    setSubmitted({ ...inputs })
    setAnnouncement(
      mode === 'sell' ? 'Estimated payout updated.' : 'Gold value estimate updated.'
    )
  }

  const handleReset = () => {
    setMode('buy')
    setInputs(defaultBuySellState)
    setSubmitted(defaultBuySellState)
    setCurrencyWarning(null)
    setValidationError(null)
    setCurrency('USD')
    setAnnouncement('Calculator reset to defaults.')
  }

  const selectedPurityOption =
    UNIFIED_PURITY_OPTIONS.find((p) => p.id === submitted.purityId) ??
    UNIFIED_PURITY_OPTIONS[4] // 22K fallback

  const effectiveSpotUsdPerOzt = submitted.useCustomSpot
    ? toFiniteNumber(submitted.customSpotPrice, 0) / fx.rates[currency]
    : quote.price

  const buyResult = calculateBuyEstimate({
    grossWeight: toFiniteNumber(submitted.weight, 0),
    unit: submitted.unit,
    purity: selectedPurityOption.input,
    spotUsdPerOzt: effectiveSpotUsdPerOzt,
    fxRate: fx.rates[currency],
    makingMode: submitted.makingMode,
    makingValue: toFiniteNumber(submitted.makingValue, 0),
    additionalFees: toFiniteNumber(submitted.additionalFees, 0),
    taxPercent: toFiniteNumber(submitted.salesTax, 0),
  })

  const sellResult = calculateSellEstimate({
    grossWeight: toFiniteNumber(submitted.weight, 0),
    unit: submitted.unit,
    purity: selectedPurityOption.input,
    spotUsdPerOzt: effectiveSpotUsdPerOzt,
    fxRate: fx.rates[currency],
    deductionMode: submitted.dealerDeductionMode,
    deductionValue: toFiniteNumber(submitted.dealerDeductionValue, 0),
    additionalFees: toFiniteNumber(submitted.additionalFees, 0),
  })

  const priceSource = (() => {
    if (submitted.useCustomSpot) {
      return { label: 'Custom Price', isLive: false }
    }
    if (feed === 'live') {
      return { label: 'Live Price', isLive: true }
    }
    if (feed === 'checking' || isRefreshing) {
      return { label: 'Updating', isLive: false }
    }
    if (feed === 'delayed' || feed === 'stale') {
      return { label: 'Stale Price', isLive: false }
    }
    return { label: 'Reference Quote', isLive: false }
  })()

  const dirty = JSON.stringify(inputs) !== JSON.stringify(submitted)

  return (
    <>
      <section
        id="calculator"
        aria-label="Buy and sell gold value calculator"
        className={`${containerClass} relative z-10 scroll-mt-24 ${
          overlapHero ? '-mt-10' : 'pt-10 pb-6 sm:pt-12'
        }`}
      >
        <div className="grid gap-5 lg:grid-cols-[1.36fr_1fr]">
          <BuySellCalculatorForm
            mode={mode}
            onModeChange={handleModeChange}
            currency={currency}
            onCurrencyChange={handleCurrencyChange}
            inputs={inputs}
            quote={quote}
            fx={fx}
            fxLive={fxLive}
            feed={feed}
            isRefreshing={isRefreshing}
            onRefresh={refresh}
            onWeightUnitChange={handleWeightUnitChange}
            onUpdate={handleUpdate}
            onSubmit={handleCalculate}
            onReset={handleReset}
            currencyWarning={currencyWarning}
            onClearCurrencyWarning={() => setCurrencyWarning(null)}
            validationError={validationError}
          />
          <BuySellEstimateCard
            mode={mode}
            homepageCopy={homepageCopy}
            onModeChange={handleModeChange}
            currency={currency}
            grossWeight={submitted.weight}
            unit={submitted.unit}
            purityLabel={selectedPurityOption.title}
            priceSourceLabel={priceSource.label}
            priceSourceIsLive={priceSource.isLive}
            buyResult={buyResult}
            sellResult={sellResult}
            dirty={dirty}
            announcement={announcement}
          />
        </div>
      </section>

      {showPriceGuide && (
        <PriceGuideSection
          currency={currency}
          quote={quote}
          fx={fx}
          fxLive={fxLive}
          statusLabel={statusLabel}
        />
      )}
    </>
  )
}

// ============================================================================
// PREVIOUS CALCULATOR VERSION (PRESERVED FOR REVIEW — DO NOT DELETE)
// Note: CalculatorForm.tsx and EstimateCard.tsx are also kept intact untouched.
// To restore this version: comment out the active code above and uncomment below.
// ============================================================================
// 'use client'
//
// import { useState, type FormEvent } from 'react'
// import { type Currency } from '@/lib/gold'
// import {
//   calculateBuyEstimate,
//   convertGramsToUnit,
//   convertWeightToGrams,
//   toFiniteNumber,
// } from '@/lib/goldMath'
// import { containerClass } from '@/lib/styles'
// import { useMarket } from '@/components/common/MarketProvider'
// import CalculatorForm, {
//   UNIFIED_PURITY_OPTIONS,
//   type UnifiedFormState,
//   type UnifiedUnit,
// } from './CalculatorForm'
// import EstimateCard from './EstimateCard'
// import PriceGuideSection from './PriceGuideSection'
//
// const defaultFormState: UnifiedFormState = {
//   weight: '10',
//   unit: 'g',
//   purityId: '22k',
//   useCustomSpot: false,
//   customSpotPrice: '',
//   makingMode: 'fixed',
//   makingValue: '0',
//   additionalFees: '0',
//   salesTax: '0',
// }
//
// function formatConvertedWeight(value: number): string {
//   if (!Number.isFinite(value) || value <= 0) return ''
//   if (value >= 100) return String(Number(value.toFixed(4)))
//   if (value >= 1) return String(Number(value.toFixed(5)))
//   return String(Number(value.toFixed(6)))
// }
//
// interface GoldCalculatorWorkspaceProps {
//   overlapHero?: boolean
//   showPriceGuide?: boolean
// }
//
// export default function GoldCalculatorWorkspace({
//   overlapHero = false,
//   showPriceGuide = true,
// }: GoldCalculatorWorkspaceProps) {
//   const [inputs, setInputs] = useState<UnifiedFormState>(defaultFormState)
//   const [submitted, setSubmitted] = useState<UnifiedFormState>(defaultFormState)
//   const [announcement, setAnnouncement] = useState('')
//   const [currencyWarning, setCurrencyWarning] = useState<string | null>(null)
//   const [validationError, setValidationError] = useState<string | null>(null)
//
//   const {
//     quote,
//     fx,
//     feed,
//     fxLive,
//     isRefreshing,
//     statusLabel,
//     currency,
//     setCurrency,
//     refresh,
//   } = useMarket()
//
//   const handleCurrencyChange = (nextCurrency: Currency) => {
//     if (nextCurrency === currency) return
//     const hasFlatMaking =
//       inputs.makingMode !== 'percent' && toFiniteNumber(inputs.makingValue, 0) > 0
//     const hasFees = toFiniteNumber(inputs.additionalFees, 0) > 0
//     const hasCustomSpot = inputs.useCustomSpot && toFiniteNumber(inputs.customSpotPrice, 0) > 0
//
//     if (hasFlatMaking || hasFees || hasCustomSpot) {
//       setCurrencyWarning(
//         `Switched currency to ${nextCurrency}. Manually entered flat amounts (custom spot price, fixed/per-gram making charges, or additional fees) stay at their typed numbers — adjust them if needed.`
//       )
//     } else {
//       setCurrencyWarning(null)
//     }
//     setCurrency(nextCurrency)
//     setAnnouncement(`Currency changed to ${nextCurrency}.`)
//   }
//
//   const handleWeightUnitChange = (nextUnit: UnifiedUnit) => {
//     if (nextUnit === inputs.unit) return
//     const numericWeight = toFiniteNumber(inputs.weight, 0)
//     if (numericWeight > 0) {
//       const grams = convertWeightToGrams(numericWeight, inputs.unit)
//       const converted = convertGramsToUnit(grams, nextUnit)
//       setInputs((current) => ({
//         ...current,
//         unit: nextUnit,
//         weight: formatConvertedWeight(converted),
//       }))
//     } else {
//       setInputs((current) => ({ ...current, unit: nextUnit }))
//     }
//     setValidationError(null)
//     setAnnouncement('')
//   }
//
//   const handleUpdate = <K extends keyof UnifiedFormState>(
//     key: K,
//     value: UnifiedFormState[K]
//   ) => {
//     setInputs((current) => ({ ...current, [key]: value }))
//     setValidationError(null)
//     setAnnouncement('')
//   }
//
//   const handleCalculate = (event: FormEvent<HTMLFormElement>) => {
//     event.preventDefault()
//
//     const w = toFiniteNumber(inputs.weight, 0)
//     if (!Number.isFinite(w) || w <= 0) {
//       setValidationError('Please enter a valid gold weight greater than 0.')
//       return
//     }
//     if (inputs.useCustomSpot) {
//       const custom = toFiniteNumber(inputs.customSpotPrice, 0)
//       if (!Number.isFinite(custom) || custom <= 0) {
//         setValidationError('Please enter a valid custom 24K spot price greater than 0.')
//         return
//       }
//     }
//
//     setValidationError(null)
//     setSubmitted({ ...inputs })
//     setAnnouncement('Gold value estimate updated.')
//   }
//
//   const handleReset = () => {
//     setInputs(defaultFormState)
//     setSubmitted(defaultFormState)
//     setCurrencyWarning(null)
//     setValidationError(null)
//     setCurrency('USD')
//     setAnnouncement('Calculator reset to defaults.')
//   }
//
//   const selectedPurityOption =
//     UNIFIED_PURITY_OPTIONS.find((p) => p.id === submitted.purityId) ??
//     UNIFIED_PURITY_OPTIONS[4] // 22K fallback
//
//   const effectiveSpotUsdPerOzt = submitted.useCustomSpot
//     ? toFiniteNumber(submitted.customSpotPrice, 0) / fx.rates[currency]
//     : quote.price
//
//   const estimateResult = calculateBuyEstimate({
//     grossWeight: toFiniteNumber(submitted.weight, 0),
//     unit: submitted.unit,
//     purity: selectedPurityOption.input,
//     spotUsdPerOzt: effectiveSpotUsdPerOzt,
//     fxRate: fx.rates[currency],
//     makingMode: submitted.makingMode,
//     makingValue: toFiniteNumber(submitted.makingValue, 0),
//     additionalFees: toFiniteNumber(submitted.additionalFees, 0),
//     taxPercent: toFiniteNumber(submitted.salesTax, 0),
//   })
//
//   const priceSource = (() => {
//     if (submitted.useCustomSpot) {
//       return { label: 'Custom Price', isLive: false }
//     }
//     if (feed === 'live') {
//       return { label: 'Live Price', isLive: true }
//     }
//     if (feed === 'checking' || isRefreshing) {
//       return { label: 'Updating', isLive: false }
//     }
//     if (feed === 'delayed' || feed === 'stale') {
//       return { label: 'Stale Price', isLive: false }
//     }
//     return { label: 'Reference Quote', isLive: false }
//   })()
//
//   const dirty = JSON.stringify(inputs) !== JSON.stringify(submitted)
//
//   return (
//     <>
//       <section
//         id="calculator"
//         aria-label="Unified gold value calculator"
//         className={`${containerClass} relative z-10 scroll-mt-24 ${
//           overlapHero ? '-mt-10' : 'pt-10 pb-6 sm:pt-12'
//         }`}
//       >
//         <div className="grid gap-5 lg:grid-cols-[1.36fr_1fr]">
//           <CalculatorForm
//             currency={currency}
//             onCurrencyChange={handleCurrencyChange}
//             inputs={inputs}
//             quote={quote}
//             fx={fx}
//             fxLive={fxLive}
//             feed={feed}
//             isRefreshing={isRefreshing}
//             onRefresh={refresh}
//             onWeightUnitChange={handleWeightUnitChange}
//             onUpdate={handleUpdate}
//             onSubmit={handleCalculate}
//             onReset={handleReset}
//             currencyWarning={currencyWarning}
//             onClearCurrencyWarning={() => setCurrencyWarning(null)}
//             validationError={validationError}
//           />
//           <EstimateCard
//             currency={currency}
//             grossWeight={submitted.weight}
//             unit={submitted.unit}
//             purityLabel={selectedPurityOption.title}
//             priceSourceLabel={priceSource.label}
//             priceSourceIsLive={priceSource.isLive}
//             result={estimateResult}
//             dirty={dirty}
//             announcement={announcement}
//           />
//         </div>
//       </section>
//
//       {showPriceGuide && (
//         <PriceGuideSection
//           currency={currency}
//           quote={quote}
//           fx={fx}
//           fxLive={fxLive}
//           statusLabel={statusLabel}
//         />
//       )}
//     </>
//   )
// }

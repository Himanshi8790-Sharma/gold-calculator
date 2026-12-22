'use client'

import { useState, type FormEvent } from 'react'
import { type Currency } from '@/lib/gold'
import {
  calculateBuyEstimate,
  calculateSpotPerGram24K,
  calculateSpotPerOzt,
  toFiniteNumber,
  type PurityInput,
} from '@/lib/goldMath'
import { containerClass } from '@/lib/styles'
import { useMarket } from '@/components/common/MarketProvider'
import Icon, { type IconName } from '@/components/common/Icon'
import BudgetCalculatorPanel from './BudgetCalculatorPanel'
import CalculatorForm, { type BuyFormState } from './CalculatorForm'
import EstimateCard from './EstimateCard'
import MultiItemCalculatorPanel from './MultiItemCalculatorPanel'
import PriceGuideSection from './PriceGuideSection'
import ScrapSellCalculatorPanel from './ScrapSellCalculatorPanel'
import UsCoinCalculatorPanel from './UsCoinCalculatorPanel'

type CalculatorTab = 'buy' | 'melt' | 'scrap' | 'budget' | 'multi' | 'coins'

const calculatorTabs: readonly { id: CalculatorTab; label: string; icon: IconName }[] = [
  { id: 'buy', label: 'Value / Buy', icon: 'calculator' },
  { id: 'melt', label: 'Melt Value', icon: 'flame' },
  { id: 'scrap', label: 'Scrap / Sell', icon: 'scale' },
  { id: 'budget', label: 'By Budget', icon: 'wallet' },
  { id: 'multi', label: 'Multi-Item', icon: 'layers' },
  { id: 'coins', label: 'US Coins', icon: 'coins' },
]

const defaultBuyState: BuyFormState = {
  weight: '10',
  unit: 'g',
  deductionWeight: '0',
  deductionUnit: 'g',
  purity: {
    isCustom: false,
    karat: 22,
    customMode: 'karat',
    customValue: '22',
  },
  makingMode: 'fixed',
  makingValue: '0',
  dealerMode: 'none',
  dealerDirection: 'premium',
  dealerValue: '0',
  tax: '0',
}

function toPurityInput(purity: BuyFormState['purity']): PurityInput {
  if (!purity.isCustom) {
    return { mode: 'karat', karat: purity.karat }
  }
  return purity.customMode === 'karat'
    ? { mode: 'karat', karat: toFiniteNumber(purity.customValue, 0) }
    : { mode: 'fineness', fineness: toFiniteNumber(purity.customValue, 0) }
}

function formatPurityLabel(purity: BuyFormState['purity']): string {
  if (!purity.isCustom) return `${purity.karat}K gold`
  if (purity.customMode === 'karat') return `${purity.customValue || 0}K custom`
  const fin = Number(purity.customValue)
  if (fin === 585) return '14K 585'
  if (fin === 999) return '999 Fine'
  if (fin === 999.9) return '999.9 Fine'
  return `${purity.customValue || 0} fine`
}

interface GoldCalculatorWorkspaceProps {
  overlapHero?: boolean
  showPriceGuide?: boolean
}

export default function GoldCalculatorWorkspace({
  overlapHero = false,
  showPriceGuide = true,
}: GoldCalculatorWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<CalculatorTab>('buy')
  const [inputs, setInputs] = useState<BuyFormState>(defaultBuyState)
  const [submitted, setSubmitted] = useState<BuyFormState>(defaultBuyState)
  const [announcement, setAnnouncement] = useState('')
  const [currencyWarning, setCurrencyWarning] = useState<string | null>(null)

  const { quote, fx, fxLive, isStale, statusLabel, currency, setCurrency } = useMarket()

  const handleCurrencyChange = (nextCurrency: Currency) => {
    if (nextCurrency === currency) return
    const hasFlatMaking =
      inputs.makingMode === 'fixed' && toFiniteNumber(inputs.makingValue, 0) > 0
    const hasFlatPerGram =
      inputs.makingMode === 'per_gram' && toFiniteNumber(inputs.makingValue, 0) > 0
    const hasFlatDealer =
      inputs.dealerMode === 'fixed' && toFiniteNumber(inputs.dealerValue, 0) > 0

    if (hasFlatMaking || hasFlatPerGram || hasFlatDealer) {
      setCurrencyWarning(
        `Switched currency to ${nextCurrency}. Fixed/per-gram fees stay at their entered number — adjust them if needed.`
      )
    } else {
      setCurrencyWarning(null)
    }

    setCurrency(nextCurrency)
    setAnnouncement(`Currency changed to ${nextCurrency}.`)
  }

  const isMeltTab = activeTab === 'melt'
  const signedDealerValue =
    submitted.dealerDirection === 'discount'
      ? -Math.abs(toFiniteNumber(submitted.dealerValue, 0))
      : Math.abs(toFiniteNumber(submitted.dealerValue, 0))

  const estimateResult = calculateBuyEstimate({
    grossWeight: toFiniteNumber(submitted.weight, 0),
    unit: submitted.unit,
    deductionWeight: toFiniteNumber(submitted.deductionWeight, 0),
    deductionUnit: submitted.deductionUnit,
    purity: toPurityInput(submitted.purity),
    spotUsdPerOzt: quote.price,
    fxRate: fx.rates[currency],
    makingMode: isMeltTab ? 'fixed' : submitted.makingMode,
    makingValue: isMeltTab ? 0 : toFiniteNumber(submitted.makingValue, 0),
    dealerMode: isMeltTab ? 'none' : submitted.dealerMode,
    dealerValue: isMeltTab ? 0 : signedDealerValue,
    taxPercent: isMeltTab ? 0 : toFiniteNumber(submitted.tax, 0),
  })

  const dirty = JSON.stringify(inputs) !== JSON.stringify(submitted)

  const handleUpdate = <K extends keyof BuyFormState>(key: K, value: BuyFormState[K]) => {
    setInputs((current) => ({ ...current, [key]: value }))
    setAnnouncement('')
  }

  const handleCalculate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitted({ ...inputs, purity: { ...inputs.purity } })
    setAnnouncement(isMeltTab ? 'Melt value updated.' : 'Estimate updated.')
  }

  const handleReset = () => {
    setInputs(defaultBuyState)
    setSubmitted(defaultBuyState)
    setCurrencyWarning(null)
    setAnnouncement('Calculator reset.')
  }

  const spotPerOzt = calculateSpotPerOzt(quote.price, fx.rates[currency])
  const spotPerGram = calculateSpotPerGram24K(quote.price, fx.rates[currency])

  return (
    <>
      <section
        id="calculator"
        aria-label="Gold calculator suite"
        className={`${containerClass} relative z-10 scroll-mt-24 ${
          overlapHero ? '-mt-10' : 'pt-10 pb-6 sm:pt-12'
        }`}
      >
        <div
          data-no-print="true"
          role="tablist"
          aria-label="Calculator modes"
          className="mb-4 flex gap-1.5 overflow-x-auto rounded-2xl border border-[#e9e5dc] bg-white p-1.5 shadow-[0_6px_20px_#1725540a]"
        >
          {calculatorTabs.map(({ id, label, icon }) => {
            const selected = activeTab === id
            return (
              <button
                key={id}
                role="tab"
                type="button"
                aria-selected={selected}
                onClick={() => setActiveTab(id)}
                className={`inline-flex min-h-10 shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold whitespace-nowrap transition-colors sm:flex-1 sm:justify-center sm:text-sm ${
                  selected
                    ? 'bg-navy text-white shadow-sm'
                    : 'text-navy hover:bg-cream hover:text-gold-dark'
                }`}
              >
                <Icon
                  name={icon}
                  className={`size-4 ${selected ? 'text-gold-light' : 'text-gold-dark'}`}
                />
                {label}
              </button>
            )
          })}
        </div>

        {isStale && (
          <div
            data-no-print="true"
            className="mb-4 flex items-start gap-2 rounded-xl border border-warning/35 bg-gold-tint px-4 py-2.5 text-xs text-navy"
          >
            <Icon name="info" className="mt-0.5 size-4 text-warning" />
            <span>
              The displayed gold spot quote is older than 24 hours. Use the refresh
              button in the top spot ticker to check for a newer rate.
            </span>
          </div>
        )}

        {(activeTab === 'buy' || activeTab === 'melt') && (
          <div className="grid gap-5 lg:grid-cols-[1.36fr_1fr]">
            <CalculatorForm
              mode={activeTab}
              currency={currency}
              onCurrencyChange={handleCurrencyChange}
              inputs={inputs}
              spotPricePerGram={spotPerGram}
              spotPricePerOzt={spotPerOzt}
              fx={fx}
              fxLive={fxLive}
              currencyWarning={currencyWarning}
              onClearCurrencyWarning={() => setCurrencyWarning(null)}
              onUpdate={handleUpdate}
              onSubmit={handleCalculate}
              onReset={handleReset}
            />
            <EstimateCard
              mode={activeTab}
              currency={currency}
              grossWeight={submitted.weight}
              unit={submitted.unit}
              purityLabel={formatPurityLabel(submitted.purity)}
              result={estimateResult}
              dirty={dirty}
              announcement={announcement}
            />
          </div>
        )}

        {activeTab === 'scrap' && (
          <ScrapSellCalculatorPanel
            currency={currency}
            onCurrencyChange={handleCurrencyChange}
            quote={quote}
            fx={fx}
          />
        )}

        {activeTab === 'budget' && (
          <BudgetCalculatorPanel
            currency={currency}
            onCurrencyChange={handleCurrencyChange}
            quote={quote}
            fx={fx}
          />
        )}

        {activeTab === 'multi' && (
          <MultiItemCalculatorPanel
            currency={currency}
            onCurrencyChange={handleCurrencyChange}
            quote={quote}
            fx={fx}
          />
        )}

        {activeTab === 'coins' && (
          <UsCoinCalculatorPanel
            currency={currency}
            onCurrencyChange={handleCurrencyChange}
            quote={quote}
            fx={fx}
          />
        )}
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

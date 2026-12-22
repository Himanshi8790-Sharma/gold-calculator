'use client'

import { useState } from 'react'
import {
  currencyNames,
  formatMoney,
  formatWeight,
  unitLabels,
  type Currency,
  type FxRates,
  type GoldQuote,
  type Unit,
} from '@/lib/gold'
import {
  calculateByBudget,
  convertGramsToUnit,
  formatPurityPercent,
  toFiniteNumber,
  type ChargeMode,
  type DealerAdjustMode,
  type PurityInput,
} from '@/lib/goldMath'
import { US_SALES_TAX_NOTE } from '@/lib/usData'
import { inputClass } from '@/lib/styles'
import { Field, Select } from '@/components/common/FormFields'
import Icon from '@/components/common/Icon'
import PuritySelector, { type PuritySelection } from './PuritySelector'
import ResultActions from './ResultActions'

interface BudgetCalculatorPanelProps {
  currency: Currency
  onCurrencyChange: (currency: Currency) => void
  quote: GoldQuote
  fx: FxRates
}

const defaultPurity: PuritySelection = {
  isCustom: false,
  karat: 18,
  customMode: 'karat',
  customValue: '18',
}

export default function BudgetCalculatorPanel({
  currency,
  onCurrencyChange,
  quote,
  fx,
}: BudgetCalculatorPanelProps) {
  const [budget, setBudget] = useState('1000')
  const [unit, setUnit] = useState<Unit>('g')
  const [purity, setPurity] = useState<PuritySelection>(defaultPurity)
  const [makingMode, setMakingMode] = useState<ChargeMode>('percent')
  const [makingValue, setMakingValue] = useState('0')
  const [dealerMode, setDealerMode] = useState<DealerAdjustMode>('none')
  const [dealerValue, setDealerValue] = useState('0')
  const [tax, setTax] = useState('0')

  const resolvedPurity: PurityInput = purity.isCustom
    ? purity.customMode === 'karat'
      ? { mode: 'karat', karat: toFiniteNumber(purity.customValue, 0) }
      : { mode: 'fineness', fineness: toFiniteNumber(purity.customValue, 0) }
    : { mode: 'karat', karat: purity.karat }

  const purityLabel = purity.isCustom
    ? purity.customMode === 'karat'
      ? `${purity.customValue || 0}K`
      : `${purity.customValue || 0} fine`
    : `${purity.karat}K`

  const result = calculateByBudget({
    budget: toFiniteNumber(budget, 0),
    unit,
    purity: resolvedPurity,
    spotUsdPerOzt: quote.price,
    fxRate: fx.rates[currency],
    makingMode,
    makingValue: toFiniteNumber(makingValue, 0),
    dealerMode,
    dealerValue: toFiniteNumber(dealerValue, 0),
    taxPercent: toFiniteNumber(tax, 0),
  })

  const handleReset = () => {
    setBudget('1000')
    setUnit('g')
    setPurity(defaultPurity)
    setMakingMode('percent')
    setMakingValue('0')
    setDealerMode('none')
    setDealerValue('0')
    setTax('0')
  }

  const summaryText = [
    'Calculate Gold by Budget',
    `Budget: ${formatMoney(result.budget, currency)} ${currency}`,
    `Purity: ${purityLabel} (${formatPurityPercent(result.purityPercent)} pure)`,
    `Estimated alloy weight: ${formatWeight(result.maxAlloyGrams, 3)} g (${formatWeight(result.maxAlloyInUnit, 4)} ${unit})`,
    `Pure gold weight: ${formatWeight(result.maxFineGoldGrams, 3)} g (${formatWeight(result.maxFineGoldOzt, 4)} oz t)`,
    `Melt value: ${formatMoney(result.meltValue, currency)}`,
    `Making charges: ${formatMoney(result.makingCharge, currency)}`,
    `Dealer premium/discount: ${formatMoney(result.dealerAdjustment, currency)}`,
    `Sales tax: ${formatMoney(result.taxAmount, currency)}`,
    `Total cost check: ${formatMoney(result.totalUsed, currency)} ${currency}`,
  ].join('\n')

  return (
    <div className="grid gap-5 lg:grid-cols-[1.36fr_1fr]">
      <div className="min-w-0 rounded-2xl border border-[#e9e5dc] bg-white p-5 shadow-[0_8px_28px_#1725540c] sm:p-7">
        <div className="mb-5 flex items-start justify-between gap-2">
          <div className="flex items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-gold-soft text-gold-dark">
              <Icon name="wallet" className="size-[22px]" />
            </span>
            <div>
              <h2 className="text-[22px] leading-tight font-bold tracking-[-.04em] text-navy">
                Calculate Gold by Budget
              </h2>
              <p className="mt-0.5 text-sm text-muted">
                Reverse-calculate how much gold fits your target budget
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-muted hover:bg-cream"
          >
            <Icon name="reset" className="size-4" /> Reset
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-[1.15fr_1fr_1fr]">
          <div className="col-span-2 sm:col-span-1">
            <Field title="Currency">
              <Select
                value={currency}
                onChange={(val) => onCurrencyChange(val as Currency)}
              >
                {Object.entries(currencyNames).map(([code, name]) => (
                  <option key={code} value={code}>
                    {code} – {name}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
          <Field title="Your budget">
            <span className="relative block">
              <input
                type="number"
                inputMode="decimal"
                min="0.01"
                step="any"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className={`${inputClass} pr-14`}
              />
              <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs font-medium text-muted">
                {currency}
              </span>
            </span>
          </Field>
          <Field title="Display weight in">
            <Select value={unit} onChange={(val) => setUnit(val as Unit)}>
              {(Object.entries(unitLabels) as [Unit, string][]).map(([val, lbl]) => (
                <option key={val} value={val}>
                  {lbl}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <div className="mt-4">
          <PuritySelector idPrefix="budget" value={purity} onChange={setPurity} />
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div>
            <div className="mb-2 flex items-center justify-between gap-2">
              <label
                htmlFor="budget-making-input"
                className="text-sm font-semibold text-navy"
              >
                Making charges
              </label>
              <div className="flex gap-1 rounded-md border border-line bg-cream p-0.5 text-[11px] font-bold">
                {(
                  [
                    ['fixed', currency],
                    ['percent', '%'],
                    ['per_gram', '/g'],
                  ] as const
                ).map(([val, lbl]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setMakingMode(val)}
                    className={`rounded px-1.5 py-0.5 ${
                      makingMode === val
                        ? 'bg-navy text-white'
                        : 'text-muted hover:text-navy'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>
            <input
              id="budget-making-input"
              type="number"
              inputMode="decimal"
              min="0"
              step="any"
              value={makingValue}
              onChange={(e) => setMakingValue(e.target.value)}
              className={inputClass}
            />
          </div>

          <Field title="Sales tax (optional %)">
            <span className="relative block">
              <input
                type="number"
                inputMode="decimal"
                min="0"
                max="100"
                step="any"
                value={tax}
                onChange={(e) => setTax(e.target.value)}
                className={`${inputClass} pr-10`}
              />
              <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs font-medium text-muted">
                %
              </span>
            </span>
          </Field>
        </div>

        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <Field title="Dealer premium mode">
            <Select
              value={dealerMode}
              onChange={(val) => setDealerMode(val as DealerAdjustMode)}
            >
              <option value="none">None</option>
              <option value="percent">Percent of melt (%)</option>
              <option value="fixed">Flat fee ({currency})</option>
            </Select>
          </Field>
          <Field title="Dealer premium value">
            <input
              type="number"
              inputMode="decimal"
              min="0"
              step="any"
              disabled={dealerMode === 'none'}
              value={dealerValue}
              onChange={(e) => setDealerValue(e.target.value)}
              className={`${inputClass} disabled:opacity-50`}
            />
          </Field>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-muted">{US_SALES_TAX_NOTE}</p>
      </div>

      <section
        aria-live="polite"
        className="relative isolate flex min-w-0 flex-col overflow-hidden rounded-2xl border border-[#24365d] bg-navy-panel p-5 text-white shadow-[0_8px_28px_#17255426] sm:p-7"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-36 -right-24 -z-10 size-[360px] rounded-full border border-navy-border shadow-[0_0_0_25px_#ffffff06,0_0_0_52px_#ffffff05]"
        />
        <div className="flex items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-[#75674a] bg-gold/12 text-gold-light">
            <Icon name="scale" className="size-[22px]" />
          </span>
          <div>
            <h2 className="text-[22px] leading-tight font-bold tracking-[-.04em]">
              Gold You Can Buy
            </h2>
            <p className="text-xs text-[#b9c6df]">Reverse estimate from your budget</p>
          </div>
        </div>

        {!result.valid || !result.feasible ? (
          <div className="mt-5 rounded-xl border border-gold/40 bg-navy-surface/90 p-5 text-sm text-gold-light">
            {result.message || 'Enter a valid budget to calculate weight.'}
          </div>
        ) : (
          <>
            <div className="mt-5 rounded-xl border border-[#3b4a6c] bg-navy-surface/92 px-4 py-4 sm:px-5">
              <p className="text-xs font-bold tracking-[0.08em] text-[#e0e7f5] uppercase">
                Estimated {purityLabel} Weight
              </p>
              <p className="mt-1 font-bold tracking-[-.05em] break-all text-gold-light tabular-nums text-[clamp(2rem,3.4vw,3.15rem)] leading-tight">
                {formatWeight(result.maxAlloyInUnit, 4)}{' '}
                <span className="text-base font-semibold tracking-normal text-[#e0e7f5]">
                  {unit}
                </span>
              </p>
              <p className="mt-1 text-xs text-[#ced8ec] tabular-nums">
                {formatWeight(result.maxAlloyGrams, 3)} g ·{' '}
                {formatWeight(convertGramsToUnit(result.maxAlloyGrams, 'oz t'), 4)} oz t ·{' '}
                {formatWeight(convertGramsToUnit(result.maxAlloyGrams, 'dwt'), 3)} dwt ·{' '}
                {formatWeight(convertGramsToUnit(result.maxAlloyGrams, 'gr'), 1)} gr
              </p>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2.5 text-xs tabular-nums">
              <div className="rounded-xl border border-[#3b4a6c] bg-navy-deep/55 px-3.5 py-2.5">
                <p className="text-[#b9c6df]">Pure gold weight</p>
                <p className="mt-0.5 font-bold text-white">
                  {formatWeight(result.maxFineGoldGrams, 3)} g
                </p>
                <p className="text-[#b9c6df]">{formatWeight(result.maxFineGoldOzt, 4)} oz t</p>
              </div>
              <div className="rounded-xl border border-[#3b4a6c] bg-navy-deep/55 px-3.5 py-2.5">
                <p className="text-[#b9c6df]">{purityLabel} metal rate</p>
                <p className="mt-0.5 font-bold text-white">
                  {formatMoney(result.ratePerGram, currency)} / g
                </p>
                <p className="text-[#b9c6df]">{formatPurityPercent(result.purityPercent)} pure</p>
              </div>
            </div>

            <dl className="mt-4 grid gap-0 text-sm tabular-nums">
              <div className="flex justify-between gap-3 py-2">
                <dt className="text-[#d4ddf0]">Gold melt value</dt>
                <dd className="font-semibold text-white">
                  {formatMoney(result.meltValue, currency)}
                </dd>
              </div>
              <div className="flex justify-between gap-3 py-2">
                <dt className="text-[#d4ddf0]">Making charges</dt>
                <dd className="font-semibold">
                  {formatMoney(result.makingCharge, currency)}
                </dd>
              </div>
              {Math.abs(result.dealerAdjustment) >= 0.005 && (
                <div className="flex justify-between gap-3 py-2">
                  <dt className="text-[#d4ddf0]">Dealer premium</dt>
                  <dd className="font-semibold">
                    {formatMoney(result.dealerAdjustment, currency)}
                  </dd>
                </div>
              )}
              <div className="flex justify-between gap-3 py-2">
                <dt className="text-[#d4ddf0]">Sales tax</dt>
                <dd className="font-semibold">
                  {formatMoney(result.taxAmount, currency)}
                </dd>
              </div>
              <div className="mt-2 flex items-start justify-between gap-3 border-t border-[#435172] pt-3 font-bold">
                <dt>Budget check</dt>
                <dd className="text-[21px] text-gold-light">
                  {formatMoney(result.totalUsed, currency)}
                </dd>
              </div>
            </dl>

            <ResultActions summaryText={summaryText} />
          </>
        )}
      </section>
    </div>
  )
}

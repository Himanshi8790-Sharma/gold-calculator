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
  calculateScrapPayout,
  formatPurityPercent,
  toFiniteNumber,
  type PurityInput,
} from '@/lib/goldMath'
import { inputClass } from '@/lib/styles'
import { Field, Select } from '@/components/common/FormFields'
import Icon from '@/components/common/Icon'
import PuritySelector, { type PuritySelection } from './PuritySelector'
import ResultActions from './ResultActions'

interface ScrapSellCalculatorPanelProps {
  currency: Currency
  onCurrencyChange: (currency: Currency) => void
  quote: GoldQuote
  fx: FxRates
}

const payoutPresets = [
  { label: 'Pawn (60%)', value: '60' },
  { label: 'Scrap (70%)', value: '70' },
  { label: 'Refiner (85%)', value: '85' },
  { label: 'Coin Shop (95%)', value: '95' },
] as const

const defaultPurity: PuritySelection = {
  isCustom: false,
  karat: 14,
  customMode: 'karat',
  customValue: '14',
}

export default function ScrapSellCalculatorPanel({
  currency,
  onCurrencyChange,
  quote,
  fx,
}: ScrapSellCalculatorPanelProps) {
  const [weight, setWeight] = useState('10')
  const [unit, setUnit] = useState<Unit>('g')
  const [deductionWeight, setDeductionWeight] = useState('0')
  const [deductionUnit, setDeductionUnit] = useState<Unit>('g')
  const [purity, setPurity] = useState<PuritySelection>(defaultPurity)
  const [payoutPct, setPayoutPct] = useState('70')
  const [refiningMode, setRefiningMode] = useState<'fixed' | 'percent'>('fixed')
  const [refiningValue, setRefiningValue] = useState('0')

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

  const result = calculateScrapPayout({
    grossWeight: toFiniteNumber(weight, 0),
    unit,
    deductionWeight: toFiniteNumber(deductionWeight, 0),
    deductionUnit,
    purity: resolvedPurity,
    spotUsdPerOzt: quote.price,
    fxRate: fx.rates[currency],
    payoutPercent: toFiniteNumber(payoutPct, 0),
    refiningMode,
    refiningValue: toFiniteNumber(refiningValue, 0),
  })

  const handleReset = () => {
    setWeight('10')
    setUnit('g')
    setDeductionWeight('0')
    setDeductionUnit('g')
    setPurity(defaultPurity)
    setPayoutPct('70')
    setRefiningMode('fixed')
    setRefiningValue('0')
  }

  const summaryText = [
    'Scrap Gold / Sell Payout Estimate',
    `Item: ${weight} ${unit} of ${purityLabel} (deduction: ${deductionWeight || 0} ${deductionUnit})`,
    `Pure gold weight: ${formatWeight(result.fineGoldGrams, 3)} g (${formatWeight(result.fineGoldOzt, 4)} oz t)`,
    `Melt value: ${formatMoney(result.meltValue, currency)} ${currency}`,
    `Dealer payout rate: ${result.payoutPercent}%`,
    `Offer before fees: ${formatMoney(result.offerBeforeFees, currency)}`,
    `Refining / assay fee: ${formatMoney(result.refiningFee, currency)}`,
    `Estimated payout: ${formatMoney(result.estimatedPayout, currency)} ${currency}`,
    `Effective payout of melt: ${result.effectivePayoutPercent.toFixed(1)}%`,
  ].join('\n')

  return (
    <div className="grid gap-5 lg:grid-cols-[1.36fr_1fr]">
      <div className="min-w-0 rounded-2xl border border-[#e9e5dc] bg-white p-5 shadow-[0_8px_28px_#1725540c] sm:p-7">
        <div className="mb-5 flex items-start justify-between gap-2">
          <div className="flex items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-gold-soft text-gold-dark">
              <Icon name="scale" className="size-[22px]" />
            </span>
            <div>
              <h2 className="text-[22px] leading-tight font-bold tracking-[-.04em] text-navy">
                Scrap Gold / Sell Value
              </h2>
              <p className="mt-0.5 text-sm text-muted">
                Estimate dealer payout after stone deduction, payout %, and refining fees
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
          <Field title="Gross weight">
            <input
              type="number"
              inputMode="decimal"
              min="0.000001"
              step="any"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              className={inputClass}
            />
          </Field>
          <Field title="Weight unit">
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
          <PuritySelector idPrefix="scrap" value={purity} onChange={setPurity} />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <Field title="Stone / non-gold deduction">
            <input
              type="number"
              inputMode="decimal"
              min="0"
              step="any"
              value={deductionWeight}
              onChange={(e) => setDeductionWeight(e.target.value)}
              className={inputClass}
            />
          </Field>
          <Field title="Deduction unit">
            <Select
              value={deductionUnit}
              onChange={(val) => setDeductionUnit(val as Unit)}
            >
              {(Object.entries(unitLabels) as [Unit, string][]).map(([val, lbl]) => (
                <option key={val} value={val}>
                  {lbl}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div>
            <Field title="Dealer payout (% of melt)">
              <span className="relative block">
                <input
                  type="number"
                  inputMode="decimal"
                  min="0"
                  max="120"
                  step="any"
                  value={payoutPct}
                  onChange={(e) => setPayoutPct(e.target.value)}
                  className={`${inputClass} pr-10`}
                />
                <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs font-medium text-muted">
                  %
                </span>
              </span>
            </Field>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {payoutPresets.map((preset) => (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() => setPayoutPct(preset.value)}
                  className={`rounded-md border px-2 py-1 text-[11px] font-bold transition-colors ${
                    payoutPct === preset.value
                      ? 'border-[#ac8029] bg-[#fcf2d7] text-navy'
                      : 'border-line bg-cream text-muted hover:border-gold hover:text-navy'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between gap-2">
              <label htmlFor="refining-input" className="text-sm font-semibold text-navy">
                Refining / melting fee
              </label>
              <div className="flex gap-1 rounded-md border border-line bg-cream p-0.5 text-[11px] font-bold">
                {(
                  [
                    ['fixed', currency],
                    ['percent', '%'],
                  ] as const
                ).map(([val, lbl]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setRefiningMode(val)}
                    className={`rounded px-1.5 py-0.5 ${
                      refiningMode === val
                        ? 'bg-navy text-white'
                        : 'text-muted hover:text-navy'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>
            <span className="relative block">
              <input
                id="refining-input"
                type="number"
                inputMode="decimal"
                min="0"
                step="any"
                value={refiningValue}
                onChange={(e) => setRefiningValue(e.target.value)}
                className={`${inputClass} pr-14`}
              />
              <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs font-medium text-muted">
                {refiningMode === 'percent' ? '%' : currency}
              </span>
            </span>
          </div>
        </div>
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
            <Icon name="coins" className="size-[22px]" />
          </span>
          <div>
            <h2 className="text-[22px] leading-tight font-bold tracking-[-.04em]">
              Estimated Payout
            </h2>
            <p className="text-xs text-[#b9c6df]">What a buyer may offer vs. melt value</p>
          </div>
        </div>

        {!result.valid ? (
          <div className="mt-5 rounded-xl border border-gold/40 bg-navy-surface/90 p-5 text-sm text-gold-light">
            {result.error}
          </div>
        ) : (
          <>
            <div className="mt-5 rounded-xl border border-[#3b4a6c] bg-navy-surface/92 px-4 py-4 sm:px-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-bold tracking-[0.08em] text-[#e0e7f5] uppercase">
                  Estimated Net Payout
                </p>
                <span className="rounded-full bg-gold/18 px-2.5 py-0.5 text-[11px] font-bold text-gold-light tabular-nums">
                  {result.effectivePayoutPercent.toFixed(1)}% of melt
                </span>
              </div>
              <p className="mt-1 font-bold tracking-[-.05em] break-all text-gold-light tabular-nums text-[clamp(2rem,3.4vw,3.15rem)] leading-tight">
                {formatMoney(result.estimatedPayout, currency)}{' '}
                <span className="text-sm font-semibold tracking-normal text-[#e0e7f5]">
                  {currency}
                </span>
              </p>
              <p className="mt-1 text-sm text-[#ced8ec]">
                {formatWeight(result.netGrams, 3)} g net · {purityLabel} (
                {formatPurityPercent(result.purityPercent)} pure)
              </p>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2.5 text-xs tabular-nums">
              <div className="rounded-xl border border-[#3b4a6c] bg-navy-deep/55 px-3.5 py-2.5">
                <p className="text-[#b9c6df]">Pure gold weight</p>
                <p className="mt-0.5 font-bold text-white">
                  {formatWeight(result.fineGoldGrams, 3)} g
                </p>
                <p className="text-[#b9c6df]">{formatWeight(result.fineGoldOzt, 4)} oz t</p>
              </div>
              <div className="rounded-xl border border-[#3b4a6c] bg-navy-deep/55 px-3.5 py-2.5">
                <p className="text-[#b9c6df]">Dealer spread</p>
                <p className="mt-0.5 font-bold text-white">
                  {formatMoney(result.dealerSpread, currency)}
                </p>
                <p className="text-[#b9c6df]">below melt value</p>
              </div>
            </div>

            <dl className="mt-4 grid gap-0 text-sm tabular-nums">
              <div className="flex justify-between gap-3 py-2">
                <dt className="text-[#d4ddf0]">Full melt value (100%)</dt>
                <dd className="font-semibold text-white">
                  {formatMoney(result.meltValue, currency)}
                </dd>
              </div>
              <div className="flex justify-between gap-3 py-2">
                <dt className="text-[#d4ddf0]">
                  Buyer offer ({result.payoutPercent}%)
                </dt>
                <dd className="font-semibold">
                  {formatMoney(result.offerBeforeFees, currency)}
                </dd>
              </div>
              <div className="flex justify-between gap-3 py-2">
                <dt className="text-[#d4ddf0]">Refining / melting fee</dt>
                <dd className="font-semibold text-[#fca5a5]">
                  −{formatMoney(result.refiningFee, currency)}
                </dd>
              </div>
              <div className="mt-2 flex items-start justify-between gap-3 border-t border-[#435172] pt-3 font-bold">
                <dt>Estimated payout</dt>
                <dd className="text-[21px] text-gold-light">
                  {formatMoney(result.estimatedPayout, currency)}
                </dd>
              </div>
            </dl>

            {result.warnings.length > 0 && (
              <ul className="mt-3 grid gap-1 text-xs text-gold-light">
                {result.warnings.map((w) => (
                  <li key={w} className="rounded-lg border border-gold/30 bg-gold/10 px-3 py-1.5">
                    {w}
                  </li>
                ))}
              </ul>
            )}

            <ResultActions summaryText={summaryText} />
          </>
        )}

        <div className="mt-auto pt-3">
          <p className="rounded-lg border border-[#3b4a6c] bg-navy-surface px-3 py-2 text-xs text-[#dce5f6]">
            Actual US payout percentages vary widely by buyer (pawn shops, jewelers,
            coin shops, and mail-in refiners).
          </p>
        </div>
      </section>
    </div>
  )
}

'use client'

import { useState, type FormEvent } from 'react'
import {
  currencyNames,
  formatDateTime,
  formatMoney,
  type Currency,
  type FeedStatus,
  type FxRates,
  type GoldQuote,
} from '@/lib/gold'
import type { ChargeMode } from '@/lib/goldMath'
import { US_SALES_TAX_NOTE } from '@/lib/usData'
import Icon from '@/components/common/Icon'
import {
  UNIFIED_PURITY_OPTIONS,
  UNIFIED_UNIT_OPTIONS,
  type UnifiedPurityId,
  type UnifiedUnit,
} from './CalculatorForm'

export type TradeMode = 'buy' | 'sell'

export interface BuySellFormState {
  weight: string
  unit: UnifiedUnit
  purityId: UnifiedPurityId
  useCustomSpot: boolean
  customSpotPrice: string
  // Buy-only options
  makingMode: ChargeMode
  makingValue: string
  salesTax: string
  // Sell-only options
  dealerDeductionMode: 'percent' | 'fixed'
  dealerDeductionValue: string
  // Shared optional flat fee
  additionalFees: string
}

interface BuySellCalculatorFormProps {
  mode: TradeMode
  onModeChange: (mode: TradeMode) => void
  currency: Currency
  onCurrencyChange: (currency: Currency) => void
  inputs: BuySellFormState
  quote: GoldQuote
  fx: FxRates
  fxLive: boolean
  feed: FeedStatus
  isRefreshing: boolean
  onRefresh: () => Promise<void>
  onWeightUnitChange: (unit: UnifiedUnit) => void
  onUpdate: <K extends keyof BuySellFormState>(key: K, value: BuySellFormState[K]) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  onReset: () => void
  currencyWarning?: string | null
  onClearCurrencyWarning?: () => void
  validationError?: string | null
}

const lightInputClass =
  'h-11 w-full min-w-0 rounded-lg border border-[#d6dae3] bg-[#fcfcfe] px-3 text-sm font-semibold text-navy placeholder-[#8b95a7] transition-colors focus:border-[#9a701e] focus:outline-none'

function SectionLabel({ text }: { text: string }) {
  return (
    <span className="inline-flex items-center text-xs font-bold tracking-[0.04em] text-navy uppercase">
      {text}
    </span>
  )
}

export default function BuySellCalculatorForm({
  mode,
  onModeChange,
  currency,
  onCurrencyChange,
  inputs,
  quote,
  fx,
  fxLive,
  feed,
  isRefreshing,
  onRefresh,
  onWeightUnitChange,
  onUpdate,
  onSubmit,
  onReset,
  currencyWarning,
  onClearCurrencyWarning,
  validationError,
}: BuySellCalculatorFormProps) {
  const [showAdvanced, setShowAdvanced] = useState(false)
  const isSell = mode === 'sell'

  const spotStatus = (() => {
    if (inputs.useCustomSpot) {
      return {
        label: 'Custom Price',
        dotClass: 'bg-gold',
        pillClass: 'border-gold/45 bg-gold-soft text-gold-dark',
      }
    }
    if (feed === 'checking' || isRefreshing) {
      return {
        label: 'Updating',
        dotClass: 'bg-warning animate-pulse',
        pillClass: 'border-gold-border bg-gold-tint text-gold-dark',
      }
    }
    if (feed === 'live') {
      return {
        label: 'Live Price',
        dotClass: 'bg-success',
        pillClass: 'border-[#cfe5d7] bg-[#f1fbf5] text-[#1e5c3a]',
      }
    }
    if (feed === 'delayed' || feed === 'stale') {
      return {
        label: 'Stale Price',
        dotClass: 'bg-warning',
        pillClass: 'border-[#f0d9b5] bg-[#fff8ec] text-[#8a5713]',
      }
    }
    return {
      label: 'Reference Quote',
      dotClass: 'bg-[#dc2626]',
      pillClass: 'border-[#f3c6c6] bg-[#fef2f2] text-[#991b1b]',
    }
  })()

  const convertedApiSpot = quote.price * fx.rates[currency]

  const handleToggleCustomSpot = () => {
    if (!inputs.useCustomSpot) {
      onUpdate('useCustomSpot', true)
      if (!inputs.customSpotPrice) {
        onUpdate('customSpotPrice', convertedApiSpot.toFixed(2))
      }
    } else {
      onUpdate('useCustomSpot', false)
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="flex min-w-0 flex-col rounded-2xl border border-[#e9e5dc] bg-white p-5 shadow-[0_8px_28px_#1725540c] sm:p-6"
    >
      {/* Top Buy Gold / Sell Gold Pill Toggle + Reset */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div
          role="tablist"
          aria-label="Buy or sell gold mode"
          className="inline-grid grid-cols-2 rounded-full border border-[#e6e8ee] bg-[#f4f5f8] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={!isSell}
            onClick={() => onModeChange('buy')}
            className={`inline-flex min-h-9 items-center justify-center gap-2 rounded-full px-4 py-1.5 text-xs font-bold whitespace-nowrap transition-all sm:px-5 sm:text-sm ${
              !isSell
                ? 'bg-navy text-white shadow-[0_2px_8px_rgba(23,37,84,0.22)]'
                : 'text-navy hover:text-gold-dark'
            }`}
          >
            <Icon
              name="cart"
              className={`size-4 ${!isSell ? 'text-gold-light' : 'text-navy/70'}`}
            />
            Buy Gold
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isSell}
            onClick={() => onModeChange('sell')}
            className={`inline-flex min-h-9 items-center justify-center gap-2 rounded-full px-4 py-1.5 text-xs font-bold whitespace-nowrap transition-all sm:px-5 sm:text-sm ${
              isSell
                ? 'bg-navy text-white shadow-[0_2px_8px_rgba(23,37,84,0.22)]'
                : 'text-navy hover:text-gold-dark'
            }`}
          >
            <Icon
              name="tag"
              className={`size-4 ${isSell ? 'text-gold-light' : 'text-navy/70'}`}
            />
            Sell Gold
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            setShowAdvanced(false)
            onReset()
          }}
          className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2 text-xs font-semibold text-muted transition-colors hover:bg-cream hover:text-navy sm:text-sm"
        >
          <Icon name="reset" className="size-3.5" /> Reset
        </button>
      </div>

      {/* Enter Gold Weight + Unit + Currency */}
      <div>
        <div className="mb-2">
          <SectionLabel text="Enter Gold Weight" />
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-[1.15fr_1fr_1fr]">
          <label className="col-span-2 grid min-w-0 gap-1 text-xs font-semibold text-navy sm:col-span-1">
            Currency
            <span className="relative block">
              <select
                value={currency}
                onChange={(e) => onCurrencyChange(e.target.value as Currency)}
                className={`${lightInputClass} appearance-none pr-8`}
              >
                {Object.entries(currencyNames).map(([code, name]) => (
                  <option key={code} value={code}>
                    {code} – {name}
                  </option>
                ))}
              </select>
              <Icon
                name="down"
                className="pointer-events-none absolute top-3.5 right-2.5 size-4 text-muted"
              />
            </span>
          </label>

          <label className="grid min-w-0 gap-1 text-xs font-semibold text-navy">
            Gold weight
            <input
              required
              min="0.000001"
              max="1000000000"
              step="any"
              type="number"
              inputMode="decimal"
              value={inputs.weight}
              onChange={(e) => onUpdate('weight', e.target.value)}
              className={`${lightInputClass} tabular-nums`}
            />
          </label>

          <label className="grid min-w-0 gap-1 text-xs font-semibold text-navy">
            Weight unit
            <span className="relative block">
              <select
                value={inputs.unit}
                onChange={(e) => onWeightUnitChange(e.target.value as UnifiedUnit)}
                className={`${lightInputClass} appearance-none pr-8`}
              >
                {UNIFIED_UNIT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <Icon
                name="down"
                className="pointer-events-none absolute top-3.5 right-2.5 size-4 text-muted"
              />
            </span>
          </label>
        </div>
      </div>

      {/* Select Gold Purity (6 Cards Only) */}
      <fieldset className="mt-4 min-w-0">
        <legend className="mb-2">
          <SectionLabel text="Select Gold Purity" />
        </legend>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {UNIFIED_PURITY_OPTIONS.map((option) => {
            const selected = inputs.purityId === option.id
            return (
              <label key={option.id} className="relative min-w-0 cursor-pointer">
                <input
                  type="radio"
                  name="buysell-purity"
                  value={option.id}
                  checked={selected}
                  onChange={() => onUpdate('purityId', option.id)}
                  className="peer sr-only"
                />
                <span
                  className={`flex min-h-[52px] flex-col items-center justify-center rounded-lg border px-1 py-1.5 text-center transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-navy ${
                    selected
                      ? 'border-[#ac8029] bg-[#fcf2d7] text-navy shadow-[inset_0_0_0_1px_rgba(172,128,41,0.2)]'
                      : 'border-[#dcdfe6] bg-[#fcfcfe] text-navy hover:border-gold'
                  }`}
                >
                  <span className="text-sm font-bold leading-tight">{option.title}</span>
                  <span className="mt-0.5 text-[10px] font-medium leading-none text-muted tabular-nums">
                    {option.subtitle}
                  </span>
                </span>
              </label>
            )
          })}
        </div>
      </fieldset>

      {/* 24K Spot Price Strip */}
      <div className="mt-4 rounded-xl border border-gold-border bg-gold-tint/80 px-3.5 py-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <SectionLabel text="24K Spot Price" />
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-bold ${spotStatus.pillClass}`}
            >
              <span className={`size-1.5 rounded-full ${spotStatus.dotClass}`} />
              {spotStatus.label}
            </span>
            <button
              type="button"
              onClick={() => void onRefresh()}
              disabled={isRefreshing}
              aria-label="Refresh spot price"
              title="Refresh spot price"
              className="inline-flex size-7 items-center justify-center rounded-md border border-gold-border bg-white text-navy transition-colors hover:border-gold disabled:opacity-50"
            >
              <Icon
                name="refresh"
                className={`size-3.5 ${isRefreshing ? 'animate-spin' : ''}`}
              />
            </button>
          </div>
        </div>

        <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <div className="min-w-0">
            <p className="text-base font-extrabold text-navy tabular-nums">
              {formatMoney(quote.price, 'USD')}{' '}
              <span className="text-xs font-medium text-muted">USD / oz t</span>
              {currency !== 'USD' && (
                <span className="ml-2 text-xs font-semibold text-gold-dark">
                  ({formatMoney(convertedApiSpot, currency)} {currency} ·{' '}
                  {fxLive ? 'daily' : 'ref'} FX)
                </span>
              )}
            </p>
            <p className="text-[11px] text-muted">
              Updated: <time dateTime={quote.updatedAt}>{formatDateTime(quote.updatedAt)}</time>
            </p>
          </div>

          <button
            type="button"
            aria-pressed={inputs.useCustomSpot}
            onClick={handleToggleCustomSpot}
            className={`text-xs font-bold underline-offset-2 transition-colors ${
              inputs.useCustomSpot
                ? 'text-gold-dark underline'
                : 'text-navy hover:text-gold-dark hover:underline'
            }`}
          >
            {inputs.useCustomSpot ? 'Use live API price' : '+ Custom spot price'}
          </button>
        </div>

        {inputs.useCustomSpot && (
          <label className="mt-2.5 grid gap-1 text-xs font-semibold text-navy">
            Custom 24K spot price ({currency} / troy oz)
            <span className="relative block">
              <input
                required
                type="number"
                inputMode="decimal"
                min="0.01"
                max="1000000000"
                step="any"
                value={inputs.customSpotPrice}
                onChange={(e) => onUpdate('customSpotPrice', e.target.value)}
                placeholder={`e.g. ${convertedApiSpot.toFixed(2)}`}
                className={`${lightInputClass} h-10 bg-white pr-20 tabular-nums`}
              />
              <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-[11px] font-medium text-muted">
                {currency} / oz t
              </span>
            </span>
          </label>
        )}
      </div>

      {/* Advanced Options (Dynamic for Buy Gold vs Sell Gold, collapsed by default) */}
      <div className="mt-3.5 rounded-xl border border-line bg-[#fcfcfe]">
        <button
          type="button"
          aria-expanded={showAdvanced}
          onClick={() => setShowAdvanced((prev) => !prev)}
          className="flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left transition-colors hover:bg-cream/60"
        >
          <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <SectionLabel text="Advanced Options" />
            <span className="text-xs text-muted">
              {isSell
                ? '(Dealer deduction, additional fees)'
                : '(Making charges, fees, sales tax)'}
            </span>
          </span>
          <Icon
            name="down"
            className={`size-4 shrink-0 text-muted transition-transform ${
              showAdvanced ? 'rotate-180' : ''
            }`}
          />
        </button>

        {showAdvanced && (
          <div className="grid gap-3 border-t border-line px-3.5 py-3.5">
            {!isSell ? (
              <>
                <div>
                  <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor="buysell-making-input"
                      className="text-xs font-semibold text-navy"
                    >
                      Making Charges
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
                          onClick={() => onUpdate('makingMode', val)}
                          className={`rounded px-2 py-0.5 transition-colors ${
                            inputs.makingMode === val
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
                      id="buysell-making-input"
                      type="number"
                      inputMode="decimal"
                      min="0"
                      max="1000000000000"
                      step="any"
                      value={inputs.makingValue}
                      onChange={(e) => onUpdate('makingValue', e.target.value)}
                      className={`${lightInputClass} h-10 bg-white pr-16 tabular-nums`}
                    />
                    <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-[11px] font-medium text-muted">
                      {inputs.makingMode === 'percent'
                        ? '%'
                        : inputs.makingMode === 'per_gram'
                          ? `${currency}/g`
                          : currency}
                    </span>
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <label className="grid min-w-0 gap-1 text-xs font-semibold text-navy">
                    Additional Fees
                    <span className="relative block">
                      <input
                        type="number"
                        inputMode="decimal"
                        min="0"
                        max="1000000000000"
                        step="any"
                        value={inputs.additionalFees}
                        onChange={(e) => onUpdate('additionalFees', e.target.value)}
                        className={`${lightInputClass} h-10 bg-white pr-12 tabular-nums`}
                      />
                      <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-[11px] font-medium text-muted">
                        {currency}
                      </span>
                    </span>
                  </label>

                  <label className="grid min-w-0 gap-1 text-xs font-semibold text-navy">
                    Sales Tax (optional)
                    <span className="relative block">
                      <input
                        type="number"
                        inputMode="decimal"
                        min="0"
                        max="100"
                        step="any"
                        value={inputs.salesTax}
                        onChange={(e) => onUpdate('salesTax', e.target.value)}
                        className={`${lightInputClass} h-10 bg-white pr-9 tabular-nums`}
                      />
                      <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-[11px] font-medium text-muted">
                        %
                      </span>
                    </span>
                  </label>
                </div>

                <p className="text-[11px] leading-relaxed text-muted">{US_SALES_TAX_NOTE}</p>
              </>
            ) : (
              <>
                <div>
                  <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor="buysell-deduction-input"
                      className="text-xs font-semibold text-navy"
                    >
                      Dealer Deduction
                    </label>
                    <div className="flex gap-1 rounded-md border border-line bg-cream p-0.5 text-[11px] font-bold">
                      {(
                        [
                          ['percent', '%'],
                          ['fixed', currency],
                        ] as const
                      ).map(([val, lbl]) => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => onUpdate('dealerDeductionMode', val)}
                          className={`rounded px-2 py-0.5 transition-colors ${
                            inputs.dealerDeductionMode === val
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
                      id="buysell-deduction-input"
                      type="number"
                      inputMode="decimal"
                      min="0"
                      max={inputs.dealerDeductionMode === 'percent' ? '100' : '1000000000000'}
                      step="any"
                      value={inputs.dealerDeductionValue}
                      onChange={(e) => onUpdate('dealerDeductionValue', e.target.value)}
                      className={`${lightInputClass} h-10 bg-white pr-14 tabular-nums`}
                    />
                    <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-[11px] font-medium text-muted">
                      {inputs.dealerDeductionMode === 'percent' ? '%' : currency}
                    </span>
                  </span>
                </div>

                <label className="grid min-w-0 gap-1 text-xs font-semibold text-navy">
                  Additional Fees (optional)
                  <span className="relative block">
                    <input
                      type="number"
                      inputMode="decimal"
                      min="0"
                      max="1000000000000"
                      step="any"
                      value={inputs.additionalFees}
                      onChange={(e) => onUpdate('additionalFees', e.target.value)}
                      className={`${lightInputClass} h-10 bg-white pr-12 tabular-nums`}
                    />
                    <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-[11px] font-medium text-muted">
                      {currency}
                    </span>
                  </span>
                </label>

                <p className="text-[11px] leading-relaxed text-muted">
                  Sell payout equals Gold Value minus Dealer Deduction and Additional Fees.
                  Actual buyer offers vary by dealer, condition, and refining costs.
                </p>
              </>
            )}
          </div>
        )}
      </div>

      {currencyWarning && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-warning/35 bg-gold-tint px-3 py-2 text-xs text-navy">
          <span>{currencyWarning}</span>
          {onClearCurrencyWarning && (
            <button
              type="button"
              onClick={onClearCurrencyWarning}
              className="font-bold text-gold-dark underline"
            >
              Dismiss
            </button>
          )}
        </div>
      )}

      {validationError && (
        <div
          role="alert"
          className="mt-3 rounded-lg border border-[#f3c6c6] bg-[#fef2f2] px-3 py-2 text-xs font-semibold text-[#991b1b]"
        >
          {validationError}
        </div>
      )}

      <button
        type="submit"
        className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-gold px-4 py-2.5 text-sm font-bold text-[#241c0b] transition-colors hover:bg-gold-hover"
      >
        <Icon name={isSell ? 'tag' : 'calculator'} className="size-[18px]" />
        {isSell ? 'Calculate Estimated Payout' : 'Calculate Gold Value'}
        <Icon name="arrow" className="size-[17px]" />
      </button>
    </form>
  )
}

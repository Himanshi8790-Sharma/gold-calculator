'use client'

import { useState, type FormEvent } from 'react'
import {
  currencyNames,
  formatMoney,
  unitLabels,
  type Currency,
  type FxRates,
  type Unit,
} from '@/lib/gold'
import type { ChargeMode, DealerAdjustMode } from '@/lib/goldMath'
import { US_SALES_TAX_NOTE } from '@/lib/usData'
import { inputClass } from '@/lib/styles'
import { Field, Select } from '@/components/common/FormFields'
import Icon from '@/components/common/Icon'
import PuritySelector, { type PuritySelection } from './PuritySelector'

export interface BuyFormState {
  weight: string
  unit: Unit
  deductionWeight: string
  deductionUnit: Unit
  purity: PuritySelection
  makingMode: ChargeMode
  makingValue: string
  dealerMode: DealerAdjustMode
  dealerDirection: 'premium' | 'discount'
  dealerValue: string
  tax: string
}

interface CalculatorFormProps {
  mode: 'buy' | 'melt'
  currency: Currency
  onCurrencyChange: (currency: Currency) => void
  inputs: BuyFormState
  spotPricePerGram: number
  spotPricePerOzt: number
  fx: FxRates
  fxLive: boolean
  currencyWarning?: string | null
  onClearCurrencyWarning?: () => void
  onUpdate: <K extends keyof BuyFormState>(key: K, value: BuyFormState[K]) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  onReset: () => void
}

export default function CalculatorForm({
  mode,
  currency,
  onCurrencyChange,
  inputs,
  spotPricePerGram,
  spotPricePerOzt,
  fx,
  fxLive,
  currencyWarning,
  onClearCurrencyWarning,
  onUpdate,
  onSubmit,
  onReset,
}: CalculatorFormProps) {
  const [showAdvanced, setShowAdvanced] = useState(false)
  const isMeltOnly = mode === 'melt'

  return (
    <form
      onSubmit={onSubmit}
      className="min-w-0 rounded-2xl border border-[#e9e5dc] bg-white p-5 shadow-[0_8px_28px_#1725540c] sm:p-7"
    >
      <div className="mb-5 flex items-start justify-between gap-2">
        <div className="flex items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-gold-soft text-gold-dark">
            <Icon name={isMeltOnly ? 'flame' : 'calculator'} className="size-[22px]" />
          </span>
          <div>
            <h2 className="text-[22px] leading-tight font-bold tracking-[-.04em] text-navy">
              {isMeltOnly ? 'Gold Melt Value Calculator' : 'Gold Value / Buy Calculator'}
            </h2>
            <p className="mt-0.5 text-sm text-muted">
              {isMeltOnly
                ? 'Calculate pure gold metal value with zero fees or tax'
                : 'Enter your gold details below'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onReset}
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
              onChange={(value) => onCurrencyChange(value as Currency)}
            >
              {Object.entries(currencyNames).map(([code, name]) => (
                <option key={code} value={code}>
                  {code} – {name}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <Field title="Gold weight">
          <input
            required
            min="0.000001"
            max="1000000000"
            step="any"
            type="number"
            inputMode="decimal"
            value={inputs.weight}
            onChange={(e) => onUpdate('weight', e.target.value)}
            className={inputClass}
          />
        </Field>

        <Field title="Weight unit">
          <Select
            value={inputs.unit}
            onChange={(value) => onUpdate('unit', value as Unit)}
          >
            {(Object.entries(unitLabels) as [Unit, string][]).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <div className="mt-4">
        <PuritySelector
          idPrefix={mode}
          value={inputs.purity}
          onChange={(next) => onUpdate('purity', next)}
        />
      </div>

      {isMeltOnly ? (
        <div className="mt-4 grid grid-cols-2 gap-3">
          <Field title="Stone / non-gold deduction (optional)">
            <input
              min="0"
              max="1000000000"
              step="any"
              type="number"
              inputMode="decimal"
              placeholder="0"
              value={inputs.deductionWeight}
              onChange={(e) => onUpdate('deductionWeight', e.target.value)}
              className={inputClass}
            />
          </Field>
          <Field title="Deduction unit">
            <Select
              value={inputs.deductionUnit}
              onChange={(value) => onUpdate('deductionUnit', value as Unit)}
            >
              {(Object.entries(unitLabels) as [Unit, string][]).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          </Field>
        </div>
      ) : (
        <>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div>
              <div className="mb-2 flex items-center justify-between gap-2">
                <label
                  htmlFor="making-value-input"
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
                      onClick={() => onUpdate('makingMode', val)}
                      className={`rounded px-1.5 py-0.5 transition-colors ${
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
                  id="making-value-input"
                  min="0"
                  max="1000000000000"
                  step="any"
                  type="number"
                  inputMode="decimal"
                  value={inputs.makingValue}
                  onChange={(e) => onUpdate('makingValue', e.target.value)}
                  className={`${inputClass} pr-16`}
                />
                <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs font-medium text-muted">
                  {inputs.makingMode === 'percent'
                    ? '%'
                    : inputs.makingMode === 'per_gram'
                      ? `${currency}/g`
                      : currency}
                </span>
              </span>
            </div>

            <Field title="Sales tax (optional)">
              <span className="relative block">
                <input
                  min="0"
                  max="100"
                  step="any"
                  type="number"
                  inputMode="decimal"
                  value={inputs.tax}
                  onChange={(e) => onUpdate('tax', e.target.value)}
                  className={`${inputClass} pr-12`}
                />
                <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs font-medium text-muted">
                  %
                </span>
              </span>
            </Field>
          </div>

          <p className="mt-2 text-xs leading-relaxed text-muted">{US_SALES_TAX_NOTE}</p>

          <div className="mt-3">
            <button
              type="button"
              aria-expanded={showAdvanced}
              onClick={() => setShowAdvanced((prev) => !prev)}
              className="inline-flex min-h-9 items-center gap-1.5 text-xs font-bold text-gold-dark hover:underline"
            >
              <Icon
                name="down"
                className={`size-3.5 transition-transform ${showAdvanced ? 'rotate-180' : ''}`}
              />
              {showAdvanced ? 'Hide advanced options' : 'Dealer premium / discount & stone deduction'}
            </button>

            {showAdvanced && (
              <div className="mt-2.5 grid gap-3 rounded-xl border border-gold-border bg-cream/70 p-4">
                <div className="grid gap-3 sm:grid-cols-3">
                  <Field title="Dealer adjustment">
                    <Select
                      value={inputs.dealerMode}
                      onChange={(value) => onUpdate('dealerMode', value as DealerAdjustMode)}
                    >
                      <option value="none">None</option>
                      <option value="percent">Percent (%)</option>
                      <option value="fixed">Flat ({currency})</option>
                    </Select>
                  </Field>

                  <Field title="Type">
                    <Select
                      value={inputs.dealerDirection}
                      onChange={(value) =>
                        onUpdate('dealerDirection', value as 'premium' | 'discount')
                      }
                    >
                      <option value="premium">Premium (+)</option>
                      <option value="discount">Discount (−)</option>
                    </Select>
                  </Field>

                  <Field title="Amount">
                    <input
                      type="number"
                      min="0"
                      step="any"
                      inputMode="decimal"
                      disabled={inputs.dealerMode === 'none'}
                      value={inputs.dealerValue}
                      onChange={(e) => onUpdate('dealerValue', e.target.value)}
                      className={`${inputClass} disabled:opacity-50`}
                    />
                  </Field>
                </div>

                <div className="grid grid-cols-2 gap-3 border-t border-gold-border/80 pt-3">
                  <Field title="Stone / non-gold deduction">
                    <input
                      min="0"
                      max="1000000000"
                      step="any"
                      type="number"
                      inputMode="decimal"
                      placeholder="0"
                      value={inputs.deductionWeight}
                      onChange={(e) => onUpdate('deductionWeight', e.target.value)}
                      className={inputClass}
                    />
                  </Field>
                  <Field title="Deduction unit">
                    <Select
                      value={inputs.deductionUnit}
                      onChange={(value) => onUpdate('deductionUnit', value as Unit)}
                    >
                      {(Object.entries(unitLabels) as [Unit, string][]).map(
                        ([value, label]) => (
                          <option key={value} value={value}>
                            {label}
                          </option>
                        )
                      )}
                    </Select>
                  </Field>
                </div>
              </div>
            )}
          </div>
        </>
      )}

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

      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-lg border border-[#eae3d2] bg-[#fbf8ef] px-3 py-2.5 text-sm">
        <span className="inline-flex items-center gap-2 text-muted">
          <Icon name="trend" className="size-[17px] text-gold-dark" /> 24K spot price
        </span>
        <span className="font-bold tabular-nums text-navy">
          {formatMoney(spotPricePerGram, currency)}{' '}
          <span className="font-medium text-muted">/ g</span>
          <span className="ml-2 text-xs font-medium text-muted">
            ({formatMoney(spotPricePerOzt, currency)} / oz t)
          </span>
        </span>
        {currency !== 'USD' && (
          <span className="basis-full text-xs text-muted">
            {fxLive ? 'Daily' : 'Reference'} FX rate · {fx.date}
          </span>
        )}
      </div>

      <button
        type="submit"
        className="mt-4 inline-flex min-h-[49px] w-full items-center justify-center gap-2 rounded-lg bg-gold px-4 py-2 font-bold text-[#241c0b] transition-colors hover:bg-gold-hover"
      >
        <Icon name={isMeltOnly ? 'flame' : 'calculator'} className="size-[19px]" />
        {isMeltOnly ? 'Calculate Melt Value' : 'Calculate Gold Value'}
        <Icon name="arrow" className="size-[18px]" />
      </button>
    </form>
  )
}

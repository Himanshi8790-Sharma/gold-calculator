'use client'

import type { FormEvent } from 'react'
import {
  currencyNames,
  formatMoney,
  karats,
  unitLabels,
  type CalculatorInputs,
  type Currency,
  type FxRates,
  type Unit,
} from '@/lib/gold'
import { inputClass } from '@/lib/styles'
import { Field, Select } from '@/components/common/FormFields'
import Icon from '@/components/common/Icon'

interface CalculatorFormProps {
  inputs: CalculatorInputs
  spotPricePerGram: number
  fx: FxRates
  fxLive: boolean
  onUpdate: <K extends keyof CalculatorInputs>(key: K, value: CalculatorInputs[K]) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  onReset: () => void
}

export default function CalculatorForm({
  inputs,
  spotPricePerGram,
  fx,
  fxLive,
  onUpdate,
  onSubmit,
  onReset,
}: CalculatorFormProps) {
  return (
    <form
      onSubmit={onSubmit}
      className="min-w-0 rounded-2xl border border-[#e9e5dc] bg-white p-5 shadow-[0_8px_28px_#1725540c] sm:p-7"
    >
      <div className="mb-5 flex items-start justify-between gap-2">
        <div className="flex items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#f8efda] text-[#805c17]">
            <Icon name="calculator" className="size-[22px]" />
          </span>
          <div>
            <h2 className="text-[23px] leading-tight font-bold tracking-[-.04em] text-navy">
              Gold Calculator
            </h2>
            <p className="mt-1 text-sm text-muted">Enter your gold details below</p>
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
              value={inputs.currency}
              onChange={(value) => onUpdate('currency', value as Currency)}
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

      <fieldset className="mt-4 min-w-0">
        <legend className="mb-2 text-sm font-semibold text-navy">Gold purity</legend>
        <div className="grid grid-cols-5 gap-1.5 sm:gap-2.5">
          {karats.map((karat) => (
            <label key={karat} className="relative min-w-0 cursor-pointer">
              <input
                type="radio"
                name="karat"
                value={karat}
                checked={inputs.karat === karat}
                onChange={() => onUpdate('karat', karat)}
                className="peer sr-only"
              />
              <span className="grid min-h-12 place-items-center rounded-lg border border-[#dcdfe6] bg-[#fcfcfe] text-sm font-bold text-navy hover:border-gold peer-checked:border-[#ac8029] peer-checked:bg-[#fcf2d7] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-navy">
                {karat}K
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <Field title="Making charges">
          <span className="relative block">
            <input
              min="0"
              max="1000000000000"
              step="any"
              type="number"
              inputMode="decimal"
              value={inputs.making}
              onChange={(e) => onUpdate('making', e.target.value)}
              className={`${inputClass} pr-[67px]`}
            />
            <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center font-medium text-muted">
              {inputs.currency}
            </span>
          </span>
        </Field>

        <Field title="Tax">
          <span className="relative block">
            <input
              min="0"
              max="100"
              step="any"
              type="number"
              inputMode="decimal"
              value={inputs.tax}
              onChange={(e) => onUpdate('tax', e.target.value)}
              className={`${inputClass} pr-14`}
            />
            <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center font-medium text-muted">
              %
            </span>
          </span>
        </Field>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-lg border border-[#eae3d2] bg-[#fbf8ef] px-3 py-2.5 text-sm">
        <span className="inline-flex items-center gap-2 text-muted">
          <Icon name="trend" className="size-[17px] text-[#805c17]" /> 24K spot price used
        </span>
        <span className="font-bold tabular-nums text-navy">
          {formatMoney(spotPricePerGram, inputs.currency)}{' '}
          <span className="font-medium text-muted">/ g</span>
        </span>
        {inputs.currency !== 'USD' && (
          <span className="basis-full text-muted">
            {fxLive ? 'Daily' : 'Reference'} FX rate · {fx.date}
          </span>
        )}
      </div>

      <button
        type="submit"
        className="mt-4 inline-flex min-h-[49px] w-full items-center justify-center gap-2 rounded-lg bg-gold px-4 py-2 font-bold text-[#241c0b] hover:bg-[#e4b951]"
      >
        <Icon name="calculator" className="size-[19px]" /> Calculate Gold Value{' '}
        <Icon name="arrow" className="size-[18px]" />
      </button>
    </form>
  )
}

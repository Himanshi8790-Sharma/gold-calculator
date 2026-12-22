'use client'

import { karatMeta, karats } from '@/lib/gold'
import { FINENESS_PRESETS, type StandardKarat } from '@/lib/goldMath'
import { inputClass } from '@/lib/styles'

export interface PuritySelection {
  isCustom: boolean
  karat: StandardKarat
  customMode: 'karat' | 'fineness'
  customValue: string
}

interface PuritySelectorProps {
  idPrefix: string
  value: PuritySelection
  onChange: (next: PuritySelection) => void
}

export default function PuritySelector({ idPrefix, value, onChange }: PuritySelectorProps) {
  return (
    <fieldset className="min-w-0">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <legend className="text-sm font-semibold text-navy">Gold purity</legend>
        <button
          type="button"
          onClick={() =>
            onChange({
              ...value,
              isCustom: !value.isCustom,
              customValue:
                value.customValue ||
                (value.customMode === 'karat'
                  ? String(value.karat)
                  : String(Number(((value.karat / 24) * 1000).toFixed(2)))),
            })
          }
          className={`rounded-md px-2 py-0.5 text-xs font-semibold transition-colors ${
            value.isCustom
              ? 'bg-gold-soft text-gold-dark'
              : 'text-gold-dark hover:bg-gold-tint'
          }`}
        >
          {value.isCustom ? 'Use standard karats' : 'Custom purity / fineness'}
        </button>
      </div>

      {!value.isCustom ? (
        <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-6 sm:gap-2">
          {karats.map((karat) => {
            const meta = karatMeta[karat]
            const selected = value.karat === karat
            return (
              <label key={karat} className="relative min-w-0 cursor-pointer">
                <input
                  type="radio"
                  name={`${idPrefix}-karat`}
                  value={karat}
                  checked={selected}
                  onChange={() => onChange({ ...value, karat, isCustom: false })}
                  className="peer sr-only"
                />
                <span className="flex min-h-[54px] flex-col items-center justify-center rounded-lg border border-[#dcdfe6] bg-[#fcfcfe] px-1 py-1.5 text-center transition-colors hover:border-gold peer-checked:border-[#ac8029] peer-checked:bg-[#fcf2d7] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-navy">
                  <span className="text-sm font-bold leading-tight text-navy">
                    {meta.label}
                  </span>
                  <span className="mt-0.5 text-[10px] font-medium leading-none text-muted">
                    {karat === 24 ? '100%' : meta.fineness}
                  </span>
                </span>
              </label>
            )
          })}
        </div>
      ) : (
        <div className="grid gap-2.5 rounded-xl border border-gold-border bg-gold-tint/70 p-3 sm:grid-cols-[auto_1fr]">
          <div className="grid grid-cols-2 gap-1 rounded-lg border border-gold-border bg-white p-1">
            <button
              type="button"
              onClick={() => onChange({ ...value, customMode: 'karat', customValue: '21' })}
              className={`rounded-md px-3 py-1.5 text-xs font-bold transition-colors ${
                value.customMode === 'karat'
                  ? 'bg-navy text-white'
                  : 'text-muted hover:text-navy'
              }`}
            >
              Karat (K)
            </button>
            <button
              type="button"
              onClick={() =>
                onChange({ ...value, customMode: 'fineness', customValue: '999.9' })
              }
              className={`rounded-md px-3 py-1.5 text-xs font-bold transition-colors ${
                value.customMode === 'fineness'
                  ? 'bg-navy text-white'
                  : 'text-muted hover:text-navy'
              }`}
            >
              Fineness
            </button>
          </div>
          <span className="relative block">
            <input
              type="number"
              inputMode="decimal"
              step="any"
              min={value.customMode === 'karat' ? '0.1' : '1'}
              max={value.customMode === 'karat' ? '24' : '1000'}
              placeholder={
                value.customMode === 'karat' ? 'e.g. 21 or 9' : 'e.g. 585, 916.7, 999.9'
              }
              value={value.customValue}
              onChange={(e) => onChange({ ...value, customValue: e.target.value })}
              aria-label={
                value.customMode === 'karat'
                  ? 'Custom karat purity (0.1 to 24)'
                  : 'Custom fineness (1 to 1000)'
              }
              className={`${inputClass} h-10 pr-16`}
            />
            <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs font-semibold text-muted">
              {value.customMode === 'karat' ? '/ 24K' : '/ 1000'}
            </span>
          </span>
        </div>
      )}

      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] font-semibold text-muted">Actual fineness:</span>
        {FINENESS_PRESETS.map((preset) => {
          const active =
            value.isCustom &&
            value.customMode === 'fineness' &&
            Number(value.customValue) === preset.fineness
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() =>
                onChange({
                  ...value,
                  isCustom: true,
                  customMode: 'fineness',
                  customValue: String(preset.fineness),
                })
              }
              className={`rounded-md border px-2 py-0.5 text-[11px] font-bold transition-colors ${
                active
                  ? 'border-[#ac8029] bg-[#fcf2d7] text-navy'
                  : 'border-line bg-cream text-muted hover:border-gold hover:text-navy'
              }`}
            >
              {preset.label} ({preset.percentLabel})
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}

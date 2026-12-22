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
  calculateMultiItemLot,
  toFiniteNumber,
  type PurityInput,
} from '@/lib/goldMath'
import { inputClass } from '@/lib/styles'
import { Field, Select } from '@/components/common/FormFields'
import Icon from '@/components/common/Icon'
import ResultActions from './ResultActions'

type LotPurityKey =
  | '12K'
  | '14K'
  | '14K-585'
  | '16K'
  | '18K'
  | '22K'
  | '24K'
  | '999'
  | '999.9'

const lotPurityMap: Record<LotPurityKey, { label: string; input: PurityInput }> = {
  '12K': { label: '12K (500)', input: { mode: 'karat', karat: 12 } },
  '14K': { label: '14K (583.33)', input: { mode: 'karat', karat: 14 } },
  '14K-585': { label: '14K 585 (58.5%)', input: { mode: 'fineness', fineness: 585 } },
  '16K': { label: '16K (667)', input: { mode: 'karat', karat: 16 } },
  '18K': { label: '18K (750)', input: { mode: 'karat', karat: 18 } },
  '22K': { label: '22K (916.67)', input: { mode: 'karat', karat: 22 } },
  '24K': { label: '24K (100%)', input: { mode: 'karat', karat: 24 } },
  '999': { label: '999 Fine (99.9%)', input: { mode: 'fineness', fineness: 999 } },
  '999.9': { label: '999.9 Fine (99.99%)', input: { mode: 'fineness', fineness: 999.9 } },
}

interface LotRowDraft {
  id: string
  label: string
  grossWeight: string
  unit: Unit
  purityKey: LotPurityKey
  deductionWeight: string
  quantity: string
}

interface MultiItemCalculatorPanelProps {
  currency: Currency
  onCurrencyChange: (currency: Currency) => void
  quote: GoldQuote
  fx: FxRates
}

const initialRows: LotRowDraft[] = [
  {
    id: 'row-1',
    label: '14K Ring',
    grossWeight: '6',
    unit: 'g',
    purityKey: '14K-585',
    deductionWeight: '0',
    quantity: '1',
  },
  {
    id: 'row-2',
    label: '18K Chain',
    grossWeight: '12',
    unit: 'g',
    purityKey: '18K',
    deductionWeight: '0',
    quantity: '1',
  },
]

const MAX_ROWS = 50

export default function MultiItemCalculatorPanel({
  currency,
  onCurrencyChange,
  quote,
  fx,
}: MultiItemCalculatorPanelProps) {
  const [rows, setRows] = useState<LotRowDraft[]>(initialRows)
  const [lotMode, setLotMode] = useState<'melt' | 'sell' | 'buy'>('melt')
  const [payoutPct, setPayoutPct] = useState('75')
  const [refiningFee, setRefiningFee] = useState('0')
  const [dealerPct, setDealerPct] = useState('5')
  const [taxPct, setTaxPct] = useState('0')

  const updateRow = <K extends keyof LotRowDraft>(
    id: string,
    key: K,
    value: LotRowDraft[K]
  ) => {
    setRows((current) =>
      current.map((row) => (row.id === id ? { ...row, [key]: value } : row))
    )
  }

  const addRow = () => {
    if (rows.length >= MAX_ROWS) return
    setRows((current) => [
      ...current,
      {
        id: `row-${Date.now()}-${current.length}`,
        label: `Item ${current.length + 1}`,
        grossWeight: '5',
        unit: 'g',
        purityKey: '14K',
        deductionWeight: '0',
        quantity: '1',
      },
    ])
  }

  const duplicateRow = (row: LotRowDraft) => {
    if (rows.length >= MAX_ROWS) return
    setRows((current) => [
      ...current,
      { ...row, id: `row-${Date.now()}-${current.length}`, label: `${row.label} (copy)` },
    ])
  }

  const removeRow = (id: string) => {
    setRows((current) => current.filter((row) => row.id !== id))
  }

  const result = calculateMultiItemLot(
    rows.map((row) => ({
      id: row.id,
      label: row.label,
      grossWeight: toFiniteNumber(row.grossWeight, 0),
      unit: row.unit,
      deductionWeight: toFiniteNumber(row.deductionWeight, 0),
      deductionUnit: row.unit,
      purity: lotPurityMap[row.purityKey].input,
      quantity: toFiniteNumber(row.quantity, 0),
    })),
    quote.price,
    fx.rates[currency],
    {
      mode: lotMode,
      payoutPercent: toFiniteNumber(payoutPct, 75),
      refiningFee: toFiniteNumber(refiningFee, 0),
      dealerPercent: toFiniteNumber(dealerPct, 0),
      taxPercent: toFiniteNumber(taxPct, 0),
    }
  )

  const summaryText = [
    `Multiple Gold Items Estimate (${lotMode.toUpperCase()})`,
    ...result.rows
      .filter((r) => r.valid)
      .map(
        (r) =>
          `- ${r.label} (×${r.quantity}): ${formatWeight(r.lineFineGoldGrams, 3)} g fine · ${formatMoney(r.lineMeltValue, currency)}`
      ),
    `Total pure gold: ${formatWeight(result.totalFineGoldGrams, 3)} g (${formatWeight(result.totalFineGoldOzt, 4)} oz t)`,
    `Total melt value: ${formatMoney(result.totalMeltValue, currency)} ${currency}`,
    `Final total: ${formatMoney(result.finalTotal, currency)} ${currency}`,
  ].join('\n')

  return (
    <div className="grid gap-5 lg:grid-cols-[1.45fr_0.95fr]">
      <div className="min-w-0 rounded-2xl border border-[#e9e5dc] bg-white p-5 shadow-[0_8px_28px_#1725540c] sm:p-7">
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-gold-soft text-gold-dark">
              <Icon name="layers" className="size-[22px]" />
            </span>
            <div>
              <h2 className="text-[22px] leading-tight font-bold tracking-[-.04em] text-navy">
                Multiple Gold Items
              </h2>
              <p className="mt-0.5 text-sm text-muted">
                Combine mixed-karat jewelry, coins, or estate lots
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="w-36">
              <Select
                value={currency}
                onChange={(val) => onCurrencyChange(val as Currency)}
              >
                {Object.entries(currencyNames).map(([code]) => (
                  <option key={code} value={code}>
                    {code}
                  </option>
                ))}
              </Select>
            </div>
            <button
              type="button"
              onClick={() => setRows(initialRows)}
              className="inline-flex min-h-12 items-center gap-1 rounded-lg px-2 text-xs font-semibold text-muted hover:bg-cream"
            >
              <Icon name="reset" className="size-3.5" /> Reset
            </button>
          </div>
        </div>

        <div className="grid gap-3">
          {rows.length === 0 ? (
            <div className="rounded-xl border border-dashed border-gold-border bg-cream/60 p-6 text-center text-sm text-muted">
              No items in lot yet. Add an item below to start calculating.
            </div>
          ) : (
            rows.map((row, idx) => {
              const rowResult = result.rows[idx]
              return (
                <div
                  key={row.id}
                  className="rounded-xl border border-gold-border bg-cream/45 p-3.5"
                >
                  <div className="grid gap-2.5 sm:grid-cols-[1.4fr_0.8fr_0.9fr_0.8fr_0.55fr]">
                    <input
                      type="text"
                      aria-label="Item label"
                      value={row.label}
                      onChange={(e) => updateRow(row.id, 'label', e.target.value)}
                      placeholder="Item name"
                      className={`${inputClass} h-10 bg-white`}
                    />
                    <input
                      type="number"
                      inputMode="decimal"
                      min="0"
                      step="any"
                      aria-label="Gross weight"
                      value={row.grossWeight}
                      onChange={(e) => updateRow(row.id, 'grossWeight', e.target.value)}
                      placeholder="Weight"
                      className={`${inputClass} h-10 bg-white`}
                    />
                    <select
                      aria-label="Weight unit"
                      value={row.unit}
                      onChange={(e) => updateRow(row.id, 'unit', e.target.value as Unit)}
                      className={`${inputClass} h-10 bg-white px-2`}
                    >
                      {(Object.entries(unitLabels) as [Unit, string][]).map(([val]) => (
                        <option key={val} value={val}>
                          {val}
                        </option>
                      ))}
                    </select>
                    <select
                      aria-label="Karat or fineness purity"
                      value={row.purityKey}
                      onChange={(e) =>
                        updateRow(row.id, 'purityKey', e.target.value as LotPurityKey)
                      }
                      className={`${inputClass} h-10 bg-white px-2`}
                    >
                      {(Object.entries(lotPurityMap) as [LotPurityKey, { label: string }][]).map(
                        ([key, meta]) => (
                          <option key={key} value={key}>
                            {meta.label}
                          </option>
                        )
                      )}
                    </select>
                    <input
                      type="number"
                      inputMode="numeric"
                      min="1"
                      step="1"
                      aria-label="Quantity"
                      value={row.quantity}
                      onChange={(e) => updateRow(row.id, 'quantity', e.target.value)}
                      className={`${inputClass} h-10 bg-white px-2 text-center`}
                    />
                  </div>

                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="inline-flex items-center gap-1.5 text-muted">
                        Deduction ({row.unit}):
                        <input
                          type="number"
                          inputMode="decimal"
                          min="0"
                          step="any"
                          value={row.deductionWeight}
                          onChange={(e) =>
                            updateRow(row.id, 'deductionWeight', e.target.value)
                          }
                          className="h-7 w-16 rounded border border-line bg-white px-1.5 text-xs font-medium text-navy"
                        />
                      </label>
                      {rowResult?.valid ? (
                        <span className="font-semibold text-navy tabular-nums">
                          Melt: {formatMoney(rowResult.lineMeltValue, currency)}{' '}
                          <span className="font-normal text-muted">
                            ({formatWeight(rowResult.lineFineGoldGrams, 2)} g fine)
                          </span>
                        </span>
                      ) : (
                        <span className="font-semibold text-[#b45309]">
                          {rowResult?.error || 'Invalid row'}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => duplicateRow(row)}
                        title="Duplicate item"
                        className="inline-flex h-7 items-center gap-1 rounded px-2 font-semibold text-muted hover:bg-white hover:text-navy"
                      >
                        <Icon name="copy" className="size-3.5" /> Copy
                      </button>
                      <button
                        type="button"
                        onClick={() => removeRow(row.id)}
                        title="Remove item"
                        className="inline-flex h-7 items-center gap-1 rounded px-2 font-semibold text-[#b45309] hover:bg-white"
                      >
                        <Icon name="trash" className="size-3.5" /> Remove
                      </button>
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </div>

        <button
          type="button"
          onClick={addRow}
          disabled={rows.length >= MAX_ROWS}
          className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-gold bg-gold-tint/70 px-4 text-sm font-bold text-navy transition-colors hover:bg-gold-soft disabled:opacity-50"
        >
          <Icon name="plus" className="size-4 text-gold-dark" />
          Add Another Gold Item ({rows.length}/{MAX_ROWS})
        </button>

        <div className="mt-5 grid gap-3 border-t border-line pt-4 sm:grid-cols-3">
          <Field title="Lot pricing mode">
            <Select
              value={lotMode}
              onChange={(val) => setLotMode(val as 'melt' | 'sell' | 'buy')}
            >
              <option value="melt">Melt value only</option>
              <option value="sell">Sell / scrap payout</option>
              <option value="buy">Buy / dealer quote</option>
            </Select>
          </Field>

          {lotMode === 'sell' && (
            <>
              <Field title="Lot payout (%)">
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={payoutPct}
                  onChange={(e) => setPayoutPct(e.target.value)}
                  className={inputClass}
                />
              </Field>
              <Field title={`Refining fee (${currency})`}>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={refiningFee}
                  onChange={(e) => setRefiningFee(e.target.value)}
                  className={inputClass}
                />
              </Field>
            </>
          )}

          {lotMode === 'buy' && (
            <>
              <Field title="Dealer premium (%)">
                <input
                  type="number"
                  step="any"
                  value={dealerPct}
                  onChange={(e) => setDealerPct(e.target.value)}
                  className={inputClass}
                />
              </Field>
              <Field title="Sales tax (%)">
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="any"
                  value={taxPct}
                  onChange={(e) => setTaxPct(e.target.value)}
                  className={inputClass}
                />
              </Field>
            </>
          )}
        </div>
      </div>

      <section
        aria-live="polite"
        className="relative isolate flex min-w-0 flex-col overflow-hidden rounded-2xl border border-[#24365d] bg-navy-panel p-5 text-white shadow-[0_8px_28px_#17255426] sm:p-7"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-36 -right-24 -z-10 size-[360px] rounded-full border border-navy-border shadow-[0_0_0_25px_#ffffff06]"
        />
        <div className="flex items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-[#75674a] bg-gold/12 text-gold-light">
            <Icon name="coins" className="size-[22px]" />
          </span>
          <div>
            <h2 className="text-[22px] leading-tight font-bold tracking-[-.04em]">
              Lot Summary
            </h2>
            <p className="text-xs text-[#b9c6df]">
              {result.validCount} valid item{result.validCount === 1 ? '' : 's'}
              {result.invalidCount > 0 ? ` · ${result.invalidCount} skipped` : ''}
            </p>
          </div>
        </div>

        <div className="mt-5 rounded-xl border border-[#3b4a6c] bg-navy-surface/92 px-4 py-4 sm:px-5">
          <p className="text-xs font-bold tracking-[0.08em] text-[#e0e7f5] uppercase">
            {lotMode === 'melt'
              ? 'Total Melt Value'
              : lotMode === 'sell'
                ? 'Estimated Lot Payout'
                : 'Estimated Lot Total'}
          </p>
          <p className="mt-1 font-bold tracking-[-.05em] break-all text-gold-light tabular-nums text-[clamp(2rem,3.4vw,3.15rem)] leading-tight">
            {formatMoney(result.finalTotal, currency)}{' '}
            <span className="text-sm font-semibold tracking-normal text-[#e0e7f5]">
              {currency}
            </span>
          </p>
          {lotMode !== 'melt' && result.totalMeltValue > 0 && (
            <p className="mt-1 text-xs text-[#ced8ec] tabular-nums">
              {result.effectivePercentOfMelt.toFixed(1)}% of total melt value
            </p>
          )}
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2.5 text-xs tabular-nums">
          <div className="rounded-xl border border-[#3b4a6c] bg-navy-deep/55 px-3.5 py-2.5">
            <p className="text-[#b9c6df]">Total pure gold</p>
            <p className="mt-0.5 font-bold text-white">
              {formatWeight(result.totalFineGoldGrams, 3)} g
            </p>
            <p className="text-[#b9c6df]">
              {formatWeight(result.totalFineGoldOzt, 4)} oz t
            </p>
          </div>
          <div className="rounded-xl border border-[#3b4a6c] bg-navy-deep/55 px-3.5 py-2.5">
            <p className="text-[#b9c6df]">Total net weight</p>
            <p className="mt-0.5 font-bold text-white">
              {formatWeight(result.totalNetGrams, 3)} g
            </p>
            <p className="text-[#b9c6df]">
              {result.totalDeductionGrams > 0
                ? `${formatWeight(result.totalDeductionGrams, 2)} g deducted`
                : 'No deductions'}
            </p>
          </div>
        </div>

        <dl className="mt-4 grid gap-0 text-sm tabular-nums">
          <div className="flex justify-between gap-3 py-2">
            <dt className="text-[#d4ddf0]">Combined melt value</dt>
            <dd className="font-semibold text-white">
              {formatMoney(result.totalMeltValue, currency)}
            </dd>
          </div>
          {lotMode !== 'melt' && (
            <div className="flex justify-between gap-3 py-2">
              <dt className="text-[#d4ddf0]">
                {lotMode === 'sell' ? 'Buyer spread' : 'Dealer premium / discount'}
              </dt>
              <dd className="font-semibold">
                {result.adjustmentAmount > 0 ? '+' : ''}
                {formatMoney(result.adjustmentAmount, currency)}
              </dd>
            </div>
          )}
          {lotMode === 'sell' && result.refiningFee > 0 && (
            <div className="flex justify-between gap-3 py-2">
              <dt className="text-[#d4ddf0]">Refining fee</dt>
              <dd className="font-semibold text-[#fca5a5]">
                −{formatMoney(result.refiningFee, currency)}
              </dd>
            </div>
          )}
          {lotMode === 'buy' && (
            <div className="flex justify-between gap-3 py-2">
              <dt className="text-[#d4ddf0]">Sales tax</dt>
              <dd className="font-semibold">{formatMoney(result.taxAmount, currency)}</dd>
            </div>
          )}
          <div className="mt-2 flex items-start justify-between gap-3 border-t border-[#435172] pt-3 font-bold">
            <dt>Final total</dt>
            <dd className="text-[21px] text-gold-light">
              {formatMoney(result.finalTotal, currency)}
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

        <ResultActions summaryText={summaryText} disabled={result.validCount === 0} />
      </section>
    </div>
  )
}

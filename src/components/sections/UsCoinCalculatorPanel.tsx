'use client'

import { useState } from 'react'
import {
  currencyNames,
  formatMoney,
  formatWeight,
  type Currency,
  type FxRates,
  type GoldQuote,
} from '@/lib/gold'
import {
  calculateUsCoinEstimate,
  toFiniteNumber,
  type DealerAdjustMode,
} from '@/lib/goldMath'
import { US_GOLD_COINS, US_SALES_TAX_NOTE, type UsCoinId } from '@/lib/usData'
import { inputClass } from '@/lib/styles'
import { Field, Select } from '@/components/common/FormFields'
import Icon from '@/components/common/Icon'
import ResultActions from './ResultActions'

interface UsCoinCalculatorPanelProps {
  currency: Currency
  onCurrencyChange: (currency: Currency) => void
  quote: GoldQuote
  fx: FxRates
}

export default function UsCoinCalculatorPanel({
  currency,
  onCurrencyChange,
  quote,
  fx,
}: UsCoinCalculatorPanelProps) {
  const [coinId, setCoinId] = useState<UsCoinId>('eagle-1')
  const [quantity, setQuantity] = useState('1')
  const [tradeMode, setTradeMode] = useState<'buy' | 'sell'>('buy')
  const [premiumMode, setPremiumMode] = useState<DealerAdjustMode>('percent')
  const [premiumValue, setPremiumValue] = useState('4')
  const [taxPercent, setTaxPercent] = useState('0')

  const coinSpec = US_GOLD_COINS.find((c) => c.id === coinId) ?? US_GOLD_COINS[0]

  const result = calculateUsCoinEstimate({
    fineGoldOzPerCoin: coinSpec.fineGoldOz,
    grossWeightGramsPerCoin: coinSpec.grossWeightGrams,
    quantity: toFiniteNumber(quantity, 0),
    spotUsdPerOzt: quote.price,
    fxRate: fx.rates[currency],
    tradeMode,
    premiumMode,
    premiumValue: toFiniteNumber(premiumValue, 0),
    taxPercent: toFiniteNumber(taxPercent, 0),
  })

  const summaryText = [
    `US Gold Coin Estimate (${tradeMode.toUpperCase()})`,
    `Coin: ${result.quantity}× ${coinSpec.name}`,
    `Purity: ${coinSpec.karat}K (${coinSpec.fineness} fine)`,
    `Guaranteed fine gold: ${formatWeight(result.fineGoldOzt, 4)} oz t (${formatWeight(result.fineGoldGrams, 3)} g)`,
    `Expected gross scale weight: ${formatWeight(result.grossWeightGrams, 3)} g`,
    `Melt value: ${formatMoney(result.meltValue, currency)} ${currency}`,
    `Dealer ${tradeMode === 'buy' ? 'premium' : 'discount'}: ${formatMoney(result.dealerAdjustment, currency)}`,
    ...(tradeMode === 'buy'
      ? [`Sales tax (${result.taxPercent}%): ${formatMoney(result.taxAmount, currency)}`]
      : []),
    `Total: ${formatMoney(result.total, currency)} ${currency} (${formatMoney(result.pricePerCoin, currency)}/coin)`,
  ].join('\n')

  return (
    <div className="grid gap-5 lg:grid-cols-[1.36fr_1fr]">
      <div className="min-w-0 rounded-2xl border border-[#e9e5dc] bg-white p-5 shadow-[0_8px_28px_#1725540c] sm:p-7">
        <div className="mb-5 flex flex-wrap items-start justify-between gap-2">
          <div className="flex items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-gold-soft text-gold-dark">
              <Icon name="coins" className="size-[22px]" />
            </span>
            <div>
              <h2 className="text-[22px] leading-tight font-bold tracking-[-.04em] text-navy">
                US Gold Coin Calculator
              </h2>
              <p className="mt-0.5 text-sm text-muted">
                American Gold Eagle (22K) &amp; American Gold Buffalo (24K)
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1 rounded-lg border border-line bg-cream p-1 text-xs font-bold">
            {(['buy', 'sell'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => {
                  setTradeMode(mode)
                  setPremiumValue(mode === 'buy' ? '4' : '2')
                }}
                className={`rounded-md px-3 py-1.5 capitalize transition-colors ${
                  tradeMode === mode
                    ? 'bg-navy text-white'
                    : 'text-muted hover:text-navy'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        <fieldset>
          <legend className="mb-2 text-sm font-semibold text-navy">
            Select US Mint coin
          </legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {US_GOLD_COINS.map((coin) => {
              const active = coin.id === coinId
              return (
                <button
                  key={coin.id}
                  type="button"
                  onClick={() => setCoinId(coin.id)}
                  className={`flex flex-col items-start rounded-xl border p-3.5 text-left transition-colors ${
                    active
                      ? 'border-[#ac8029] bg-[#fcf2d7]'
                      : 'border-line bg-[#fcfcfe] hover:border-gold'
                  }`}
                >
                  <span className="text-sm font-bold text-navy">{coin.name}</span>
                  <span className="mt-0.5 text-xs text-muted">
                    {coin.karat}K ({coin.fineness}) · {coin.fineGoldOz} oz t fine ·{' '}
                    {coin.grossWeightGrams} g gross
                  </span>
                </button>
              )
            })}
          </div>
        </fieldset>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-[1.15fr_1fr_1fr]">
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

          <Field title="Quantity">
            <input
              type="number"
              inputMode="numeric"
              min="1"
              step="1"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className={inputClass}
            />
          </Field>

          <Field title={tradeMode === 'buy' ? 'Dealer premium' : 'Dealer discount'}>
            <Select
              value={premiumMode}
              onChange={(val) => setPremiumMode(val as DealerAdjustMode)}
            >
              <option value="none">Melt only (0)</option>
              <option value="percent">Percent (%)</option>
              <option value="fixed">Flat / coin ({currency})</option>
            </Select>
          </Field>
        </div>

        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <Field
            title={
              premiumMode === 'fixed'
                ? `${tradeMode === 'buy' ? 'Premium' : 'Discount'} per coin (${currency})`
                : `${tradeMode === 'buy' ? 'Premium' : 'Discount'} (%)`
            }
          >
            <input
              type="number"
              inputMode="decimal"
              min="0"
              step="any"
              disabled={premiumMode === 'none'}
              value={premiumValue}
              onChange={(e) => setPremiumValue(e.target.value)}
              className={`${inputClass} disabled:opacity-50`}
            />
          </Field>

          {tradeMode === 'buy' && (
            <Field title="Sales tax (optional %)">
              <span className="relative block">
                <input
                  type="number"
                  inputMode="decimal"
                  min="0"
                  max="100"
                  step="any"
                  value={taxPercent}
                  onChange={(e) => setTaxPercent(e.target.value)}
                  className={`${inputClass} pr-10`}
                />
                <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs font-medium text-muted">
                  %
                </span>
              </span>
            </Field>
          )}
        </div>

        <div className="mt-4 rounded-xl border border-gold-border bg-gold-tint p-3.5 text-xs leading-relaxed text-muted">
          <p className="font-bold text-navy">US Mint Reference Specs — {coinSpec.name}</p>
          <p className="mt-1">
            Face value: ${coinSpec.faceValueUsd} USD · Composition: {coinSpec.composition} ·
            Diameter: {coinSpec.diameterMm} mm.
          </p>
          <p className="mt-1">
            Values are calculated on the <strong>guaranteed fine gold content</strong> (
            {coinSpec.fineGoldOz} oz t/coin). Gross weight ({coinSpec.grossWeightGrams} g)
            includes alloying metals for scale verification.
          </p>
        </div>

        {tradeMode === 'buy' && (
          <p className="mt-2.5 text-xs leading-relaxed text-muted">{US_SALES_TAX_NOTE}</p>
        )}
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
            <Icon name="gold" className="size-[22px]" />
          </span>
          <div>
            <h2 className="text-[22px] leading-tight font-bold tracking-[-.04em]">
              Coin Value Estimate
            </h2>
            <p className="text-xs text-[#b9c6df]">
              {tradeMode === 'buy' ? 'Estimated dealer buy price' : 'Estimated coin payout'}
            </p>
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
                  Total ({result.quantity} coin{result.quantity === 1 ? '' : 's'})
                </p>
                {Math.abs(result.spreadAmount) >= 0.005 && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                      result.spreadAmount > 0
                        ? 'bg-gold/18 text-gold-light'
                        : 'bg-success/25 text-[#a7f3c8]'
                    }`}
                  >
                    {result.spreadPercent >= 0 ? '+' : ''}
                    {result.spreadPercent.toFixed(1)}% vs melt
                  </span>
                )}
              </div>
              <p className="mt-1 font-bold tracking-[-.05em] break-all text-gold-light tabular-nums text-[clamp(2rem,3.4vw,3.15rem)] leading-tight">
                {formatMoney(result.total, currency)}{' '}
                <span className="text-sm font-semibold tracking-normal text-[#e0e7f5]">
                  {currency}
                </span>
              </p>
              <p className="mt-1 text-sm text-[#ced8ec]">
                {formatMoney(result.pricePerCoin, currency)} per coin
              </p>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2.5 text-xs tabular-nums">
              <div className="rounded-xl border border-[#3b4a6c] bg-navy-deep/55 px-3.5 py-2.5">
                <p className="text-[#b9c6df]">Fine gold content</p>
                <p className="mt-0.5 font-bold text-white">
                  {formatWeight(result.fineGoldOzt, 4)} oz t
                </p>
                <p className="text-[#b9c6df]">{formatWeight(result.fineGoldGrams, 3)} g</p>
              </div>
              <div className="rounded-xl border border-[#3b4a6c] bg-navy-deep/55 px-3.5 py-2.5">
                <p className="text-[#b9c6df]">Expected gross wt.</p>
                <p className="mt-0.5 font-bold text-white">
                  {formatWeight(result.grossWeightGrams, 3)} g
                </p>
                <p className="text-[#b9c6df]">for scale check</p>
              </div>
            </div>

            <dl className="mt-4 grid gap-0 text-sm tabular-nums">
              <div className="flex justify-between gap-3 py-2">
                <dt className="text-[#d4ddf0]">Coin melt value</dt>
                <dd className="font-semibold text-white">
                  {formatMoney(result.meltValue, currency)}
                </dd>
              </div>
              <div className="flex justify-between gap-3 py-2">
                <dt className="text-[#d4ddf0]">
                  Dealer {tradeMode === 'buy' ? 'premium' : 'discount'}
                </dt>
                <dd
                  className={`font-semibold ${
                    result.dealerAdjustment < 0 ? 'text-[#a7f3c8]' : 'text-white'
                  }`}
                >
                  {result.dealerAdjustment > 0 ? '+' : ''}
                  {formatMoney(result.dealerAdjustment, currency)}
                </dd>
              </div>
              {tradeMode === 'buy' && (
                <div className="flex justify-between gap-3 py-2">
                  <dt className="text-[#d4ddf0]">Sales tax ({result.taxPercent}%)</dt>
                  <dd className="font-semibold">
                    {formatMoney(result.taxAmount, currency)}
                  </dd>
                </div>
              )}
              <div className="mt-2 flex items-start justify-between gap-3 border-t border-[#435172] pt-3 font-bold">
                <dt>Estimated {tradeMode === 'buy' ? 'total' : 'payout'}</dt>
                <dd className="text-[21px] text-gold-light">
                  {formatMoney(result.total, currency)}
                </dd>
              </div>
            </dl>

            <ResultActions summaryText={summaryText} />
          </>
        )}

        <div className="mt-auto pt-3">
          <p className="rounded-lg border border-[#3b4a6c] bg-navy-surface px-3 py-2 text-xs text-[#dce5f6]">
            Rare dates, proof finishes, and graded coins may trade significantly above
            bullion melt value.
          </p>
        </div>
      </section>
    </div>
  )
}

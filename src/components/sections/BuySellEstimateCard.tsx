import { formatMoney, formatWeight, type Currency } from '@/lib/gold'
import {
  formatPurityPercent,
  type BuyEstimateResult,
  type SellEstimateResult,
} from '@/lib/goldMath'
import Icon from '@/components/common/Icon'
import ResultActions from './ResultActions'
import type { TradeMode } from './BuySellCalculatorForm'
import type { UnifiedUnit } from './CalculatorForm'

interface BuySellEstimateCardProps {
  mode: TradeMode
  homepageCopy: boolean
  onModeChange: (mode: TradeMode) => void
  currency: Currency
  grossWeight: string
  unit: UnifiedUnit
  purityLabel: string
  priceSourceLabel: string
  priceSourceIsLive: boolean
  buyResult: BuyEstimateResult
  sellResult: SellEstimateResult
  dirty: boolean
  announcement: string
}

export default function BuySellEstimateCard({
  mode,
  homepageCopy,
  onModeChange,
  currency,
  grossWeight,
  unit,
  purityLabel,
  priceSourceLabel,
  priceSourceIsLive,
  buyResult,
  sellResult,
  dirty,
  announcement,
}: BuySellEstimateCardProps) {
  const isSell = mode === 'sell'
  const activeResult = isSell ? sellResult : buyResult

  const summaryText = isSell
    ? [
        'Estimated Gold Sell Payout',
        `Item: ${grossWeight} ${unit} of ${purityLabel} (${formatPurityPercent(sellResult.purityPercent)} pure)`,
        `Price source: ${priceSourceLabel}`,
        `Pure gold content: ${formatWeight(sellResult.fineGoldGrams, 4)} g (${formatWeight(sellResult.fineGoldOzt, 4)} oz t)`,
        `24K spot rate: ${formatMoney(sellResult.spotPerOzt, currency)} / oz t`,
        `Gold Value: ${formatMoney(sellResult.meltValue, currency)} ${currency}`,
        `Dealer Deduction${sellResult.deductionMode === 'percent' ? ` (${sellResult.deductionValue}%)` : ''}: -${formatMoney(sellResult.dealerDeduction, currency)}`,
        `Additional Fees: -${formatMoney(sellResult.additionalFees, currency)}`,
        `Estimated Payout: ${formatMoney(sellResult.estimatedPayout, currency)} ${currency}`,
        ...(homepageCopy
          ? ['Estimates are for guidance only. Actual dealer prices may vary.']
          : []),
      ].join('\n')
    : [
        homepageCopy ? 'Your Gold Price Estimate' : 'Estimated Gold Value (Buy)',
        `Item: ${grossWeight} ${unit} of ${purityLabel} (${formatPurityPercent(buyResult.purityPercent)} pure)`,
        `Price source: ${priceSourceLabel}`,
        `Pure gold content: ${formatWeight(buyResult.fineGoldGrams, 4)} g (${formatWeight(buyResult.fineGoldOzt, 4)} oz t)`,
        `24K spot rate: ${formatMoney(buyResult.spotPerOzt, currency)} / oz t`,
        `${homepageCopy ? 'Base Gold Value' : 'Gold Value'}: ${formatMoney(buyResult.meltValue, currency)} ${currency}`,
        `Making Charges: ${formatMoney(buyResult.makingCharge, currency)}`,
        `Additional Fees: ${formatMoney(buyResult.additionalFees, currency)}`,
        `${homepageCopy ? 'Tax' : 'Sales Tax'} (${buyResult.taxPercent}%): ${formatMoney(buyResult.taxAmount, currency)}`,
        `${homepageCopy ? 'Final Total' : 'Final Estimate (Purchase)'}: ${formatMoney(buyResult.finalTotal, currency)} ${currency}`,
        ...(homepageCopy
          ? ['Estimates are for guidance only. Actual dealer prices may vary.']
          : []),
      ].join('\n')

  return (
    <section
      aria-labelledby="buysell-estimate-title"
      aria-live="polite"
      className="relative isolate flex min-w-0 flex-col overflow-hidden rounded-2xl border border-[#24365d] bg-navy-panel p-5 text-white shadow-[0_8px_28px_#17255426] sm:p-6"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-36 -right-24 -z-10 size-[340px] rounded-full border border-navy-border shadow-[0_0_0_24px_#ffffff06,0_0_0_50px_#ffffff04]"
      />

      {!activeResult.valid ? (
        <div className="my-auto rounded-xl border border-[#f87171]/40 bg-[#f87171]/12 p-5 text-sm text-[#fecaca]">
          {activeResult.error || 'Please check your input values.'}
        </div>
      ) : (
        <>
          {/* Highlighted Hero Estimate */}
          <div className="rounded-xl border border-[#3b4a6c] bg-navy-surface/92 px-4 py-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2
                id="buysell-estimate-title"
                className="text-xs font-semibold text-[#e0e7f5]"
              >
                {homepageCopy && !isSell
                  ? 'Your Gold Price Estimate'
                  : 'Estimated Gold Value'}
              </h2>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                  priceSourceIsLive
                    ? 'border-[#34d399]/35 bg-[#34d399]/12 text-[#86efac]'
                    : 'border-gold/35 bg-gold/12 text-gold-light'
                }`}
              >
                <span
                  className={`size-1.5 rounded-full ${
                    priceSourceIsLive ? 'bg-[#34d399]' : 'bg-gold-light'
                  }`}
                />
                {priceSourceLabel}
              </span>
            </div>

            <p className="mt-1 font-bold tracking-[-.05em] break-all text-gold-light tabular-nums text-[clamp(2rem,3.3vw,3rem)] leading-tight">
              {formatMoney(activeResult.meltValue, currency)}{' '}
              <span className="text-sm font-semibold tracking-normal text-[#e0e7f5]">
                {currency}
              </span>
            </p>
            <p className="mt-1 text-xs text-[#ced8ec] tabular-nums">
              {homepageCopy && !isSell ? 'Estimated Gold Value · ' : ''}
              {grossWeight} {unit} of {purityLabel} gold ·{' '}
              {formatPurityPercent(activeResult.purityPercent)} pure
            </p>
          </div>

          {/* Pure Gold Content & 24K Spot Rate */}
          <div className="mt-3 grid grid-cols-2 gap-2.5 text-xs tabular-nums">
            <div className="rounded-lg border border-[#3b4a6c] bg-navy-deep/45 px-3 py-2.5">
              <p className="text-[#b9c6df]">Pure Gold Content</p>
              <p className="mt-0.5 text-sm font-bold text-white">
                {formatWeight(activeResult.fineGoldGrams, 3)} g
              </p>
              <p className="text-[#b9c6df]">
                {formatWeight(activeResult.fineGoldOzt, 4)} oz t
              </p>
            </div>
            <div className="rounded-lg border border-[#3b4a6c] bg-navy-deep/45 px-3 py-2.5">
              <p className="text-[#b9c6df]">24K Spot Rate</p>
              <p className="mt-0.5 text-sm font-bold text-white">
                {formatMoney(activeResult.spotPerOzt, currency)}{' '}
                <span className="text-xs font-normal text-[#b9c6df]">/ oz t</span>
              </p>
              <p className="text-[#b9c6df]">
                {formatMoney(activeResult.spotPerGram24K, currency)} / g
              </p>
            </div>
          </div>

          {/* Dynamic Mode Breakdown */}
          {!isSell ? (
            <dl className="mt-4 grid gap-0 text-sm tabular-nums">
              <div className="flex justify-between gap-3 py-1.5">
                <dt className="text-[#d4ddf0]">
                  {homepageCopy ? 'Base Gold Value' : 'Gold Value'}
                </dt>
                <dd className="text-right font-semibold text-white">
                  {formatMoney(buyResult.meltValue, currency)}
                </dd>
              </div>
              <div className="flex justify-between gap-3 py-1.5">
                <dt className="text-[#d4ddf0]">Making Charges</dt>
                <dd className="text-right font-semibold">
                  {buyResult.makingCharge > 0 ? '+' : ''}
                  {formatMoney(buyResult.makingCharge, currency)}
                </dd>
              </div>
              <div className="flex justify-between gap-3 py-1.5">
                <dt className="text-[#d4ddf0]">Additional Fees</dt>
                <dd className="text-right font-semibold">
                  {buyResult.additionalFees > 0 ? '+' : ''}
                  {formatMoney(buyResult.additionalFees, currency)}
                </dd>
              </div>
              <div className="flex justify-between gap-3 py-1.5">
                <dt className="text-[#d4ddf0]">
                  {homepageCopy ? 'Tax' : 'Sales Tax'} ({buyResult.taxPercent}%)
                </dt>
                <dd className="text-right font-semibold">
                  {formatMoney(buyResult.taxAmount, currency)}
                </dd>
              </div>
              <div className="mt-2 flex items-center justify-between gap-3 border-t border-[#435172] pt-3 font-bold">
                <dt>{homepageCopy ? 'Final Total' : 'Final Estimate (Purchase)'}</dt>
                <dd className="text-right text-[21px] tracking-[-.03em] text-gold-light">
                  {formatMoney(buyResult.finalTotal, currency)}
                </dd>
              </div>
            </dl>
          ) : (
            <dl className="mt-4 grid gap-0 text-sm tabular-nums">
              <div className="flex justify-between gap-3 py-1.5">
                <dt className="text-[#d4ddf0]">Gold Value</dt>
                <dd className="text-right font-semibold text-white">
                  {formatMoney(sellResult.meltValue, currency)}
                </dd>
              </div>
              <div className="flex justify-between gap-3 py-1.5">
                <dt className="text-[#d4ddf0]">
                  Dealer Deduction
                  {sellResult.deductionMode === 'percent' && sellResult.deductionValue > 0
                    ? ` (${sellResult.deductionValue}%)`
                    : ''}
                </dt>
                <dd className="text-right font-semibold text-[#fca5a5]">
                  {sellResult.dealerDeduction > 0 ? '−' : ''}
                  {formatMoney(sellResult.dealerDeduction, currency)}
                </dd>
              </div>
              <div className="flex justify-between gap-3 py-1.5">
                <dt className="text-[#d4ddf0]">Additional Fees</dt>
                <dd className="text-right font-semibold text-[#fca5a5]">
                  {sellResult.additionalFees > 0 ? '−' : ''}
                  {formatMoney(sellResult.additionalFees, currency)}
                </dd>
              </div>
              <div className="mt-2 flex items-center justify-between gap-3 border-t border-[#435172] pt-3 font-bold">
                <dt>Estimated Payout</dt>
                <dd className="text-right text-[21px] tracking-[-.03em] text-gold-light">
                  {formatMoney(sellResult.estimatedPayout, currency)}
                </dd>
              </div>
            </dl>
          )}

          {activeResult.warnings.length > 0 && (
            <ul className="mt-2.5 grid gap-1 text-xs text-gold-light">
              {activeResult.warnings.map((warning) => (
                <li
                  key={warning}
                  className="rounded-lg border border-gold/30 bg-gold/10 px-2.5 py-1.5"
                >
                  {warning}
                </li>
              ))}
            </ul>
          )}

          <ResultActions summaryText={summaryText} />
        </>
      )}

      {/* Bottom Interactive Mode Switch Banner (matches reference image) */}
      <div className="mt-auto pt-3.5">
        {dirty ? (
          <div className="flex items-start gap-2 rounded-xl border border-gold/35 bg-navy-surface px-3.5 py-2.5 text-xs leading-snug text-[#dce5f6]">
            <Icon name="info" className="mt-0.5 size-4 shrink-0 text-gold-light" />
            <span>
              Inputs changed. Click{' '}
              <strong>
                {isSell ? 'Calculate Estimated Payout' : 'Calculate Gold Value'}
              </strong>{' '}
              to update this estimate.
            </span>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => onModeChange(isSell ? 'buy' : 'sell')}
            className="flex w-full items-center gap-3 rounded-xl border border-gold/35 bg-navy-surface/90 px-3.5 py-3 text-left transition-colors hover:border-gold hover:bg-navy-surface"
          >
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-gold/18 text-gold-light">
              <Icon name="info" className="size-4" />
            </span>
            <span className="min-w-0 flex-1 text-xs leading-snug">
              <span className="block font-bold text-white">
                {isSell ? 'Buying Gold?' : 'Selling Gold?'}
              </span>
              <span className="text-[#ced8ec]">
                {isSell
                  ? 'Switch to the Buy Gold tab to estimate your purchase cost.'
                  : 'Switch to the Sell Gold tab to get your estimated payout amount.'}
              </span>
            </span>
            <Icon name="arrow" className="size-4 shrink-0 text-gold-light" />
          </button>
        )}
      </div>

      <span className="sr-only">{announcement}</span>
    </section>
  )
}

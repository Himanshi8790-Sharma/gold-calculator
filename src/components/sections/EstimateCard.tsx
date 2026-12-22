import { formatMoney, formatWeight, type Currency } from '@/lib/gold'
import { formatPurityPercent, type BuyEstimateResult } from '@/lib/goldMath'
import Icon from '@/components/common/Icon'
import ResultActions from './ResultActions'
import type { UnifiedUnit } from './CalculatorForm'

interface EstimateCardProps {
  currency: Currency
  grossWeight: string
  unit: UnifiedUnit
  purityLabel: string
  priceSourceLabel: string
  priceSourceIsLive: boolean
  result: BuyEstimateResult
  dirty: boolean
  announcement: string
}

export default function EstimateCard({
  currency,
  grossWeight,
  unit,
  purityLabel,
  priceSourceLabel,
  priceSourceIsLive,
  result,
  dirty,
  announcement,
}: EstimateCardProps) {
  const hasPurchaseExtras =
    result.makingCharge > 0 || result.additionalFees > 0 || result.taxAmount > 0

  const summaryText = [
    'Your Estimated Gold Value',
    `Item: ${grossWeight} ${unit} of ${purityLabel} (${formatPurityPercent(result.purityPercent)} pure)`,
    `Price source: ${priceSourceLabel}`,
    `Pure gold content: ${formatWeight(result.fineGoldGrams, 4)} g (${formatWeight(result.fineGoldOzt, 4)} oz t)`,
    `24K spot price: ${formatMoney(result.spotPerGram24K, currency)} / g (${formatMoney(result.spotPerOzt, currency)} / oz t)`,
    `Estimated Melt Value: ${formatMoney(result.meltValue, currency)} ${currency}`,
    `Making Charges: ${formatMoney(result.makingCharge, currency)}`,
    `Additional Fees: ${formatMoney(result.additionalFees, currency)}`,
    `Sales Tax (${result.taxPercent}%): ${formatMoney(result.taxAmount, currency)}`,
    ...(hasPurchaseExtras
      ? [`Final Purchase Estimate: ${formatMoney(result.finalTotal, currency)} ${currency}`]
      : []),
    'Note: Theoretical melt value is not a dealer offer or guaranteed retail price.',
  ].join('\n')

  return (
    <section
      aria-labelledby="estimate-title"
      aria-live="polite"
      className="relative isolate flex min-w-0 flex-col overflow-hidden rounded-2xl border border-[#24365d] bg-navy-panel p-5 text-white shadow-[0_8px_28px_#17255426] sm:p-6"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-36 -right-24 -z-10 size-[340px] rounded-full border border-navy-border shadow-[0_0_0_24px_#ffffff06,0_0_0_50px_#ffffff04]"
      />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-[#75674a] bg-gold/12 text-gold-light">
            <Icon name="trend" className="size-5" />
          </span>
          <h2
            id="estimate-title"
            className="text-[21px] leading-tight font-bold tracking-[-.03em]"
          >
            Your Gold Estimate
          </h2>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-bold ${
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

      {!result.valid ? (
        <div className="mt-4 rounded-xl border border-[#f87171]/40 bg-[#f87171]/12 p-4 text-sm text-[#fecaca]">
          {result.error || 'Please check your input values.'}
        </div>
      ) : (
        <>
          <div className="mt-4 rounded-xl border border-[#3b4a6c] bg-navy-surface/92 px-4 py-4">
            <p className="text-xs font-semibold text-[#e0e7f5]">Estimated Gold Value</p>
            <p className="mt-1 font-bold tracking-[-.05em] break-all text-gold-light tabular-nums text-[clamp(1.9rem,3.1vw,2.85rem)] leading-tight">
              {formatMoney(result.meltValue, currency)}{' '}
              <span className="text-sm font-semibold tracking-normal text-[#e0e7f5]">
                {currency}
              </span>
            </p>
            <p className="mt-1 text-xs text-[#ced8ec] tabular-nums">
              {grossWeight} {unit} of {purityLabel} gold ·{' '}
              {formatPurityPercent(result.purityPercent)} pure
            </p>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2 text-xs tabular-nums">
            <div className="rounded-lg border border-[#3b4a6c] bg-navy-deep/45 px-3 py-2">
              <p className="text-[#b9c6df]">Pure Gold Content</p>
              <p className="mt-0.5 font-bold text-white">
                {formatWeight(result.fineGoldGrams, 3)} g
              </p>
              <p className="text-[#b9c6df]">{formatWeight(result.fineGoldOzt, 4)} oz t</p>
            </div>
            <div className="rounded-lg border border-[#3b4a6c] bg-navy-deep/45 px-3 py-2">
              <p className="text-[#b9c6df]">24K Spot Rate</p>
              <p className="mt-0.5 font-bold text-white">
                {formatMoney(result.spotPerGram24K, currency)} / g
              </p>
              <p className="text-[#b9c6df]">
                {formatMoney(result.spotPerOzt, currency)} / oz t
              </p>
            </div>
          </div>

          <dl className="mt-3 grid gap-0 text-sm tabular-nums">
            <div className="flex justify-between gap-3 py-1.5">
              <dt className="text-[#d4ddf0]">Estimated Melt Value</dt>
              <dd className="text-right font-semibold text-white">
                {formatMoney(result.meltValue, currency)}
              </dd>
            </div>
            <div className="flex justify-between gap-3 py-1.5">
              <dt className="text-[#d4ddf0]">Making Charges</dt>
              <dd className="text-right font-semibold">
                {formatMoney(result.makingCharge, currency)}
              </dd>
            </div>
            <div className="flex justify-between gap-3 py-1.5">
              <dt className="text-[#d4ddf0]">Additional Fees</dt>
              <dd className="text-right font-semibold">
                {formatMoney(result.additionalFees, currency)}
              </dd>
            </div>
            <div className="flex justify-between gap-3 py-1.5">
              <dt className="text-[#d4ddf0]">Sales Tax ({result.taxPercent}%)</dt>
              <dd className="text-right font-semibold">
                {formatMoney(result.taxAmount, currency)}
              </dd>
            </div>

            {hasPurchaseExtras && (
              <div className="mt-1.5 flex items-center justify-between gap-3 border-t border-[#435172] pt-2.5 font-bold">
                <dt>Final Purchase Estimate</dt>
                <dd className="text-right text-[20px] tracking-[-.03em] text-gold-light">
                  {formatMoney(result.finalTotal, currency)}
                </dd>
              </div>
            )}
          </dl>

          {result.warnings.length > 0 && (
            <ul className="mt-2 grid gap-1 text-xs text-gold-light">
              {result.warnings.map((warning) => (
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

      <div className="mt-auto pt-3">
        <div className="flex items-start gap-2 rounded-lg border border-[#3b4a6c] bg-navy-surface px-3 py-2 text-xs leading-snug text-[#dce5f6]">
          <Icon name="info" className="mt-0.5 size-3.5 shrink-0 text-gold-light" />
          <span>
            {dirty
              ? 'Inputs changed. Click Calculate Gold Value to update this estimate.'
              : 'Theoretical melt value is not a dealer offer or guaranteed retail price.'}
          </span>
        </div>
      </div>

      <span className="sr-only">{announcement}</span>
    </section>
  )
}

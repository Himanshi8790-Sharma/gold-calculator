import { formatMoney, formatWeight, type Currency, type Unit } from '@/lib/gold'
import { formatPurityPercent, type BuyEstimateResult } from '@/lib/goldMath'
import Icon from '@/components/common/Icon'
import ResultActions from './ResultActions'

interface EstimateCardProps {
  mode: 'buy' | 'melt'
  currency: Currency
  grossWeight: string
  unit: Unit
  purityLabel: string
  result: BuyEstimateResult
  dirty: boolean
  announcement: string
}

export default function EstimateCard({
  mode,
  currency,
  grossWeight,
  unit,
  purityLabel,
  result,
  dirty,
  announcement,
}: EstimateCardProps) {
  const isMeltOnly = mode === 'melt'
  const heroValue = isMeltOnly ? result.meltValue : result.finalTotal
  const hasSpread = !isMeltOnly && Math.abs(result.spreadAmount) >= 0.005

  const summaryText = [
    isMeltOnly ? 'Gold Melt Value Estimate' : 'Gold Value / Buy Estimate',
    `Item: ${grossWeight} ${unit} of ${purityLabel}`,
    `Pure gold content: ${formatWeight(result.fineGoldGrams, 4)} g (${formatWeight(result.fineGoldOzt, 4)} oz t)`,
    `Purity: ${formatPurityPercent(result.purityPercent)}`,
    `Melt value: ${formatMoney(result.meltValue, currency)} ${currency}`,
    ...(!isMeltOnly
      ? [
          `Making charges: ${formatMoney(result.makingCharge, currency)}`,
          ...(Math.abs(result.dealerAdjustment) >= 0.005
            ? [
                `${result.dealerAdjustment >= 0 ? 'Dealer premium' : 'Dealer discount'}: ${formatMoney(result.dealerAdjustment, currency)}`,
              ]
            : []),
          `Sales tax (${result.taxPercent}%): ${formatMoney(result.taxAmount, currency)}`,
          `Final retail/dealer total: ${formatMoney(result.finalTotal, currency)} ${currency}`,
          `Spread vs melt: ${result.spreadAmount >= 0 ? '+' : ''}${formatMoney(result.spreadAmount, currency)} (${result.spreadPercent >= 0 ? '+' : ''}${result.spreadPercent.toFixed(2)}%)`,
        ]
      : []),
    'Note: Estimate for guidance only. Actual dealer prices may vary.',
  ].join('\n')

  return (
    <section
      aria-labelledby="estimate-title"
      aria-live="polite"
      className="relative isolate flex min-w-0 flex-col overflow-hidden rounded-2xl border border-[#24365d] bg-navy-panel p-5 text-white shadow-[0_8px_28px_#17255426] sm:p-7"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-36 -right-24 -z-10 size-[360px] rounded-full border border-navy-border shadow-[0_0_0_25px_#ffffff06,0_0_0_52px_#ffffff05,0_0_0_78px_#ffffff04]"
      />
      <div className="flex items-center gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-[#75674a] bg-gold/12 text-gold-light">
          <Icon name={isMeltOnly ? 'flame' : 'trend'} className="size-[22px]" />
        </span>
        <div>
          <h2
            id="estimate-title"
            className="text-[22px] leading-tight font-bold tracking-[-.04em]"
          >
            {isMeltOnly ? 'Gold Melt Value' : 'Your Gold Estimate'}
          </h2>
          <p className="text-xs text-[#b9c6df]">
            {isMeltOnly
              ? 'Raw metal value before fees & tax'
              : 'Melt value vs. dealer / retail total'}
          </p>
        </div>
      </div>

      {!result.valid ? (
        <div className="mt-5 rounded-xl border border-gold/40 bg-navy-surface/90 p-5 text-sm text-gold-light">
          {result.error || 'Please check your input values.'}
        </div>
      ) : (
        <>
          <div className="mt-5 rounded-xl border border-[#3b4a6c] bg-navy-surface/92 px-4 py-4 sm:px-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-bold tracking-[0.08em] text-[#e0e7f5] uppercase">
                {isMeltOnly ? 'Estimated Melt Value' : 'Estimated Retail / Dealer Total'}
              </p>
              {hasSpread && (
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
              {formatMoney(heroValue, currency)}{' '}
              <span className="text-sm font-semibold tracking-normal text-[#e0e7f5]">
                {currency}
              </span>
            </p>
            <p className="mt-1 text-sm break-words text-[#ced8ec]">
              {grossWeight} {unit} · {purityLabel} ({formatPurityPercent(result.purityPercent)} pure)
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
              <p className="text-[#b9c6df]">Metal rate ({purityLabel})</p>
              <p className="mt-0.5 font-bold text-white">
                {formatMoney(result.ratePerGram, currency)} / g
              </p>
              <p className="text-[#b9c6df]">
                {formatMoney(result.ratePerOzt, currency)} / oz t
              </p>
            </div>
          </div>

          <dl className="mt-4 grid gap-0 text-sm tabular-nums">
            {result.deductionGrams > 0 && (
              <div className="flex justify-between gap-3 py-1.5 text-xs">
                <dt className="text-[#b9c6df]">Net alloy weight (after deduction)</dt>
                <dd className="text-right font-semibold text-white">
                  {formatWeight(result.netGrams, 3)} g
                </dd>
              </div>
            )}
            <div className="flex justify-between gap-3 py-2">
              <dt className="text-[#d4ddf0]">Estimated melt value</dt>
              <dd className="text-right font-semibold break-all text-white">
                {formatMoney(result.meltValue, currency)}
              </dd>
            </div>

            {!isMeltOnly && (
              <>
                <div className="flex justify-between gap-3 py-2">
                  <dt className="text-[#d4ddf0]">Making / fabrication charges</dt>
                  <dd className="text-right font-semibold break-all">
                    {formatMoney(result.makingCharge, currency)}
                  </dd>
                </div>
                {Math.abs(result.dealerAdjustment) >= 0.005 && (
                  <div className="flex justify-between gap-3 py-2">
                    <dt className="text-[#d4ddf0]">
                      {result.dealerAdjustment >= 0 ? 'Dealer premium' : 'Dealer discount'}
                    </dt>
                    <dd
                      className={`text-right font-semibold break-all ${
                        result.dealerAdjustment < 0 ? 'text-[#a7f3c8]' : 'text-white'
                      }`}
                    >
                      {result.dealerAdjustment > 0 ? '+' : ''}
                      {formatMoney(result.dealerAdjustment, currency)}
                    </dd>
                  </div>
                )}
                <div className="flex justify-between gap-3 py-2">
                  <dt className="text-[#d4ddf0]">Sales tax ({result.taxPercent}%)</dt>
                  <dd className="text-right font-semibold break-all">
                    {formatMoney(result.taxAmount, currency)}
                  </dd>
                </div>
                <div className="mt-2 flex items-start justify-between gap-3 border-t border-[#435172] pt-3 font-bold">
                  <dt className="shrink-0">Final total</dt>
                  <dd className="text-right text-[21px] tracking-[-.03em] break-all text-gold-light">
                    {formatMoney(result.finalTotal, currency)}
                  </dd>
                </div>
              </>
            )}
          </dl>

          {result.warnings.length > 0 && (
            <ul className="mt-3 grid gap-1 text-xs text-gold-light">
              {result.warnings.map((warning) => (
                <li
                  key={warning}
                  className="rounded-lg border border-gold/30 bg-gold/10 px-3 py-1.5"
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
        <div className="flex items-start gap-2 rounded-lg border border-[#3b4a6c] bg-navy-surface px-3 py-2.5 text-xs leading-snug text-[#dce5f6]">
          <Icon name="info" className="mt-0.5 size-4 text-gold-light" />
          <span>
            {dirty
              ? 'Inputs changed. Click Calculate Gold Value to update this estimate.'
              : 'Estimates are for guidance only. Actual dealer and retail prices may vary.'}
          </span>
        </div>
      </div>

      <span className="sr-only">{announcement}</span>
    </section>
  )
}

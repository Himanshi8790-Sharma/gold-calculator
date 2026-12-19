import {
  calculatePricePerGram,
  formatDateTime,
  formatMoney,
  priceGuideKarats,
  type Currency,
  type FxRates,
  type GoldQuote,
} from '@/lib/gold'
import { containerClass, h2Class, kickerClass } from '@/lib/styles'
import Icon from '@/components/common/Icon'

interface PriceGuideSectionProps {
  currency: Currency
  quote: GoldQuote
  fx: FxRates
  fxLive: boolean
  statusLabel: string
}

export default function PriceGuideSection({
  currency,
  quote,
  fx,
  fxLive,
  statusLabel,
}: PriceGuideSectionProps) {
  return (
    <section id="gold-prices" className={`${containerClass} scroll-mt-5 pt-13 pb-14 sm:pt-17 sm:pb-17`}>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className={kickerClass}>Market snapshot</p>
          <h2 className={`mt-2 ${h2Class}`}>Gold Price Guide</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Gold spot rates per gram in {currency}, adjusted by purity.
          </p>
        </div>
        <div className="text-sm leading-relaxed text-muted">
          <p className="flex items-center gap-2 font-semibold text-navy">
            <Icon name="clock" className="size-4 text-[#805c17]" /> {statusLabel}
          </p>
          <p>
            Quote timestamp:{' '}
            <time dateTime={quote.updatedAt}>{formatDateTime(quote.updatedAt)}</time>
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {priceGuideKarats.map((karat) => (
          <article
            key={karat}
            className="rounded-xl border border-[#e9e2d2] bg-white px-5 py-4 shadow-[0_4px_12px_#17255408]"
          >
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-lg bg-[#f8efda] text-[#805c17]">
                <Icon name="gold" />
              </span>
              <div>
                <h3 className="font-bold text-navy">{karat}K Gold</h3>
                <p className="text-sm text-muted">
                  {karat === 24 ? 'Pure gold' : `${((karat / 24) * 100).toFixed(1)}% purity`}
                </p>
              </div>
            </div>
            <p className="mt-3 font-bold tracking-tight text-navy tabular-nums text-[27px]">
              {formatMoney(calculatePricePerGram(quote, fx, currency, karat), currency)}{' '}
              <span className="text-sm font-medium tracking-normal text-muted">/ g</span>
            </p>
          </article>
        ))}
      </div>

      <p className="mt-2 text-sm text-muted">
        Gold quotes from{' '}
        <a
          href="https://gold-api.com/"
          className="inline-flex min-h-11 items-center font-semibold text-[#805c17] underline underline-offset-2"
        >
          Gold API
        </a>
        . Currency conversion from{' '}
        <a
          href="https://frankfurter.dev/"
          className="inline-flex min-h-11 items-center font-semibold text-[#805c17] underline underline-offset-2"
        >
          Frankfurter
        </a>
        .{' '}
        {currency !== 'USD' &&
          `${fxLive ? 'Daily' : 'Reference'} FX rate dated ${fx.date}.`}
      </p>
    </section>
  )
}

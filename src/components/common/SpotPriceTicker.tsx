'use client'

import { formatMoney } from '@/lib/gold'
import { containerClass } from '@/lib/styles'
import Icon from './Icon'
import { useMarket } from './MarketProvider'

export default function SpotPriceTicker() {
  const { quote, feed, isRefreshing, statusLabel, refresh } = useMarket()

  const dotColor =
    feed === 'live'
      ? 'bg-success'
      : feed === 'offline'
        ? 'bg-[#b45309]'
        : 'bg-warning'

  return (
    <div
      data-no-print="true"
      className="border-b border-[#eee2c7] bg-gold-tint"
    >
      <div
        className={`${containerClass} flex min-h-11 flex-wrap items-center gap-x-5 gap-y-1 py-2 text-sm`}
      >
        <span className="inline-flex items-center gap-2 font-bold text-navy">
          <Icon name="trend" className="size-[18px] text-[#8a641c]" /> Gold spot price
        </span>
        <span className="font-bold tabular-nums text-navy">
          {formatMoney(quote.price, 'USD')}{' '}
          <span className="font-medium text-muted">/ troy oz</span>
        </span>
        <div className="inline-flex items-center gap-3 sm:ml-auto">
          <span className="inline-flex items-center gap-2 font-medium text-[#464f61]">
            <span className={`size-2 rounded-full ${dotColor}`} />
            {statusLabel}
          </span>
          <button
            type="button"
            onClick={() => void refresh()}
            disabled={isRefreshing}
            aria-label="Refresh gold spot price"
            title="Refresh spot price"
            className="inline-flex size-8 items-center justify-center rounded-lg border border-gold-border bg-white/80 text-navy transition-colors hover:border-gold hover:bg-white disabled:opacity-50"
          >
            <Icon
              name="refresh"
              className={`size-3.5 ${isRefreshing ? 'animate-spin' : ''}`}
            />
          </button>
        </div>
      </div>
    </div>
  )
}

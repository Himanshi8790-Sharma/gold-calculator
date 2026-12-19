'use client'

import { formatMoney } from '@/lib/gold'
import { containerClass } from '@/lib/styles'
import Icon from './Icon'
import { useMarket } from './MarketProvider'

export default function SpotPriceTicker() {
  const { quote, feed, statusLabel } = useMarket()

  return (
    <div className="border-b border-[#eee2c7] bg-[#fcf7e9]">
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
        <span className="inline-flex items-center gap-2 font-medium text-[#464f61] sm:ml-auto">
          <span
            className={`size-2 rounded-full ${
              feed === 'live' ? 'bg-[#27754a]' : 'bg-[#a76f21]'
            }`}
          />
          {statusLabel}
        </span>
      </div>
    </div>
  )
}

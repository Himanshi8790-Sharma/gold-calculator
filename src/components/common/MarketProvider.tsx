'use client'

import { createContext, useContext, useState, type ReactNode } from 'react'
import { useMarketData } from '@/hooks/useMarketData'
import {
  getFeedStatusLabel,
  type Currency,
  type FeedStatus,
  type FxRates,
  type GoldQuote,
} from '@/lib/gold'

interface MarketContextValue {
  quote: GoldQuote
  fx: FxRates
  feed: FeedStatus
  fxLive: boolean
  isStale: boolean
  isRefreshing: boolean
  lastCheckedAt: string | null
  statusLabel: string
  currency: Currency
  setCurrency: (currency: Currency) => void
  refresh: () => Promise<void>
}

const MarketContext = createContext<MarketContextValue | null>(null)

export function MarketProvider({ children }: { children: ReactNode }) {
  const { quote, fx, feed, fxLive, isStale, isRefreshing, lastCheckedAt, refresh } =
    useMarketData()
  const [currency, setCurrency] = useState<Currency>('USD')
  const statusLabel = getFeedStatusLabel(feed)

  return (
    <MarketContext.Provider
      value={{
        quote,
        fx,
        feed,
        fxLive,
        isStale,
        isRefreshing,
        lastCheckedAt,
        statusLabel,
        currency,
        setCurrency,
        refresh,
      }}
    >
      {children}
    </MarketContext.Provider>
  )
}

export function useMarket(): MarketContextValue {
  const ctx = useContext(MarketContext)
  if (!ctx) {
    throw new Error('useMarket must be used within a MarketProvider')
  }
  return ctx
}

'use client'

import { createContext, useContext, type ReactNode } from 'react'
import { useMarketData } from '@/hooks/useMarketData'
import {
  getFeedStatusLabel,
  type FeedStatus,
  type FxRates,
  type GoldQuote,
} from '@/lib/gold'

interface MarketContextValue {
  quote: GoldQuote
  fx: FxRates
  feed: FeedStatus
  fxLive: boolean
  statusLabel: string
}

const MarketContext = createContext<MarketContextValue | null>(null)

export function MarketProvider({ children }: { children: ReactNode }) {
  const { quote, fx, feed, fxLive } = useMarketData()
  const statusLabel = getFeedStatusLabel(feed)

  return (
    <MarketContext.Provider value={{ quote, fx, feed, fxLive, statusLabel }}>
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

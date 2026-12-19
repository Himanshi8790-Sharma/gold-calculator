'use client'

import { useEffect, useState } from 'react'
import {
  currencyNames,
  referenceFx,
  referenceQuote,
  type FeedStatus,
  type FxRates,
  type GoldQuote,
} from '@/lib/gold'

export function useMarketData() {
  const [quote, setQuote] = useState<GoldQuote>(referenceQuote)
  const [fx, setFx] = useState<FxRates>(referenceFx)
  const [feed, setFeed] = useState<FeedStatus>('checking')
  const [fxLive, setFxLive] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    const fetchData = async (url: string) => {
      const response = await fetch(url, {
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(10000)]),
      })
      if (!response.ok) throw new Error('Price feed unavailable')
      return response.json()
    }

    const loadGold = async () => {
      try {
        const data = await fetchData('https://api.gold-api.com/price/XAU')
        const timestamp = Date.parse(data.updatedAt)
        if (
          !(
            typeof data.price === 'number' &&
            Number.isFinite(data.price) &&
            data.price > 0 &&
            Number.isFinite(timestamp)
          )
        ) {
          throw new Error('Invalid gold quote')
        }
        setQuote({ price: data.price, updatedAt: data.updatedAt })
        setFeed(Math.abs(Date.now() - timestamp) <= 900000 ? 'live' : 'delayed')
      } catch {
        if (!controller.signal.aborted) setFeed('offline')
      }
    }

    const loadFx = async () => {
      try {
        const data = await fetchData(
          'https://api.frankfurter.dev/v1/latest?base=USD&symbols=EUR,GBP,CAD,AUD,INR'
        )
        const rates = { USD: 1, ...data.rates }
        if (
          !(
            Number.isFinite(Date.parse(data.date)) &&
            Object.keys(currencyNames).every(
              (key) => Number.isFinite(rates[key]) && rates[key] > 0
            )
          )
        ) {
          throw new Error('Invalid exchange rates')
        }
        setFx({ date: data.date, rates })
        setFxLive(true)
      } catch {
        if (!controller.signal.aborted) setFxLive(false)
      }
    }

    void loadGold()
    void loadFx()

    const timer = window.setInterval(loadGold, 60000)

    return () => {
      controller.abort()
      window.clearInterval(timer)
    }
  }, [])

  return { quote, fx, feed, fxLive }
}

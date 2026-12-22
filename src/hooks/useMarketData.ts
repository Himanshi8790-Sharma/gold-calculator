'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import {
  currencyNames,
  referenceFx,
  referenceQuote,
  type FeedStatus,
  type FxRates,
  type GoldQuote,
} from '@/lib/gold'

const GOLD_POLL_MS = 60_000
const FX_POLL_MS = 3_600_000
const LIVE_THRESHOLD_MS = 900_000 // 15 minutes
const STALE_THRESHOLD_MS = 86_400_000 // 24 hours

export function useMarketData() {
  const [quote, setQuote] = useState<GoldQuote>(referenceQuote)
  const [fx, setFx] = useState<FxRates>(referenceFx)
  const [feed, setFeed] = useState<FeedStatus>('checking')
  const [fxLive, setFxLive] = useState(false)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [isStale, setIsStale] = useState(false)
  const [lastCheckedAt, setLastCheckedAt] = useState<string | null>(null)
  const hasLiveGoldRef = useRef(false)
  const controllerRef = useRef<AbortController | null>(null)

  const fetchJson = useCallback(async (url: string, signal: AbortSignal) => {
    const response = await fetch(url, {
      signal: AbortSignal.any([signal, AbortSignal.timeout(10_000)]),
      cache: 'no-store',
    })
    if (!response.ok) throw new Error('Price feed unavailable')
    return response.json()
  }, [])

  const loadGold = useCallback(
    async (signal: AbortSignal) => {
      try {
        const data = await fetchJson('https://api.gold-api.com/price/XAU', signal)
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
        hasLiveGoldRef.current = true
        setQuote({ price: data.price, updatedAt: data.updatedAt })
        const ageMs = Math.abs(Date.now() - timestamp)
        setFeed(ageMs <= LIVE_THRESHOLD_MS ? 'live' : 'delayed')
        setIsStale(ageMs > STALE_THRESHOLD_MS)
        setLastCheckedAt(new Date().toISOString())
      } catch {
        if (!signal.aborted) {
          setFeed(hasLiveGoldRef.current ? 'stale' : 'offline')
          setIsStale(!hasLiveGoldRef.current)
          setLastCheckedAt(new Date().toISOString())
        }
      }
    },
    [fetchJson]
  )

  const loadFx = useCallback(
    async (signal: AbortSignal) => {
      try {
        const data = await fetchJson(
          'https://api.frankfurter.dev/v1/latest?base=USD&symbols=EUR,GBP,CAD,AUD,INR',
          signal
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
        if (!signal.aborted) setFxLive(false)
      }
    },
    [fetchJson]
  )

  const refresh = useCallback(async () => {
    const controller = controllerRef.current
    if (!controller || controller.signal.aborted) return
    setIsRefreshing(true)
    try {
      await Promise.all([loadGold(controller.signal), loadFx(controller.signal)])
    } finally {
      if (!controller.signal.aborted) setIsRefreshing(false)
    }
  }, [loadGold, loadFx])

  useEffect(() => {
    const controller = new AbortController()
    controllerRef.current = controller

    void loadGold(controller.signal)
    void loadFx(controller.signal)

    const goldTimer = window.setInterval(() => {
      void loadGold(controller.signal)
    }, GOLD_POLL_MS)

    const fxTimer = window.setInterval(() => {
      void loadFx(controller.signal)
    }, FX_POLL_MS)

    return () => {
      controller.abort()
      window.clearInterval(goldTimer)
      window.clearInterval(fxTimer)
    }
  }, [loadGold, loadFx])

  return { quote, fx, feed, fxLive, isStale, isRefreshing, lastCheckedAt, refresh }
}

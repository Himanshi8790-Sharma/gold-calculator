import type { Metadata } from 'next'
import GoldCalculatorPageView from '@/components/pages/GoldCalculatorPageView'

export const metadata: Metadata = {
  title: 'Gold Calculator',
  description:
    'Calculate the value of 12K, 14K, 16K, 18K, 22K, 24K, or custom purity gold. Includes melt value, scrap payout, budget reverse calculator, multi-item lots, and US Gold Eagle/Buffalo coins.',
  alternates: { canonical: 'https://goldscalculator.us.com/gold-calculator' },
}

export default function GoldCalculatorPage() {
  return <GoldCalculatorPageView />
}

import type { Metadata } from 'next'
import GoldCalculatorPageView from '@/components/pages/GoldCalculatorPageView'

export const metadata: Metadata = {
  title: 'Gold Calculator',
  description:
    'Calculate the value of 10K, 14K, 18K, 22K, or 24K gold by weight, purity, making charges, and tax in your preferred currency.',
  alternates: { canonical: 'https://goldscalculator.us.com/gold-calculator' },
}

export default function GoldCalculatorPage() {
  return <GoldCalculatorPageView />
}

import type { Metadata } from 'next'
import GoldPriceGuidePageView from '@/components/pages/GoldPriceGuidePageView'

export const metadata: Metadata = {
  title: 'Gold Price Guide',
  description:
    'View live gold spot rates per gram, 10 grams, pennyweight, and troy ounce across 10K, 14K, 18K, 22K, and 24K purity.',
  alternates: { canonical: 'https://goldscalculator.us.com/gold-price-guide' },
}

export default function GoldPriceGuidePage() {
  return <GoldPriceGuidePageView />
}

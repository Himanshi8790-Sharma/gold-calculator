import type { Metadata } from 'next'
import GoldPriceGuidePageView from '@/components/pages/GoldPriceGuidePageView'

export const metadata: Metadata = {
  title: 'Gold Price Guide',
  description:
    'View live gold spot rates per grain, gram, pennyweight, troy ounce, and kilogram across 12K, 14K, 16K, 18K, 22K, and 24K purity.',
  alternates: { canonical: 'https://goldscalculator.us.com/gold-price-guide' },
}

export default function GoldPriceGuidePage() {
  return <GoldPriceGuidePageView />
}

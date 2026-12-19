import type { Metadata } from 'next'
import HowItWorksPageView from '@/components/pages/HowItWorksPageView'

export const metadata: Metadata = {
  title: 'How It Works',
  description:
    'Learn how gold purity, troy ounce conversion, spot prices, making charges, and taxes are combined to calculate gold value.',
  alternates: { canonical: 'https://goldscalculator.us.com/how-it-works' },
}

export default function HowItWorksPage() {
  return <HowItWorksPageView />
}

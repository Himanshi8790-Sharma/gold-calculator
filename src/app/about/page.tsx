import type { Metadata } from 'next'
import AboutPageView from '@/components/pages/AboutPageView'

export const metadata: Metadata = {
  title: 'About Us',
  description:
    'Learn about GoldsCalculator.us.com — a free, transparent, no-sign-up tool for estimating gold jewelry and bullion value.',
  alternates: { canonical: 'https://goldscalculator.us.com/about' },
}

export default function AboutPage() {
  return <AboutPageView />
}

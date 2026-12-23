import type { Metadata } from 'next'
import BlogPageView from '@/components/pages/BlogPageView'

export const metadata: Metadata = {
  title: 'Blog',
  description:
    'Gold valuation guides covering karat purity, spot vs. retail prices, troy ounces, US Mint coins, and selling tips.',
  alternates: { canonical: 'https://goldscalculator.us.com/blog/' },
}

export default function BlogPage() {
  return <BlogPageView />
}

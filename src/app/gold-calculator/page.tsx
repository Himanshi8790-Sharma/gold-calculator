import type { Metadata } from 'next'
import JsonLd from '@/components/common/JsonLd'
import GoldCalculatorPageView from '@/components/pages/GoldCalculatorPageView'
import {
  breadcrumbSchema,
  buildPageMetadata,
  jsonLdGraph,
  webPageSchema,
} from '@/lib/seo'

const title = 'Gold Value Calculator – Buy & Sell Estimator'
const description =
  'Estimate the melt value, purchase price, or dealer sell payout of 12K, 14K, 16K, 18K, 22K, or 24K gold using live US spot rates, weight units, and optional fees.'

export const metadata: Metadata = buildPageMetadata({
  title,
  description,
  path: '/gold-calculator/',
})

const structuredData = jsonLdGraph([
  webPageSchema({
    type: 'WebPage',
    name: title,
    description,
    path: '/gold-calculator/',
  }),
  breadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Gold Calculator', path: '/gold-calculator/' },
  ]),
])

export default function GoldCalculatorPage() {
  return (
    <>
      <GoldCalculatorPageView />
      <JsonLd data={structuredData} />
    </>
  )
}

import type { Metadata } from 'next'
import JsonLd from '@/components/common/JsonLd'
import GoldPriceGuidePageView from '@/components/pages/GoldPriceGuidePageView'
import { priceGuideFaqs } from '@/components/sections/price-guide/PriceGuideFaqSection'
import {
  breadcrumbSchema,
  buildPageMetadata,
  faqSchema,
  jsonLdGraph,
  webPageSchema,
} from '@/lib/seo'

const title = 'Gold Price Guide – Live Rate Per Gram by Karat'
const description =
  'View live gold spot rates per gram, pennyweight, troy ounce, and kilogram across 12K, 14K, 16K, 18K, 22K, and 24K purity in USD and major currencies.'

export const metadata: Metadata = buildPageMetadata({
  title,
  description,
  path: '/gold-price-guide/',
})

const structuredData = jsonLdGraph([
  webPageSchema({
    type: 'WebPage',
    name: title,
    description,
    path: '/gold-price-guide/',
  }),
  breadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Gold Price Guide', path: '/gold-price-guide/' },
  ]),
  faqSchema(priceGuideFaqs),
])

export default function GoldPriceGuidePage() {
  return (
    <>
      <GoldPriceGuidePageView />
      <JsonLd data={structuredData} />
    </>
  )
}

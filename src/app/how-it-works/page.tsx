import type { Metadata } from 'next'
import JsonLd from '@/components/common/JsonLd'
import HowItWorksPageView from '@/components/pages/HowItWorksPageView'
import { howItWorksFaqs } from '@/components/sections/how-it-works/HowItWorksFaqSection'
import {
  breadcrumbSchema,
  buildPageMetadata,
  faqSchema,
  jsonLdGraph,
  webPageSchema,
} from '@/lib/seo'

const title = 'How It Works – Gold Valuation Formula & Methodology'
const description =
  'Learn how gold purity, troy ounce conversion, live spot prices, making charges, dealer deductions, and optional sales tax combine to calculate gold value.'

export const metadata: Metadata = buildPageMetadata({
  title,
  description,
  path: '/how-it-works/',
})

const structuredData = jsonLdGraph([
  webPageSchema({
    type: 'WebPage',
    name: title,
    description,
    path: '/how-it-works/',
  }),
  breadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'How It Works', path: '/how-it-works/' },
  ]),
  faqSchema(howItWorksFaqs),
])

export default function HowItWorksPage() {
  return (
    <>
      <HowItWorksPageView />
      <JsonLd data={structuredData} />
    </>
  )
}

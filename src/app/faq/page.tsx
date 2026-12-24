import type { Metadata } from 'next'
import JsonLd from '@/components/common/JsonLd'
import FaqPageView from '@/components/pages/FaqPageView'
import { faqPageItems } from '@/lib/gold'
import {
  breadcrumbSchema,
  buildPageMetadata,
  faqSchema,
  jsonLdGraph,
  webPageSchema,
} from '@/lib/seo'

const title = 'Frequently Asked Questions'
const description =
  'Clear answers about gold purity, calculator estimates, weight units, making charges, live spot rates, accuracy, and user privacy.'

export const metadata: Metadata = buildPageMetadata({
  title,
  description,
  path: '/faq/',
})

const structuredData = jsonLdGraph([
  webPageSchema({
    type: 'WebPage',
    name: title,
    description,
    path: '/faq/',
  }),
  breadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'FAQ', path: '/faq/' },
  ]),
  faqSchema(faqPageItems),
])

export default function FaqPage() {
  return (
    <>
      <FaqPageView />
      <JsonLd data={structuredData} />
    </>
  )
}

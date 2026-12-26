import type { Metadata } from 'next'
import JsonLd from '@/components/common/JsonLd'
import BlogPageView from '@/components/pages/BlogPageView'
import {
  breadcrumbSchema,
  buildPageMetadata,
  jsonLdGraph,
  webPageSchema,
} from '@/lib/seo'

export const dynamic = 'force-dynamic'

const title = 'Blog & Practical Gold Guides'
const description =
  'Gold valuation guides covering karat purity, spot vs. retail prices, troy ounces, US Mint coins, making charges, and practical selling tips.'

export const metadata: Metadata = buildPageMetadata({
  title,
  description,
  path: '/blog/',
})

const structuredData = jsonLdGraph([
  webPageSchema({
    type: 'CollectionPage',
    name: title,
    description,
    path: '/blog/',
  }),
  breadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: 'Blog', path: '/blog/' },
  ]),
])

export default function BlogPage() {
  return (
    <>
      <BlogPageView />
      <JsonLd data={structuredData} />
    </>
  )
}

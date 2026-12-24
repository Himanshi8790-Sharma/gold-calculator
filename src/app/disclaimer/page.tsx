import type { Metadata } from 'next'
import JsonLd from '@/components/common/JsonLd'
import PolicyPageView from '@/components/pages/PolicyPageView'
import { policyDetails } from '@/lib/gold'
import {
  breadcrumbSchema,
  buildPageMetadata,
  jsonLdGraph,
  webPageSchema,
} from '@/lib/seo'

const page = policyDetails.disclaimer

export const metadata: Metadata = buildPageMetadata({
  title: page.title,
  description: page.description,
  path: '/disclaimer/',
})

const structuredData = jsonLdGraph([
  webPageSchema({
    type: 'WebPage',
    name: page.title,
    description: page.description,
    path: '/disclaimer/',
  }),
  breadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: page.title, path: '/disclaimer/' },
  ]),
])

export default function DisclaimerPage() {
  return (
    <>
      <PolicyPageView
        title={page.title}
        description={page.description}
        sections={page.sections}
        activePath="/disclaimer"
      />
      <JsonLd data={structuredData} />
    </>
  )
}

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

const page = policyDetails.terms

export const metadata: Metadata = buildPageMetadata({
  title: page.title,
  description: page.description,
  path: '/terms-conditions/',
})

const structuredData = jsonLdGraph([
  webPageSchema({
    type: 'WebPage',
    name: page.title,
    description: page.description,
    path: '/terms-conditions/',
  }),
  breadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: page.title, path: '/terms-conditions/' },
  ]),
])

export default function TermsConditionsPage() {
  return (
    <>
      <PolicyPageView
        title={page.title}
        description={page.description}
        sections={page.sections}
        activePath="/terms-conditions"
      />
      <JsonLd data={structuredData} />
    </>
  )
}

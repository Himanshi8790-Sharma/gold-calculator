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

const page = policyDetails['privacy-policy']

export const metadata: Metadata = buildPageMetadata({
  title: page.title,
  description: page.description,
  path: '/privacy-policy/',
})

const structuredData = jsonLdGraph([
  webPageSchema({
    type: 'WebPage',
    name: page.title,
    description: page.description,
    path: '/privacy-policy/',
  }),
  breadcrumbSchema([
    { name: 'Home', path: '/' },
    { name: page.title, path: '/privacy-policy/' },
  ]),
])

export default function PrivacyPolicyPage() {
  return (
    <>
      <PolicyPageView
        title={page.title}
        description={page.description}
        sections={page.sections}
        activePath="/privacy-policy"
      />
      <JsonLd data={structuredData} />
    </>
  )
}

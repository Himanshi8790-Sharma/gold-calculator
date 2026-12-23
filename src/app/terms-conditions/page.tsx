import type { Metadata } from 'next'
import PolicyPageView from '@/components/pages/PolicyPageView'
import { policyDetails } from '@/lib/gold'

const page = policyDetails.terms

export const metadata: Metadata = {
  title: page.title,
  description: page.description,
  alternates: { canonical: 'https://goldscalculator.us.com/terms-conditions/' },
}

export default function TermsConditionsPage() {
  return (
    <PolicyPageView
      title={page.title}
      description={page.description}
      sections={page.sections}
      activePath="/terms-conditions"
    />
  )
}

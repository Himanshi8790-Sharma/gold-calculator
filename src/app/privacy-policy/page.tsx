import type { Metadata } from 'next'
import PolicyPageView from '@/components/pages/PolicyPageView'
import { policyDetails } from '@/lib/gold'

const page = policyDetails['privacy-policy']

export const metadata: Metadata = {
  title: page.title,
  description: page.description,
  alternates: { canonical: 'https://goldscalculator.us.com/privacy-policy' },
}

export default function PrivacyPolicyPage() {
  return (
    <PolicyPageView
      title={page.title}
      description={page.description}
      sections={page.sections}
      activePath="/privacy-policy"
    />
  )
}

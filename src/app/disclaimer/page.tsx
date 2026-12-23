import type { Metadata } from 'next'
import PolicyPageView from '@/components/pages/PolicyPageView'
import { policyDetails } from '@/lib/gold'

const page = policyDetails.disclaimer

export const metadata: Metadata = {
  title: page.title,
  description: page.description,
  alternates: { canonical: 'https://goldscalculator.us.com/disclaimer' },
}

export default function DisclaimerPage() {
  return (
    <PolicyPageView
      title={page.title}
      description={page.description}
      sections={page.sections}
      activePath="/disclaimer"
    />
  )
}

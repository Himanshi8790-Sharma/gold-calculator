import type { Metadata } from 'next'
import ContactPageView from '@/components/pages/ContactPageView'

export const metadata: Metadata = {
  title: 'Contact',
  description:
    'Contact GoldsCalculator.us.com with questions, feedback, or suggestions about our gold value calculator.',
  alternates: { canonical: 'https://goldscalculator.us.com/contact' },
}

export default function ContactPage() {
  return <ContactPageView />
}

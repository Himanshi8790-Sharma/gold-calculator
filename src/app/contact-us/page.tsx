import type { Metadata } from 'next'
import ContactPageView from '@/components/pages/ContactPageView'

export const metadata: Metadata = {
  title: 'Contact Us',
  description:
    'Contact GoldsCalculator.us.com with questions, feedback, or suggestions about our gold value calculator.',
  alternates: { canonical: 'https://goldscalculator.us.com/contact-us/' },
}

export default function ContactUsPage() {
  return <ContactPageView />
}

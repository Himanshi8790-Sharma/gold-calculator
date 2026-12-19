import PageHeader from '@/components/common/PageHeader'
import ContactSection from '@/components/sections/ContactSection'

export default function ContactPageView() {
  return (
    <>
      <PageHeader
        label="Get in touch"
        title="Contact"
        description="Have a question, found a bug, or want to suggest a feature for the calculator? Reach out anytime."
      />
      <ContactSection />
    </>
  )
}

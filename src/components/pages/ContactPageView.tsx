import PageCtaSection from '@/components/common/PageCtaSection'
import ContactHeroSection from '@/components/sections/ContactHeroSection'
import ContactSection from '@/components/sections/ContactSection'

export default function ContactPageView() {
  return (
    <>
      {/* Fold 1: Split Hero */}
      <ContactHeroSection />

      {/* Fold 2: Info (Left) + Form (Right) */}
      <ContactSection />

      {/* Fold 3: CTA */}
      <PageCtaSection
        badge="Try the tool"
        title="Check Your Gold Value"
        highlight="in Seconds"
        description="Use live market spot rates with Buy Gold and Sell Gold modes to get a clear, itemized estimate."
        primaryLabel="Calculate Gold Value"
        primaryHref="/gold-calculator/"
        secondaryLabel="Read FAQs"
        secondaryHref="/faq/"
      />
    </>
  )
}

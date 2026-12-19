import PageHeader from '@/components/common/PageHeader'
import AboutSection from '@/components/sections/AboutSection'
import FaqSection from '@/components/sections/FaqSection'
import HowItWorksSection from '@/components/sections/HowItWorksSection'

export default function AboutPageView() {
  return (
    <>
      <PageHeader
        label="About GoldsCalculator.us.com"
        title="About Us"
        description="We build clear, transparent gold estimation tools so anyone can check metal value before buying, selling, or insuring gold."
      />
      <AboutSection />
      <HowItWorksSection />
      <FaqSection />
    </>
  )
}

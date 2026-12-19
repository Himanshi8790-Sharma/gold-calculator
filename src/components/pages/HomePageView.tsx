import AboutSection from '@/components/sections/AboutSection'
import CalculationGuideSection from '@/components/sections/CalculationGuideSection'
import FaqSection from '@/components/sections/FaqSection'
import GoldCalculatorWorkspace from '@/components/sections/GoldCalculatorWorkspace'
import HeroSection from '@/components/sections/HeroSection'
import HowItWorksSection from '@/components/sections/HowItWorksSection'

export default function HomePageView() {
  return (
    <>
      <HeroSection />
      <GoldCalculatorWorkspace overlapHero showPriceGuide />
      <HowItWorksSection />
      <AboutSection />
      <CalculationGuideSection />
      <FaqSection />
    </>
  )
}

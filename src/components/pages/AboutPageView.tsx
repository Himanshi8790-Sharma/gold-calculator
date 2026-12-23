import AboutFeaturesSection from '@/components/sections/about/AboutFeaturesSection'
import AboutHeroSection from '@/components/sections/about/AboutHeroSection'
import AboutMissionSection from '@/components/sections/about/AboutMissionSection'
import AboutTransparencySection from '@/components/sections/about/AboutTransparencySection'

export default function AboutPageView() {
  return (
    <>
      {/* Fold 1: About Us Hero */}
      <AboutHeroSection />

      {/* Fold 2: Why We Built This Tool */}
      <AboutMissionSection />

      {/* Fold 3: What Our Calculator Offers */}
      <AboutFeaturesSection />

      {/* Fold 4: Our Commitment to Transparency & Contact CTA */}
      <AboutTransparencySection />
    </>
  )
}

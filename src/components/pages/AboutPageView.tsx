// import AboutFeaturesSection from '@/components/sections/about/AboutFeaturesSection'
// import AboutHeroSection from '@/components/sections/about/AboutHeroSection'
// import AboutMissionSection from '@/components/sections/about/AboutMissionSection'
// import AboutTransparencySection from '@/components/sections/about/AboutTransparencySection'

// export default function AboutPageView() {
//   return (
//     <>
//       {/* Fold 1: About Us Hero */}
//       <AboutHeroSection />

//       {/* Fold 2: Why We Built This Tool */}
//       <AboutMissionSection />

//       {/* Fold 3: What Our Calculator Offers */}
//       <AboutFeaturesSection />

//       {/* Fold 4: Our Commitment to Transparency & Contact CTA */}
//       <AboutTransparencySection />
//     </>
//   )
// }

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

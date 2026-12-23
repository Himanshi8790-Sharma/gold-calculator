import { containerClass } from '@/lib/styles'
import Icon from '@/components/common/Icon'
import SectionIntro from '@/components/common/SectionIntro'

const spotPoints = [
  'Wholesale benchmark price for raw fine gold',
  'Quoted globally per troy ounce (31.1035 g)',
  'Excludes fabrication, design labor, and retail markups',
  'Used as the starting baseline for dealer quotes',
] as const

const retailPoints = [
  'Price paid at a jeweler or bullion dealer counter',
  'Includes making/fabrication charges and store overhead',
  'Often adds dealer premiums (higher on fractional coins)',
  'May include state and local sales tax where applicable',
] as const

export default function PriceGuideSpotVsRetailSection() {
  return (
    <section
      id="spot-vs-retail"
      aria-labelledby="spot-vs-retail-title"
      className="scroll-mt-24 border-y border-line bg-white py-14 sm:py-18"
    >
      <div className={containerClass}>
        <SectionIntro
          id="spot-vs-retail-title"
          label="Pricing explained"
          title="Understanding Gold Spot Price vs. Retail Price"
        >
          Spot price measures raw gold metal value, while retail prices reflect the
          finished item, craftsmanship, dealer margins, and applicable tax.
        </SectionIntro>

        <div className="grid gap-6 md:grid-cols-2">
          <article className="overflow-hidden rounded-2xl border border-gold-border bg-cream/65 shadow-[0_8px_24px_rgba(23,37,84,0.05)]">
            <div className="relative h-52 overflow-hidden bg-navy-deep sm:h-60">
              <img
                src="/gold-bullion.webp"
                width={1200}
                height={800}
                alt="Investment gold bullion bars representing wholesale spot price"
                className="size-full object-cover object-center"
              />
              <span className="absolute top-4 left-4 rounded-full bg-navy/90 px-3 py-1 text-xs font-bold text-gold-light backdrop-blur-sm">
                Spot / Bullion Baseline
              </span>
            </div>
            <div className="p-6">
              <h3 className="text-xl font-bold text-navy">Gold Spot Price</h3>
              <p className="mt-1.5 text-sm text-muted">
                The live global market value of pure unfabricated gold.
              </p>
              <ul className="mt-4 grid gap-2.5 text-sm text-navy">
                {spotPoints.map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-gold-soft text-gold-dark">
                      <Icon name="check" className="size-3" />
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </article>

          <article className="overflow-hidden rounded-2xl border border-navy-border/20 bg-cream/65 shadow-[0_8px_24px_rgba(23,37,84,0.05)]">
            <div className="relative h-52 overflow-hidden bg-navy-deep sm:h-60">
              <img
                src="/gold-jewelry-scale.jpg"
                width={1280}
                height={720}
                alt="Finished gold jewelry and bullion representing retail pricing"
                className="size-full object-cover object-center"
              />
              <span className="absolute top-4 left-4 rounded-full bg-gold px-3 py-1 text-xs font-bold text-navy-deep">
                Retail / Dealer Price
              </span>
            </div>
            <div className="p-6">
              <h3 className="text-xl font-bold text-navy">Retail &amp; Jewelry Price</h3>
              <p className="mt-1.5 text-sm text-muted">
                What you actually pay when buying finished jewelry or coins.
              </p>
              <ul className="mt-4 grid gap-2.5 text-sm text-navy">
                {retailPoints.map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-navy text-gold-light">
                      <Icon name="check" className="size-3" />
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        </div>
      </div>
    </section>
  )
}

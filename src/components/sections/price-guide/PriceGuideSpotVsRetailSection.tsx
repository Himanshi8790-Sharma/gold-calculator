import { containerClass } from '@/lib/styles'
import Icon from '@/components/common/Icon'
import SectionIntro from '@/components/common/SectionIntro'

const spotPoints = [
  'Wholesale benchmark price for raw fine gold',
  'Quoted per troy ounce (31.1035 g), then converted to the gold price per gram',
  'Excludes fabrication, design labor and retail markups',
  'Used as the starting baseline for dealer quotes and gold value by purity',
] as const

const retailPoints = [
  'Price paid at a jeweler or bullion dealer counter',
  'Includes making or fabrication charges and store overhead',
  'Often adds dealer premiums, usually higher per gram on fractional coins',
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
          title="Gold Price Guide: Spot Price vs. Retail Price"
        >
          The spot price reflects the value of raw gold, while the retail price also
          covers the finished item, craftsmanship, dealer margins and applicable tax.
        </SectionIntro>

        <div className="grid gap-6 md:grid-cols-2">
          <article className="overflow-hidden rounded-2xl border border-gold-border bg-cream/65 shadow-[0_8px_24px_rgba(23,37,84,0.05)]">
            <div className="relative h-52 overflow-hidden bg-navy-deep sm:h-60">
              <img
                src="/gold-bullion.webp"
                width={1200}
                height={800}
                alt="Investment gold bullion bars representing wholesale spot price"
                loading="lazy"
                decoding="async"
                className="size-full object-cover object-center"
              />
              <span className="absolute top-4 left-4 rounded-full bg-navy/90 px-3 py-1 text-xs font-bold text-gold-light backdrop-blur-sm">
                Spot / Bullion Baseline
              </span>
            </div>
            <div className="p-6">
              <h3 className="text-xl font-bold text-navy">Gold Spot Price</h3>
              <p className="mt-1.5 text-sm text-muted">
                The live global market price of pure, unfabricated gold, and the starting
                point for the gold price today per gram.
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
                width={1344}
                height={756}
                alt="Finished gold jewelry and bullion representing retail pricing"
                loading="lazy"
                decoding="async"
                className="size-full object-cover object-center"
              />
              <span className="absolute top-4 left-4 rounded-full bg-gold px-3 py-1 text-xs font-bold text-navy-deep">
                Retail / Dealer Price
              </span>
            </div>
            <div className="p-6">
              <h3 className="text-xl font-bold text-navy">Retail &amp; Jewelry Price</h3>
              <p className="mt-1.5 text-sm text-muted">
                What you actually pay for finished jewelry or coins, which is usually
                more than the gold value by purity alone.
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

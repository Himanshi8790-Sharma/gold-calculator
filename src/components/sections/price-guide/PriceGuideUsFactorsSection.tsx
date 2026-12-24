import { containerClass, h2Class, kickerClass } from '@/lib/styles'
import Icon from '@/components/common/Icon'

const usFactors = [
  {
    icon: 'shield',
    title: 'Federal Reserve Policy',
    description:
      'Interest-rate expectations and Treasury yields affect the opportunity cost of holding gold, which pays no income. Higher real yields often put pressure on the gold price.',
  },
  {
    icon: 'coins',
    title: 'US Dollar Strength',
    description:
      'Gold is priced globally in US dollars. A stronger dollar often weighs on the gold price per gram in USD, while a weaker dollar can support it.',
  },
  {
    icon: 'trend',
    title: 'Inflation and Economy',
    description:
      'Inflation expectations, economic uncertainty and recession concerns can raise demand for gold as a store of value.',
  },
  {
    icon: 'layers',
    title: 'Global Demand',
    description:
      'Central bank buying, ETF flows, jewelry demand and mining supply all shape the spot price. That price then sets the gold price by karat, from 12K to 24K.',
  },
] as const

export default function PriceGuideUsFactorsSection() {
  return (
    <section
      id="us-gold-price-factors"
      aria-labelledby="us-factors-title"
      className="scroll-mt-24 bg-navy-deep py-14 text-white sm:py-18"
    >
      <div className={containerClass}>
        <div className="mx-auto mb-9 max-w-2xl text-center">
          <p className={`${kickerClass} !text-gold-light`}>Market drivers</p>
          <h2 id="us-factors-title" className={`mt-2 ${h2Class} !text-white`}>
            What Factors Affect Gold Prices in the United States?
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#d4deee]">
            Gold spot prices move continuously during global trading hours with economic
            trends and physical demand, so the gold price today per gram can change
            within a day.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:gap-5">
          {usFactors.map(({ icon, title, description }) => (
            <article
              key={title}
              className="rounded-2xl border border-navy-border bg-navy-panel/90 p-6 transition-colors hover:border-gold/55"
            >
              <span className="grid size-11 place-items-center rounded-xl border border-gold/30 bg-gold/12 text-gold-light">
                <Icon name={icon} className="size-5" />
              </span>
              <h3 className="mt-4 text-lg font-bold text-white">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#d4deee]">{description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

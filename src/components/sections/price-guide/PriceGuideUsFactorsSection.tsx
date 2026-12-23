import { containerClass, h2Class, kickerClass } from '@/lib/styles'
import Icon from '@/components/common/Icon'

const usFactors = [
  {
    icon: 'shield',
    title: 'Federal Reserve Policy',
    description:
      'Interest-rate expectations and Treasury yields influence the opportunity cost of holding non-yielding gold.',
  },
  {
    icon: 'coins',
    title: 'US Dollar Strength',
    description:
      'Because global gold is priced in USD, shifts in the dollar index directly affect dollar-denominated gold prices.',
  },
  {
    icon: 'trend',
    title: 'Inflation and Economy',
    description:
      'Economic uncertainty, inflation expectations, and recession concerns can increase demand for gold as a store of value.',
  },
  {
    icon: 'layers',
    title: 'Global Demand',
    description:
      'Central bank reserves, ETF inflows, jewelry demand, and mining supply all shape global spot pricing.',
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
            Gold spot prices move continuously during global trading hours in response to
            macroeconomic trends and physical demand.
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

import { containerClass } from '@/lib/styles'
import Icon from '@/components/common/Icon'
import SectionIntro from '@/components/common/SectionIntro'

const factors = [
  {
    icon: 'scale',
    title: 'Gold Weight',
    description:
      'More pure gold generally means a higher estimate. Take off or subtract stones and non-gold parts, so you only count the weight of the gold alloy.',
  },
  {
    icon: 'diamond',
    title: 'Gold Purity',
    description:
      'Karat changes value gram for gram. An 18K piece is 75% gold, while a 14K piece is about 58%, so the 18K item has a higher melt value at equal weight.',
  },
  {
    icon: 'trend',
    title: 'Market Price',
    description:
      'The global spot price keeps moving during trading hours. Interest rates, currency shifts and market conditions can all change your result from one check to the next.',
  },
  {
    icon: 'percent',
    title: 'Additional Charges',
    description:
      'When buying, making charges, dealer premiums and taxes can raise the price. When selling, refining fees and dealer deductions can lower your payout.',
  },
] as const

export default function HowItWorksFactorsSection() {
  return (
    <section
      id="factors-affecting-value"
      aria-labelledby="hiw-factors-title"
      className="scroll-mt-24 border-y border-line bg-white py-14 sm:py-18"
    >
      <div className={containerClass}>
        <SectionIntro
          id="hiw-factors-title"
          label="Value drivers"
          title="Factors That Affect Gold Value"
        >
          Four things shape what your gold is worth on paper and what you may actually
          pay or receive when you trade it.
        </SectionIntro>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {factors.map(({ icon, title, description }) => (
            <article
              key={title}
              className="rounded-2xl border border-gold-border bg-cream/65 p-5 transition-colors hover:border-gold hover:bg-white sm:p-6"
            >
              <span className="grid size-11 place-items-center rounded-xl bg-navy text-gold-light">
                <Icon name={icon} className="size-5" />
              </span>
              <h3 className="mt-4 text-base font-bold text-navy">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

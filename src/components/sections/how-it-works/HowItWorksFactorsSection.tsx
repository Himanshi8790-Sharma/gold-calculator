import { containerClass } from '@/lib/styles'
import Icon from '@/components/common/Icon'
import SectionIntro from '@/components/common/SectionIntro'

const factors = [
  {
    icon: 'scale',
    title: 'Gold Weight',
    description:
      'More gold content generally increases estimated value. Always exclude stones, clasps, and non-gold parts when weighing.',
  },
  {
    icon: 'diamond',
    title: 'Gold Purity',
    description:
      'Higher karat gold contains a greater proportion of pure gold per gram, raising its calculated metal value.',
  },
  {
    icon: 'trend',
    title: 'Market Price',
    description:
      'Global gold spot prices fluctuate continuously with market conditions, interest rates, and currency shifts.',
  },
  {
    icon: 'percent',
    title: 'Additional Charges',
    description:
      'Making charges, taxes, refining fees, and dealer premiums or deductions can significantly affect transaction prices.',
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
          Four core inputs determine both raw metal value and final real-world buying or
          selling prices.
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

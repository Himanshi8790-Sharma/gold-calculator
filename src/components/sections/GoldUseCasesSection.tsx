import { goldUseCases } from '@/lib/gold'
import { containerClass } from '@/lib/styles'
import Icon from '@/components/common/Icon'
import SectionIntro from '@/components/common/SectionIntro'

export default function GoldUseCasesSection() {
  return (
    <section
      id="use-cases"
      aria-labelledby="use-cases-title"
      className={`${containerClass} scroll-mt-24 py-14 sm:py-18`}
    >
      <SectionIntro
        id="use-cases-title"
        label="Gold calculator use cases"
        title="What You Can Calculate"
      >
        Use one simple gold calculator to check the approximate gold content value of
        everyday jewelry, coins and bullion.
      </SectionIntro>

      <div className="grid gap-5 md:grid-cols-3">
        {goldUseCases.map(({ icon, title, description, tag }) => (
          <article
            key={title}
            className="flex flex-col rounded-2xl border border-line bg-white p-6 shadow-[0_6px_20px_rgba(23,37,84,0.05)] transition-all hover:-translate-y-0.5 hover:border-gold hover:shadow-[0_14px_30px_rgba(23,37,84,0.09)] sm:p-7"
          >
            <span className="grid size-12 place-items-center rounded-xl border border-gold/30 bg-gold-soft text-gold-dark">
              <Icon name={icon} className="size-6" />
            </span>
            <h3 className="mt-5 text-xl font-bold tracking-tight text-navy">{title}</h3>
            <p className="mt-2.5 flex-1 text-sm leading-relaxed text-muted">
              {description}
            </p>
            <div className="mt-5 border-t border-line pt-4">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-[0.06em] text-gold-dark uppercase">
                <Icon name="check" className="size-3.5" />
                {tag}
              </span>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

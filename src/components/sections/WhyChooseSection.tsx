import { whyChooseFeatures } from '@/lib/gold'
import { containerClass, h2Class, kickerClass } from '@/lib/styles'
import Icon from '@/components/common/Icon'

export default function WhyChooseSection() {
  return (
    <section
      id="about"
      aria-labelledby="why-choose-title"
      className={`${containerClass} scroll-mt-24 py-14 sm:py-18`}
    >
      <div className="grid items-center gap-8 lg:grid-cols-[0.95fr_1.25fr] lg:gap-12">
        <div className="min-w-0">
          <p className={kickerClass}>Why use our gold calculator</p>
          <h2 id="why-choose-title" className={`mt-2 ${h2Class}`}>
            Why Choose Our Gold Calculator?
          </h2>
          <p className="mt-3 text-base leading-relaxed text-muted">
            Get quick, transparent estimates before you buy, sell or compare jeweler quotes.
            Our gold price calculator shows what your gold&apos;s metal content is worth, so
            you can review insurance values with more confidence.
          </p>

          <figure className="mt-6 overflow-hidden rounded-2xl border border-gold-border bg-navy-deep shadow-[0_14px_34px_rgba(23,37,84,0.14)]">
            <img
              src="/gold-jewelry-scale.jpg"
              width={1344}
              height={756}
              alt="Gold necklace, earrings, bangles, rings, coins, and bullion bars next to a digital precision scale"
              loading="lazy"
              decoding="async"
              className="aspect-video w-full object-cover object-center"
            />
          </figure>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {whyChooseFeatures.map(({ icon, title, description }) => (
            <article
              key={title}
              className="group rounded-2xl border border-line bg-white p-5 shadow-[0_4px_14px_rgba(23,37,84,0.04)] transition-all hover:border-gold hover:shadow-[0_10px_24px_rgba(23,37,84,0.08)]"
            >
              <span className="grid size-11 place-items-center rounded-xl bg-gold-soft text-gold-dark transition-colors group-hover:bg-gold group-hover:text-navy-deep">
                <Icon name={icon} className="size-5" />
              </span>
              <h3 className="mt-4 text-base font-bold tracking-tight text-navy">
                {title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

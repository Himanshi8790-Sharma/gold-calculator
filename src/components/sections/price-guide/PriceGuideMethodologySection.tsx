import { containerClass, h2Class, kickerClass } from "@/lib/styles";
import Icon from "@/components/common/Icon";

const steps = [
  {
    num: "01",
    icon: "trend",
    title: "Global XAU/USD Spot Feed",
    description:
      "Live gold spot quotes in US dollars per troy ounce are requested from Gold API and checked every minute, forming the base for the gold price today.",
  },
  {
    num: "02",
    icon: "coins",
    title: "Currency Conversion",
    description:
      "For non-USD currencies, daily reference exchange rates from Frankfurter convert the USD spot quote into your selected currency.",
  },
  {
    num: "03",
    icon: "scale",
    title: "Weight Unit Normalization",
    description:
      "The troy ounce quote is divided by 31.1034768 to find the 24K gold price per gram.",
  },
  {
    num: "04",
    icon: "diamond",
    title: "Purity Scaling",
    description:
      "Each rate multiplies the 24K gram price by (Karat ÷ 24). This gives the gold price by karat, including the 12K, 14K, 16K, 18K, and 22K gold price per gram.",
  },
] as const;

export default function PriceGuideMethodologySection() {
  return (
    <section
      id="price-methodology"
      aria-labelledby="pg-methodology-title"
      className={`${containerClass} scroll-mt-24 py-14 sm:py-18`}
    >
      <div className="grid items-center gap-8 lg:grid-cols-[0.95fr_1.15fr] lg:gap-12">
        <div className="min-w-0">
          <p className={kickerClass}>How prices are built</p>
          <h2 id="pg-methodology-title" className={`mt-2 ${h2Class}`}>
            Gold Price Guide: Calculation Method
          </h2>
          <p className="mt-3 text-base leading-relaxed text-muted">
            Every rate on GoldCalculator.us.com starts from the global gold spot
            price and follows a transparent, repeatable formula to show the gold
            price per gram.
          </p>

          <figure className="mt-6 overflow-hidden rounded-2xl border border-gold-border bg-navy-deep shadow-[0_14px_34px_rgba(23,37,84,0.14)]">
            <img
              src="/gold-jewelry-scale.jpg"
              width={1344}
              height={756}
              alt="Gold bullion bars and jewelry weighed on a precision digital scale"
              loading="lazy"
              decoding="async"
              className="aspect-video w-full object-cover object-center"
            />
          </figure>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {steps.map(({ num, icon, title, description }) => (
            <article
              key={num}
              className="rounded-2xl border border-line bg-white p-5 shadow-[0_4px_14px_rgba(23,37,84,0.04)] transition-colors hover:border-gold"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="grid size-10 place-items-center rounded-xl bg-gold-soft text-gold-dark">
                  <Icon name={icon} className="size-5" />
                </span>
                <span className="text-xl font-extrabold text-gold/75 tabular-nums">
                  {num}
                </span>
              </div>
              <h3 className="mt-4 text-base font-bold text-navy">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">
                {description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

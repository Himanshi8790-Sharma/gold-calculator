import Link from "next/link";
import { containerClass } from "@/lib/styles";
import Icon from "@/components/common/Icon";

const helpTopics = [
  {
    num: "01",
    label: "Gold Purity",
    href: "/gold-price-guide#us-purity-guide",
  },
  {
    num: "02",
    label: "Calculation Math",
    href: "/how-it-works#calculation-formula",
  },
  { num: "03", label: "Live Spot Rates", href: "#faq" },
] as const;

export default function FaqHeroSection() {
  return (
    <section className="relative isolate overflow-hidden bg-navy-deep text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 -left-24 -z-10 size-96 rounded-full bg-gold/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -bottom-24 -z-10 size-96 rounded-full bg-gold/14 blur-3xl"
      />

      <div
        className={`${containerClass} grid items-center gap-10 py-14 sm:py-18 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14`}
      >
        {/* Left Content */}
        <div className="min-w-0">
          <nav aria-label="Breadcrumb" className="mb-5 text-sm text-[#b9c6df]">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link
                  href="/"
                  className="hover:text-gold-light hover:underline"
                >
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li className="font-medium text-white">FAQ</li>
            </ol>
          </nav>

          <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/12 px-3.5 py-1.5 text-[11px] font-bold tracking-[0.12em] text-gold-light uppercase">
            <Icon name="info" className="size-3.5" />
            Gold Calculator Help Center
          </span>

          <h1 className="mt-5 text-[clamp(2.15rem,4.4vw,3.55rem)] leading-[1.06] font-extrabold tracking-[-0.04em] text-white">
            Gold Calculator FAQ: Your{" "}
            <span className="font-bold italic text-gold-light">
              Gold Value Questions Answered
            </span>
          </h1>

          <p className="mt-4 max-w-xl text-base leading-relaxed text-[#d4deee]">
            Get straight answers about using GoldCalculator, including how
            weight and karat affect your result, where spot prices come from,
            how Buy and Sell modes differ and how your inputs are handled.
          </p>

          <div className="mt-7">
            <p className="mb-2.5 text-[11px] font-bold tracking-[0.12em] text-[#9eb0d0] uppercase">
              Explore help topics
            </p>
            <div className="flex flex-wrap gap-2.5">
              {helpTopics.map(({ num, label, href }) => (
                <Link
                  key={num}
                  href={href}
                  className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-navy-border bg-navy-panel/90 px-3.5 py-2 text-xs font-bold text-white transition-all hover:border-gold/70 hover:bg-navy-surface"
                >
                  <span className="rounded-md bg-gold/18 px-1.5 py-0.5 text-[11px] font-extrabold text-gold-light tabular-nums">
                    {num}
                  </span>
                  {label}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Right Floating White Card */}
        <div className="relative mx-auto w-full max-w-md lg:mx-0 lg:ml-auto">
          <span
            aria-hidden="true"
            className="absolute -top-3.5 -right-3.5 z-10 grid size-10 place-items-center rounded-full border border-gold-border bg-white text-gold-dark shadow-lg"
          >
            <Icon name="info" className="size-5" />
          </span>

          <div className="rounded-3xl border border-gold-border/80 bg-white p-6 text-navy shadow-[0_24px_60px_rgba(0,0,0,0.32)] sm:p-7">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-gold-soft text-gold-dark">
                  <Icon name="book" className="size-5" />
                </span>
                <div>
                  <h2 className="text-lg font-extrabold tracking-tight text-navy">
                    How Can We Help?
                  </h2>
                  <p className="text-xs text-muted">
                    Browse guides and answers
                  </p>
                </div>
              </div>
              <Icon name="sparkles" className="size-5 shrink-0 text-gold" />
            </div>

            <div className="mt-5 grid gap-3">
              <Link
                href="/how-it-works/"
                className="group flex items-center justify-between gap-3 rounded-2xl border border-line bg-[#fcfcfe] px-4 py-3.5 transition-all hover:border-gold hover:bg-gold-tint/50"
              >
                <span className="flex items-center gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-cream text-navy group-hover:bg-gold-soft group-hover:text-gold-dark">
                    <Icon name="calculator" className="size-4" />
                  </span>
                  <span>
                    <span className="block text-sm font-bold text-navy">
                      Gold Math Explained
                    </span>
                    <span className="block text-xs text-muted">
                      See the melt value, Buy and Sell formulas
                    </span>
                  </span>
                </span>
                <Icon
                  name="arrow"
                  className="size-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-gold-dark"
                />
              </Link>

              <Link
                href="/gold-price-guide/"
                className="group flex items-center justify-between gap-3 rounded-2xl border border-line bg-[#fcfcfe] px-4 py-3.5 transition-all hover:border-gold hover:bg-gold-tint/50"
              >
                <span className="flex items-center gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-cream text-navy group-hover:bg-gold-soft group-hover:text-gold-dark">
                    <Icon name="trend" className="size-4" />
                  </span>
                  <span>
                    <span className="block text-sm font-bold text-navy">
                      Live Rates &amp; Purity Guide
                    </span>
                    <span className="block text-xs text-muted">
                      Compare current rates from 12K to 24K
                    </span>
                  </span>
                </span>
                <Icon
                  name="arrow"
                  className="size-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-gold-dark"
                />
              </Link>
            </div>

            <div className="mt-4 flex items-center gap-2.5 rounded-2xl border border-gold-border bg-gold-tint px-4 py-3 text-xs font-semibold text-navy">
              <Icon
                name="sparkles"
                className="size-4 shrink-0 text-gold-dark"
              />
              <span>
                Plain answers, free to read, with no account needed.
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

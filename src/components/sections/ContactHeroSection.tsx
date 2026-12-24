import Link from "next/link";
import { containerClass } from "@/lib/styles";
import Icon from "@/components/common/Icon";

const supportTopics = [
  { num: "01", label: "Calculations", href: "#contact-form" },
  { num: "02", label: "Bug Reports", href: "#contact-form" },
  { num: "03", label: "Feature Ideas", href: "#contact-form" },
] as const;

export default function ContactHeroSection() {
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
              <li className="font-medium text-white">Contact</li>
            </ol>
          </nav>

          <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/12 px-3.5 py-1.5 text-[11px] font-bold tracking-[0.12em] text-gold-light uppercase">
            <Icon name="userCheck" className="size-3.5" />
            Support &amp; Feedback
          </span>

          <h1 className="mt-5 text-[clamp(2.15rem,4.4vw,3.55rem)] leading-[1.06] font-extrabold tracking-[-0.04em] text-white">
            Contact Us About Your Gold {" "}
            <span className="font-bold italic text-gold-light">
             Calculator Questions
            </span>
          </h1>

          <p className="mt-4 max-w-xl text-base leading-relaxed text-[#d4deee]">
           Not sure how a result was worked out, found something that isn't working or have an idea for a new feature? Send the GoldCalculator.us.com team a message.

          </p>

          <div className="mt-7">
            <p className="mb-2.5 text-[11px] font-bold tracking-[0.12em] text-[#9eb0d0] uppercase">
              Quick support topics
            </p>
            <div className="flex flex-wrap gap-2.5">
              {supportTopics.map(({ num, label, href }) => (
                <a
                  key={num}
                  href={href}
                  className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-navy-border bg-navy-panel/90 px-3.5 py-2 text-xs font-bold text-white transition-all hover:border-gold/70 hover:bg-navy-surface"
                >
                  <span className="rounded-md bg-gold/18 px-1.5 py-0.5 text-[11px] font-extrabold text-gold-light tabular-nums">
                    {num}
                  </span>
                  {label}
                </a>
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
            <Icon name="sparkles" className="size-5" />
          </span>

          <div className="rounded-3xl border border-gold-border/80 bg-white p-6 text-navy shadow-[0_24px_60px_rgba(0,0,0,0.32)] sm:p-7">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-gold-soft text-gold-dark">
                  <Icon name="info" className="size-5" />
                </span>
                <div>
                  <h2 className="text-lg font-extrabold tracking-tight text-navy">
                    Direct Support
                  </h2>
                  <p className="text-xs text-muted"> The quickest ways to reach us</p>
                </div>
              </div>
              <Icon name="shield" className="size-5 shrink-0 text-gold" />
            </div>

            {/* <div className="mt-5 grid gap-3">
              <a
                href="mailto:contact@GoldCalculator.us.com"
                className="group flex items-center justify-between gap-3 rounded-2xl border border-line bg-[#fcfcfe] px-4 py-3.5 transition-all hover:border-gold hover:bg-gold-tint/50"
              >
                <span className="flex min-w-0 items-center gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-cream text-navy group-hover:bg-gold-soft group-hover:text-gold-dark">
                    <Icon name="info" className="size-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-bold text-navy">
                      Email Support Directly
                    </span>
                    <span className="block truncate text-xs text-muted">
                      contact@GoldCalculator.us.com
                    </span>
                  </span>
                </span>
                <Icon
                  name="arrow"
                  className="size-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-gold-dark"
                />
              </a>

              <Link
                href="/faq/"
                className="group flex items-center justify-between gap-3 rounded-2xl border border-line bg-[#fcfcfe] px-4 py-3.5 transition-all hover:border-gold hover:bg-gold-tint/50"
              >
                <span className="flex items-center gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-cream text-navy group-hover:bg-gold-soft group-hover:text-gold-dark">
                    <Icon name="book" className="size-4" />
                  </span>
                  <span>
                    <span className="block text-sm font-bold text-navy">
                      Browse Common Answers
                    </span>
                    <span className="block text-xs text-muted">
                      Visit our FAQ help center
                    </span>
                  </span>
                </span>
                <Icon
                  name="arrow"
                  className="size-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-gold-dark"
                />
              </Link>
            </div> */}

            <div className="mt-4 flex items-center gap-2.5 rounded-2xl border border-gold-border bg-gold-tint px-4 py-3 text-xs font-semibold text-navy">
              <Icon name="check" className="size-4 shrink-0 text-gold-dark" />
              <span>
                 Your feedback helps us keep our gold tools accurate and easy to use.
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

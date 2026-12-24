import { whyUseItems } from "@/lib/gold";
import { containerClass } from "@/lib/styles";
import Icon from "@/components/common/Icon";
import SectionIntro from "@/components/common/SectionIntro";

export default function AboutSection() {
  return (
    <section
      id="about"
      className={`${containerClass} scroll-mt-5 py-14 sm:py-17`}
    >
      <SectionIntro label="Free to use" title="Why Use Our Gold Calculator?">
        GoldCalculator.us.com makes it easy to check what the gold in an item is
        worth before you buy, sell, or insure it.
      </SectionIntro>
      <div className="grid gap-4 sm:grid-cols-3">
        {whyUseItems.map(({ icon, title, description }) => (
          <article
            key={title}
            className="rounded-xl border border-line bg-white p-5"
          >
            <Icon name={icon} className="size-6 text-[#805c17]" />
            <h3 className="mt-3 font-bold text-navy">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {description}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}

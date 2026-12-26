import Link from "next/link";
import {
  formatBlogDate,
  getBlogCategoryPath,
  getBlogPostPath,
  type BlogPost,
} from "@/lib/blog";
import { absoluteUrl } from "@/lib/seo";
import { containerClass } from "@/lib/styles";
import Icon from "@/components/common/Icon";
import PageCtaSection from "@/components/common/PageCtaSection";
import CopyArticleLink from "@/components/sections/blog/CopyArticleLink";
import { Calendar, RefreshCw, User } from "lucide-react";

interface BlogDetailPageViewProps {
  post: BlogPost;
  relatedPosts: readonly BlogPost[];
  prevPost?: BlogPost | null;
  nextPost?: BlogPost | null;
}

export default function BlogDetailPageView({
  post,
  relatedPosts,
}: BlogDetailPageViewProps) {
  const canonicalUrl = absoluteUrl(getBlogPostPath(post));

  return (
    <>
      {/* Split Article Hero (Content Left + Framed Image Card Right) */}
      <section className="relative isolate overflow-hidden border-b border-gold-border bg-gradient-to-b from-[#fcf6e6] via-[#faf8f2] to-white py-12 sm:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 -z-10 size-96 rounded-full bg-gold/10 blur-3xl"
        />
        <div className={containerClass}>
          <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link href="/" className="hover:text-gold-dark hover:underline">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">›</li>
              <li>
                <Link
                  href="/blog/"
                  className="hover:text-gold-dark hover:underline"
                >
                  Blog
                </Link>
              </li>
              <li aria-hidden="true">›</li>
              <li className="max-w-[260px] truncate font-semibold text-navy sm:max-w-md">
                {post.title}
              </li>
            </ol>
          </nav>

          <div className="grid items-center gap-8 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12">
            {/* Left Content */}
            <div className="min-w-0">
              <Link
                href={getBlogCategoryPath(post.category)}
                className="inline-flex rounded-full border border-gold-border bg-white px-3.5 py-1 text-xs font-bold text-gold-dark shadow-xs transition-colors hover:border-gold"
              >
                {post.category}
              </Link>

              <h1 className="mt-4 text-[clamp(1.95rem,4vw,3.05rem)] leading-[1.08] font-extrabold tracking-[-0.035em] text-navy">
                {post.title}
              </h1>

              <p className="mt-4 max-w-xl text-base leading-relaxed text-muted sm:text-[17px]">
                {post.excerpt}
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 text-xs text-muted">
                <span className="inline-flex items-center gap-2.5">
                  <span className="grid size-9 shrink-0 place-items-center text-gold-dark">
                    <User className="size-4" aria-hidden="true" />
                  </span>
                  <span>
                    <strong className="block text-sm font-bold text-navy leading-tight">
                      {post.author}
                    </strong>
                    <span className="text-[11px] text-muted">
                      {post.authorRole}
                    </span>
                  </span>
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Icon name="clock" className="size-3.5 text-gold-dark" />
                  {post.readTime}
                </span>
                {/* <span className="inline-flex items-center gap-1.5 font-medium">
                  Published:{' '}
                  <time dateTime={post.publishedAt}>
                    {formatBlogDate(post.publishedAt)}
                  </time>
                </span> */}

                <span className="inline-flex items-center gap-1.5 font-medium ">
                  <Calendar
                    className="size-3.5 text-brand  text-gold-dark"
                    aria-hidden="true"
                  />
                  Published: {post.publishedAt}
                </span>
                {/* <span className="inline-flex items-center gap-1.5 font-medium">
                  Updated: {formatBlogDate(post.updatedAt)}
                </span> */}

                <span className="inline-flex items-center gap-1.5 font-medium">
                  <RefreshCw
                    className="size-3.5 text-brand text-gold-dark"
                    aria-hidden="true"
                  />
                  Updated: {formatBlogDate(post.updatedAt)}
                </span>
              </div>

              <div className="mt-5">
                <CopyArticleLink
                  url={canonicalUrl}
                  label="Share Article"
                  variant="light"
                />
              </div>
            </div>

            {/* Right Framed Featured Image Card */}
            <figure className="overflow-hidden rounded-3xl border border-gold-border bg-white p-2.5 shadow-[0_18px_46px_rgba(23,37,84,0.12)] sm:p-3">
              <div className="aspect-video w-full overflow-hidden rounded-2xl bg-white">
                <img
                  src={post.image}
                  width={1200}
                  height={675}
                  alt={post.imageAlt}
                  fetchPriority="high"
                  decoding="async"
                  className="block size-full object-contain object-center"
                />
              </div>
              <figcaption className="px-3 pt-3 pb-1 text-center text-xs leading-relaxed text-muted">
                {post.imageAlt}
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* Main 2-Column Editorial Layout (Light Cream Backdrop + Two White Boxes) */}
      <article className="border-b border-line bg-cream py-12 sm:py-16">
        <div
          className={`${containerClass} grid items-start gap-6 lg:grid-cols-[270px_1fr] lg:gap-8`}
        >
          {/* Sticky White Table of Contents Box */}
          <aside className="grid gap-4 lg:sticky lg:top-24">
            <nav
              aria-label="Table of contents"
              className="rounded-2xl border border-gold-border bg-white p-5 shadow-[0_6px_20px_rgba(23,37,84,0.04)]"
            >
              <p className="flex items-center gap-2 border-b border-line pb-3 text-xs font-bold tracking-[0.1em] text-navy uppercase">
                <Icon name="book" className="size-3.5 text-gold-dark" />
                Table of Contents
              </p>
              <ol className="mt-3 grid gap-1 text-sm">
                {post.sections.map((section, idx) => (
                  <li key={section.id}>
                    <a
                      href={`#${section.id}`}
                      className="flex items-start gap-2.5 rounded-xl px-2.5 py-2 text-[13px] font-medium text-[#3f495c] transition-colors hover:bg-gold-tint hover:text-navy"
                    >
                      <span className="mt-0.5 text-[11px] font-extrabold text-gold-dark tabular-nums">
                        0{idx + 1}
                      </span>
                      <span className="leading-snug">{section.heading}</span>
                    </a>
                  </li>
                ))}
                {post.faqs.length > 0 && (
                  <li>
                    <a
                      href="#article-faq"
                      className="flex items-start gap-2.5 rounded-xl px-2.5 py-2 text-[13px] font-medium text-[#3f495c] transition-colors hover:bg-gold-tint hover:text-navy"
                    >
                      <span className="mt-0.5 text-[11px] font-extrabold text-gold-dark tabular-nums">
                        0{post.sections.length + 1}
                      </span>
                      <span className="leading-snug">
                        Frequently Asked Questions
                      </span>
                    </a>
                  </li>
                )}
              </ol>
            </nav>
            {/* 
            <div className="rounded-2xl border border-navy-border bg-navy-deep p-5 text-white shadow-[0_12px_28px_rgba(11,21,49,0.16)]">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.08em] text-gold-light uppercase">
                <Icon name="calculator" className="size-3.5" /> Live Tool
              </span>
              <h2 className="mt-2 text-base font-bold leading-snug">
                Estimate Your Gold Value
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[#ced8ec]">
                Test live spot rates in Buy Gold and Sell Gold modes across 12K–24K.
              </p>
              <Link
                href="/"
                className="mt-4 inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-gold px-3 text-xs font-bold text-navy-deep hover:bg-gold-hover"
              >
                Open Calculator <Icon name="arrow" className="size-3.5" />
              </Link>
            </div> */}
          </aside>

          {/* Right White Inner Content Box */}
          <div className="min-w-0 rounded-2xl border border-gold-border bg-white p-6 shadow-[0_8px_28px_rgba(23,37,84,0.05)] sm:p-9 lg:p-11">
            {/* Key Takeaways Box */}
            {post.keyTakeaways.length > 0 && (
              <div className="mb-8 rounded-2xl border border-gold/35 bg-gold-tint/80 p-5 sm:p-6">
                <p className="flex items-center gap-2 text-xs font-bold tracking-[0.1em] text-gold-dark uppercase">
                  <Icon name="sparkles" className="size-4" />
                  Key Takeaways
                </p>
                <ul className="mt-3 grid gap-2 text-sm text-navy">
                  {post.keyTakeaways.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-gold text-navy-deep">
                        <Icon name="check" className="size-3" />
                      </span>
                      <span className="leading-relaxed">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Dynamic CKEditor 5 HTML Content or Structured Sections */}
            {post.contentHtml ? (
              <div
                className="blog-article-html pb-8"
                dangerouslySetInnerHTML={{ __html: post.contentHtml }}
              />
            ) : (
              <div className="divide-y divide-line">
                {post.sections.map((section, idx) => (
                  <section
                    key={section.id}
                    id={section.id}
                    className={`scroll-mt-28 ${idx === 0 ? "pb-8" : "py-8"}`}
                  >
                    <h2 className="text-2xl font-bold tracking-tight text-navy">
                      {section.heading}
                    </h2>
                    <div className="mt-3 space-y-3.5 text-[15px] leading-relaxed text-[#3f495c] sm:text-base">
                      {section.paragraphs.map((paragraph) => (
                        <p key={paragraph}>{paragraph}</p>
                      ))}
                    </div>

                    {section.bullets && section.bullets.length > 0 && (
                      <ul className="mt-4 grid gap-2.5">
                        {section.bullets.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-2.5 rounded-xl border border-gold-border/80 bg-cream/65 px-4 py-3 text-sm leading-relaxed text-navy"
                          >
                            <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-gold-soft text-gold-dark">
                              <Icon name="check" className="size-3" />
                            </span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {section.tip && (
                      <div className="mt-5 flex items-start gap-3 rounded-2xl border border-gold/35 bg-gold-tint p-4 text-sm text-navy">
                        <Icon
                          name="info"
                          className="mt-0.5 size-5 shrink-0 text-gold-dark"
                        />
                        <p className="leading-relaxed">
                          <strong>Pro tip:</strong> {section.tip}
                        </p>
                      </div>
                    )}
                  </section>
                ))}
              </div>
            )}

            {/* Article FAQ Section */}
            {post.faqs.length > 0 && (
              <section id="article-faq" className="scroll-mt-28 border-t border-line py-8">
                <h2 className="text-2xl font-bold tracking-tight text-navy">
                  Frequently Asked Questions
                </h2>
                <div className="mt-4 grid gap-2.5">
                  {post.faqs.map(({ question, answer }) => (
                    <details
                      key={question}
                      className="group rounded-xl border border-line bg-cream/45 open:bg-white"
                    >
                      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 rounded-xl px-4 py-3 text-sm font-bold text-navy sm:px-5">
                        {question}
                        <Icon
                          name="plus"
                          className="size-[18px] shrink-0 text-gold-dark transition-transform group-open:rotate-45"
                        />
                      </summary>
                      <p className="px-4 pb-4 text-sm leading-relaxed text-muted sm:px-5">
                        {answer}
                      </p>
                    </details>
                  ))}
                </div>
              </section>
            )}

            {/* Bottom Section Matching Reference Image 2 */}
            <div className="border-t border-line pt-6">
              {/* TOPICS Pills */}
              {post.tags.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-bold tracking-[0.06em] text-navy uppercase">
                    <Icon name="tag" className="size-3.5 text-gold-dark" />
                    Topics:
                  </span>
                  {post.tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center rounded-full border border-gold-border bg-white px-3 py-1 text-xs font-medium text-[#3f495c]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              {/* About the Author Card */}
              <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-gold-border bg-cream/45 p-5 sm:flex-row sm:items-center sm:p-6">
                <span className="grid size-14 shrink-0 place-items-center rounded-full border border-gold-border bg-gold-soft text-gold-dark">
                  <Icon name="userCheck" className="size-6" />
                </span>
                <div>
                  <p className="text-[11px] font-bold tracking-[0.1em] text-gold-dark uppercase">
                    About the Author
                  </p>
                  <h3 className="mt-0.5 text-base font-extrabold text-navy sm:text-lg">
                    {post.author}
                  </h3>
                  <p className="text-xs font-semibold text-muted">
                    {post.authorRole}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">
                    {post.authorBio}
                  </p>
                </div>
              </div>

              {/* Footer Action Row: Back to All Articles + Copy Article Link */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
                <Link
                  href="/blog/"
                  className="inline-flex min-h-10 items-center gap-1.5 text-sm font-bold text-navy transition-colors hover:text-gold-dark"
                >
                  ← Back to All Articles
                </Link>
                <CopyArticleLink
                  url={canonicalUrl}
                  label="Copy Article Link"
                  variant="light"
                />
              </div>
            </div>
          </div>
        </div>
      </article>

      {/* Related Articles */}
      {relatedPosts.length > 0 && (
        <section className="bg-white py-12 sm:py-16">
          <div className={containerClass}>
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-bold tracking-[0.12em] text-gold-dark uppercase">
                  Keep reading
                </p>
                <h2 className="mt-1 text-2xl font-bold tracking-tight text-navy sm:text-3xl">
                  Related Articles
                </h2>
              </div>
              <Link
                href="/blog/"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-gold-dark hover:underline"
              >
                View all posts <Icon name="arrow" className="size-4" />
              </Link>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {relatedPosts.map((related) => (
                <article
                  key={related.slug}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-[0_6px_18px_rgba(23,37,84,0.04)] transition-all hover:border-gold"
                >
                  <Link
                    href={getBlogPostPath(related)}
                    className="block aspect-video w-full overflow-hidden bg-white"
                  >
                    <img
                      src={related.image}
                      width={1200}
                      height={675}
                      alt={related.imageAlt}
                      loading="lazy"
                      decoding="async"
                      className="block size-full object-contain object-center"
                    />
                  </Link>
                  <div className="flex flex-1 flex-col p-5">
                    <span className="w-fit rounded-full bg-gold-soft px-2.5 py-0.5 text-xs font-bold text-gold-dark">
                      {related.category}
                    </span>
                    <h3 className="mt-2.5 text-base font-bold leading-snug text-navy">
                      <Link
                        href={getBlogPostPath(related)}
                        className="hover:text-gold-dark"
                      >
                        {related.title}
                      </Link>
                    </h3>
                    <p className="mt-2 flex-1 text-xs leading-relaxed text-muted">
                      {related.excerpt}
                    </p>
                    <Link
                      href={getBlogPostPath(related)}
                      className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-navy group-hover:text-gold-dark"
                    >
                      Read Article <Icon name="arrow" className="size-3.5" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      <PageCtaSection
        badge="Ready to estimate"
        title="Check Your Gold Value"
        highlight="in Seconds"
        description="Use live spot rates to calculate melt value, purchase totals, and sell payouts."
        primaryLabel="Calculate Gold Value"
        primaryHref="/"
        secondaryLabel="Gold Price Guide"
        secondaryHref="/gold-price-guide/"
      />
    </>
  );
}

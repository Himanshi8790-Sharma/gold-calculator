"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { formatBlogDate, getBlogPostPath, type BlogPost } from "@/lib/blog";
import { containerClass } from "@/lib/styles";
import Icon from "@/components/common/Icon";

interface HomeGuidesCarouselSectionProps {
  posts: readonly BlogPost[];
}

export default function HomeGuidesCarouselSection({
  posts,
}: HomeGuidesCarouselSectionProps) {
  // Always display newest posts first (dynamic-ready)
  const sortedPosts = useMemo(
    () =>
      [...posts].sort(
        (a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt),
      ),
    [posts],
  );

  const [startIndex, setStartIndex] = useState(0);
  const total = sortedPosts.length;
  const visibleDesktop = 3;
  const maxStart = Math.max(0, total - 1);

  if (total === 0) return null;

  const handlePrev = () => {
    setStartIndex((prev) => (prev <= 0 ? maxStart : prev - 1));
  };

  const handleNext = () => {
    setStartIndex((prev) => (prev >= maxStart ? 0 : prev + 1));
  };

  // Show 3 slides from startIndex (wrapping gracefully if fewer than 3 remain)
  const visiblePosts = Array.from(
    { length: Math.min(visibleDesktop, total) },
    (_, offset) => sortedPosts[(startIndex + offset) % total],
  );

  return (
    <section
      id="helpful-guides"
      aria-labelledby="helpful-guides-title"
      className="scroll-mt-24 border-t border-line bg-white py-14 sm:py-18"
    >
      <div className={containerClass}>
        {/* Header Row */}
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-gold-border bg-white px-3 py-1 text-[11px] font-bold tracking-[0.1em] text-navy uppercase shadow-xs">
              <Icon name="book" className="size-3.5 text-gold-dark" />
              Guides &amp; Articles
            </span>

            <h2
              id="helpful-guides-title"
              className="mt-3 text-[30px] leading-tight font-extrabold tracking-[-.035em] text-navy sm:text-[38px]"
            >
              Helpful <span className="text-gold-dark">Guides</span>
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">
              Simple step-by-step guides to help you understand gold purity,
              live spot prices, weight conversions, and fair valuation.
            </p>
          </div>

          <Link
            href="/blog/"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-gold-border bg-white px-4 py-2 text-xs font-bold text-navy shadow-xs transition-colors hover:border-gold hover:text-gold-dark sm:text-sm"
          >
            View all guides{" "}
            <Icon name="arrow" className="size-3.5 text-gold-dark" />
          </Link>
        </div>

        {/* Carousel Track */}
        <div className="relative">
          {total > 1 && (
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous guides"
              className="absolute top-1/2 -left-3 z-10 hidden size-10 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-white text-navy shadow-[0_6px_18px_rgba(23,37,84,0.12)] transition-colors hover:border-gold hover:text-gold-dark sm:flex lg:-left-5"
            >
              <Icon name="down" className="size-4 rotate-90" />
            </button>
          )}

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {visiblePosts.map((post, idx) => (
              <article
                key={`${post.slug}-${startIndex}-${idx}`}
                className={`group flex flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-[0_6px_20px_rgba(23,37,84,0.05)] transition-all hover:-translate-y-0.5 hover:border-gold hover:shadow-[0_14px_30px_rgba(23,37,84,0.09)] ${
                  idx === 2
                    ? "hidden lg:flex"
                    : idx === 1
                      ? "hidden md:flex"
                      : "flex"
                }`}
              >
                <Link
                  href={getBlogPostPath(post)}
                  className="relative block overflow-hidden bg-navy-deep"
                >
                  <img
                    src={post.image}
                    width={1280}
                    height={720}
                    alt={post.imageAlt}
                    loading="lazy"
                    decoding="async"
                    className="aspect-video w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <span className="absolute top-3 left-3 rounded-full bg-navy/90 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-sm">
                    {post.category}
                  </span>
                </Link>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-semibold">
                    <span className="font-bold tracking-[0.04em] text-gold-dark uppercase">
                      {post.category}
                    </span>
                    <span aria-hidden="true" className="text-line">
                      •
                    </span>
                    <span className="text-navy uppercase">{post.readTime}</span>
                    <span aria-hidden="true" className="text-line">
                      •
                    </span>
                    <time dateTime={post.publishedAt} className="text-muted">
                      {formatBlogDate(post.publishedAt)}
                    </time>
                  </div>

                  <h3 className="mt-2.5 line-clamp-2 text-[17px] leading-snug font-extrabold tracking-tight text-navy">
                    <Link
                      href={getBlogPostPath(post)}
                      className="hover:text-gold-dark"
                    >
                      {post.title}
                    </Link>
                  </h3>

                  <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-muted">
                    {post.excerpt}
                  </p>

                  <div className="mt-5 flex items-center justify-between gap-2 border-t border-line pt-3.5 text-xs">
                    <span className="truncate font-medium text-muted">
                      By {post.author.replace(" Editorial", "")}
                    </span>
                    <Link
                      href={getBlogPostPath(post)}
                      className="inline-flex shrink-0 items-center gap-1 font-bold text-navy group-hover:text-gold-dark"
                    >
                      Read guide <Icon name="arrow" className="size-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {total > 1 && (
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next guides"
              className="absolute top-1/2 -right-3 z-10 hidden size-10 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-white text-navy shadow-[0_6px_18px_rgba(23,37,84,0.12)] transition-colors hover:border-gold hover:text-gold-dark sm:flex lg:-right-5"
            >
              <Icon name="down" className="size-4 -rotate-90" />
            </button>
          )}
        </div>

        {/* Mobile Prev/Next + Pagination Dots */}
        {total > 1 && (
          <div className="mt-6 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous guides"
              className="grid size-8 place-items-center rounded-full border border-line bg-white text-navy sm:hidden"
            >
              <Icon name="down" className="size-3.5 rotate-90" />
            </button>

            <div className="flex items-center gap-1.5">
              {Array.from({ length: maxStart + 1 }, (_, i) => {
                const active = i === startIndex;
                return (
                  <button
                    key={i}
                    type="button"
                    aria-label={`Show guide set ${i + 1}`}
                    onClick={() => setStartIndex(i)}
                    className={`h-2 rounded-full transition-all ${
                      active
                        ? "w-7 bg-navy"
                        : "w-2 bg-gold-border hover:bg-gold"
                    }`}
                  />
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleNext}
              aria-label="Next guides"
              className="grid size-8 place-items-center rounded-full border border-line bg-white text-navy sm:hidden"
            >
              <Icon name="down" className="size-3.5 -rotate-90" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

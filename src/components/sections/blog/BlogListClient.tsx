"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  formatBlogDate,
  getBlogCategoryPath,
  getBlogPostPath,
  type BlogCategory,
  type BlogPost,
} from "@/lib/blog";
import { containerClass } from "@/lib/styles";
import Icon from "@/components/common/Icon";

interface BlogListClientProps {
  posts: readonly BlogPost[];
  categories?: readonly string[];
  initialCategory?: "All" | BlogCategory;
}

export default function BlogListClient({
  posts,
  categories,
  initialCategory = "All",
}: BlogListClientProps) {
  const selectedCategory = initialCategory;
  const [query, setQuery] = useState("");

  const availableCategories = useMemo(() => {
    const unique = new Set<string>();
    if (categories && categories.length > 0) {
      for (const c of categories) {
        if (c && c !== "All") unique.add(c);
      }
    }
    for (const p of posts) {
      if (p.category && p.category !== "All") unique.add(p.category);
    }
    return ["All", ...Array.from(unique)];
  }, [categories, posts]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: posts.length };
    for (const category of availableCategories) {
      if (category === "All") continue;
      counts[category] = posts.filter(
        (post) => post.category === category,
      ).length;
    }
    return counts;
  }, [availableCategories, posts]);

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((post) => {
      const matchesCat =
        selectedCategory === "All" || post.category === selectedCategory;
      const matchesQuery =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q) ||
        post.author.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [posts, selectedCategory, query]);

  const showFeatured =
    selectedCategory === "All" && !query.trim() && filteredPosts.length > 0;
  const featuredPost = showFeatured ? filteredPosts[0] : null;
  const gridPosts = showFeatured ? filteredPosts.slice(1) : filteredPosts;

  return (
    <>
      {/* Centered Light Editorial Blog Hero (matches reference screenshot) */}
      <section className="relative isolate overflow-hidden border-b border-gold-border bg-gradient-to-b from-[#fcf6e6] via-[#faf8f2] to-white py-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -z-10 size-[520px] -translate-x-1/2 rounded-full bg-gold/10 blur-3xl"
        />

        <div className={`${containerClass} text-center`}>
          {/* Centered Breadcrumb */}
          <nav aria-label="Breadcrumb" className="mb-5 text-sm text-muted">
            <ol className="inline-flex flex-wrap items-center justify-center gap-2">
              <li>
                <Link href="/" className="hover:text-gold-dark hover:underline">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">›</li>
              {selectedCategory === "All" ? (
                <li className="font-semibold text-navy">Blog</li>
              ) : (
                <>
                  <li>
                    <Link
                      href="/blog/"
                      className="hover:text-gold-dark hover:underline"
                    >
                      Blog
                    </Link>
                  </li>
                  <li aria-hidden="true">›</li>
                  <li className="font-semibold text-navy">
                    {selectedCategory}
                  </li>
                </>
              )}
            </ol>
          </nav>

          {/* Centered Title with Gold Italic Accent */}
          <h1 className="mx-auto max-w-3xl text-[clamp(2.2rem,4.8vw,3.6rem)] leading-[1.08] font-extrabold tracking-[-0.04em] text-navy">
            Gold Calculator {" "}
            <span className="italic text-gold-dark">
              Blog &amp;  Practical Gold Guides
            </span>
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-muted sm:text-[17px]">
             Learn how karat affects value, why spot and retail prices differ, how troy ounces convert and what to know about US gold coins. Each guide uses plain language and worked examples to help you buy or sell with more confidence.
          </p>

          {/* Big Rounded-Full Pill Search Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              document
                .getElementById("blog-articles")
                ?.scrollIntoView({ behavior: "smooth" });
            }}
            className="mx-auto mt-8 flex max-w-xl items-center gap-3 rounded-full border border-gold-border bg-white p-2 shadow-[0_10px_28px_rgba(23,37,84,0.08)] focus-within:border-gold"
          >
            <span
              aria-hidden="true"
              className="grid size-10 shrink-0 place-items-center rounded-full bg-navy text-gold-light"
            >
              <Icon name="search" className="size-4" />
            </span>

            <label htmlFor="blog-search-input" className="sr-only">
              Search guides by title, topic or author…
            </label>
            <input
              id="blog-search-input"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search guides by title, topic or author…..."
              className="h-10 min-w-0 flex-1 bg-transparent text-sm font-medium text-navy placeholder-[#7d889c] focus:outline-none sm:text-[15px]"
            />

            <span className="hidden shrink-0 rounded-full bg-gold-soft px-3.5 py-1.5 text-xs font-bold text-gold-dark tabular-nums sm:inline-flex">
              {filteredPosts.length} Guide
              {filteredPosts.length === 1 ? "" : "s"}
            </span>
          </form>

          {/* Browse By Topic Pills with Counts */}
          <div className="mt-7">
            <p className="mb-3 inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.12em] text-muted uppercase">
              <Icon name="book" className="size-3.5 text-gold-dark" />
              Browse by topic
            </p>

            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {availableCategories.map((category) => {
                const active = selectedCategory === category;
                return (
                  <Link
                    key={category}
                    href={getBlogCategoryPath(category)}
                    aria-current={active ? "page" : undefined}
                    className={`inline-flex min-h-10 items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-bold transition-all sm:text-sm ${
                      active
                        ? "border-navy bg-navy text-white shadow-[0_4px_12px_rgba(23,37,84,0.18)]"
                        : "border-gold-border bg-white text-navy hover:border-gold hover:text-gold-dark"
                    }`}
                  >
                    <span>{category}</span>
                    <span
                      className={`inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-extrabold tabular-nums ${
                        active
                          ? "bg-white/20 text-gold-light"
                          : "bg-gold-soft text-gold-dark"
                      }`}
                    >
                      {categoryCounts[category] ?? 0}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Articles Archive Section */}
      <section
        id="blog-articles"
        className="scroll-mt-24 border-b border-line bg-white py-12 sm:py-16"
      >
        <div className={containerClass}>
          {(selectedCategory !== "All" || query.trim()) && (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-muted">
              <span className="tabular-nums">
                Showing {filteredPosts.length} of {posts.length} guides
              </span>
              {selectedCategory !== "All" ? (
                <Link
                  href="/blog/"
                  onClick={() => setQuery("")}
                  className="font-bold text-gold-dark hover:underline"
                >
                  Clear filters
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="font-bold text-gold-dark hover:underline"
                >
                  Clear filters
                </button>
              )}
            </div>
          )}

          {/* Featured Lead Article */}
          {featuredPost && (
            <article className="group mb-8 grid items-center overflow-hidden rounded-3xl border border-gold-border bg-cream/55 shadow-[0_10px_30px_rgba(23,37,84,0.06)] transition-all hover:border-gold md:grid-cols-[1.08fr_1fr]">
              <Link
                href={getBlogPostPath(featuredPost)}
                className="relative block aspect-video w-full overflow-hidden bg-white"
              >
                <img
                  src={featuredPost.image}
                  width={1200}
                  height={675}
                  alt={featuredPost.imageAlt}
                  fetchPriority="high"
                  decoding="async"
                  className="block size-full object-contain object-center"
                />
                <span className="absolute top-4 left-4 rounded-full bg-gold px-3 py-1 text-[11px] font-bold text-navy-deep">
                  Featured Guide
                </span>
              </Link>

              <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-10">
                <div className="flex flex-wrap items-center gap-2.5 text-xs">
                  <span className="rounded-full bg-gold-soft px-2.5 py-0.5 font-bold text-gold-dark">
                    {featuredPost.category}
                  </span>
                  <span className="text-muted">
                    {formatBlogDate(featuredPost.publishedAt)} ·{" "}
                    {featuredPost.readTime}
                  </span>
                </div>

                <h2 className="mt-3 text-2xl leading-snug font-extrabold tracking-tight text-navy sm:text-[28px]">
                  <Link
                    href={getBlogPostPath(featuredPost)}
                    className="hover:text-gold-dark"
                  >
                    {featuredPost.title}
                  </Link>
                </h2>

                <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
                  {featuredPost.excerpt}
                </p>

                <Link
                  href={getBlogPostPath(featuredPost)}
                  className="mt-5 inline-flex w-fit items-center gap-2 text-sm font-bold text-navy transition-colors hover:text-gold-dark"
                >
                  Read Full Article{" "}
                  <Icon name="arrow" className="size-4 text-gold-dark" />
                </Link>
              </div>
            </article>
          )}

          {/* Articles Grid */}
          {filteredPosts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gold-border bg-cream/60 p-10 text-center">
              <p className="text-base font-bold text-navy">
                No guides match your search
              </p>
              <p className="mt-1 text-sm text-muted">
                Try another keyword or reset your topic filter.
              </p>
              {selectedCategory !== "All" ? (
                <Link
                  href="/blog/"
                  onClick={() => setQuery("")}
                  className="mt-4 inline-flex min-h-10 items-center rounded-xl bg-navy px-4 text-xs font-bold text-white hover:bg-navy-panel"
                >
                  Show All Guides
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="mt-4 inline-flex min-h-10 items-center rounded-xl bg-navy px-4 text-xs font-bold text-white hover:bg-navy-panel"
                >
                  Show All Guides
                </button>
              )}
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {gridPosts.map((post) => (
                <article
                  key={post.slug}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-[0_6px_18px_rgba(23,37,84,0.04)] transition-all hover:-translate-y-0.5 hover:border-gold hover:shadow-[0_14px_30px_rgba(23,37,84,0.08)]"
                >
                  <Link
                    href={getBlogPostPath(post)}
                    className="block aspect-video w-full overflow-hidden bg-white"
                  >
                    <img
                      src={post.image}
                      width={1200}
                      height={675}
                      alt={post.imageAlt}
                      loading="lazy"
                      decoding="async"
                      className="block size-full object-contain object-center"
                    />
                  </Link>

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="rounded-full bg-gold-soft px-2.5 py-0.5 font-bold text-gold-dark">
                        {post.category}
                      </span>
                      <span className="text-muted">{post.readTime}</span>
                    </div>

                    <h2 className="mt-3 text-lg leading-snug font-bold tracking-tight text-navy">
                      <Link
                        href={getBlogPostPath(post)}
                        className="hover:text-gold-dark"
                      >
                        {post.title}
                      </Link>
                    </h2>

                    <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">
                      {post.excerpt}
                    </p>

                    <div className="mt-5 flex items-center justify-between gap-2 border-t border-line pt-4 text-xs">
                      <time dateTime={post.publishedAt} className="text-muted">
                        {formatBlogDate(post.publishedAt)}
                      </time>
                      <Link
                        href={getBlogPostPath(post)}
                        className="inline-flex items-center gap-1 font-bold text-navy group-hover:text-gold-dark"
                      >
                        Read Article <Icon name="arrow" className="size-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}

import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import JsonLd from '@/components/common/JsonLd'
import BlogDetailPageView from '@/components/pages/BlogDetailPageView'
import BlogPageView from '@/components/pages/BlogPageView'
import { getBlogCategoryPath, getBlogPostPath } from '@/lib/blog'
import {
  getPublishedAdjacentBlogPosts,
  getPublishedBlogCategoryBySlug,
  getPublishedBlogPostBySlug,
  getPublishedRelatedBlogPosts,
} from '@/lib/blogDb'
import {
  ORGANIZATION_ID,
  SITE_NAME,
  WEBSITE_ID,
  absoluteUrl,
  absoluteUrlImage,
  breadcrumbSchema,
  buildPageMetadata,
  faqSchema,
  jsonLdGraph,
  webPageSchema,
} from '@/lib/seo'

export const dynamic = 'force-dynamic'

interface BlogCategoryRouteProps {
  params: Promise<{ category: string }>
}

export async function generateMetadata({
  params,
}: BlogCategoryRouteProps): Promise<Metadata> {
  const { category: param } = await params

  const post = await getPublishedBlogPostBySlug(param)
  if (post) {
    const metadata = buildPageMetadata({
      title: post.metaTitle || post.title,
      description: post.metaDescription || post.excerpt,
      path: post.canonicalUrl || getBlogPostPath(post),
      ogType: 'article',
      image: post.ogImage || post.image,
      imageAlt: post.imageAlt,
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
    })

    return {
      ...metadata,
      robots: {
        index: post.robotsIndex,
        follow: post.robotsFollow,
      },
      openGraph: metadata.openGraph
        ? {
            ...metadata.openGraph,
            title: post.ogTitle || post.metaTitle || post.title,
            description: post.ogDescription || post.metaDescription || post.excerpt,
          }
        : undefined,
      twitter: metadata.twitter
        ? {
            ...metadata.twitter,
            title: post.twitterTitle || post.metaTitle || post.title,
            description:
              post.twitterDescription || post.metaDescription || post.excerpt,
          }
        : undefined,
    }
  }

  const matchedCategory = await getPublishedBlogCategoryBySlug(param)
  if (matchedCategory) {
    return buildPageMetadata({
      title: `${matchedCategory} – Gold Guides & Articles`,
      description: `Browse practical ${matchedCategory.toLowerCase()} articles covering gold valuation, karat purity, spot pricing, and buying or selling tips.`,
      path: getBlogCategoryPath(matchedCategory),
    })
  }

  return {
    title: 'Article Not Found',
    robots: { index: false, follow: true },
  }
}

export default async function BlogCategoryOrDetailPage({
  params,
}: BlogCategoryRouteProps) {
  const { category: param } = await params

  // 1. Literal article route: /blog/category/<post-slug>/
  const post = await getPublishedBlogPostBySlug(param)
  if (post) {
    const [relatedPosts, { prev, next }] = await Promise.all([
      getPublishedRelatedBlogPosts(post.slug, 3),
      getPublishedAdjacentBlogPosts(post.slug),
    ])
    const postPath = getBlogPostPath(post)
    const canonicalUrl = absoluteUrl(post.canonicalUrl || postPath)

    let customSchema: Record<string, unknown> | null = null
    if (post.schemaJson?.trim()) {
      try {
        const parsed = JSON.parse(post.schemaJson)
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          customSchema = parsed as Record<string, unknown>
        }
      } catch {
        customSchema = null
      }
    }

    const structuredData = jsonLdGraph([
      {
        '@type': 'WebPage',
        '@id': `${canonicalUrl}#webpage`,
        url: canonicalUrl,
        name: post.metaTitle || post.title,
        description: post.metaDescription || post.excerpt,
        inLanguage: 'en-US',
        isPartOf: { '@id': WEBSITE_ID },
      },
      {
        '@type': 'BlogPosting',
        '@id': `${canonicalUrl}#article`,
        headline: post.title,
        description: post.excerpt,
        url: canonicalUrl,
        inLanguage: 'en-US',
        articleSection: post.category,
        keywords: post.tags.join(', '),
        image: [absoluteUrlImage(post.image)],
        datePublished: post.publishedAt,
        dateModified: post.updatedAt,
        author: {
          '@type': 'Organization',
          name: post.author,
          url: absoluteUrl('/about/'),
        },
        publisher: {
          '@type': 'Organization',
          '@id': ORGANIZATION_ID,
          name: SITE_NAME,
          logo: {
            '@type': 'ImageObject',
            url: absoluteUrlImage('/logo.webp'),
          },
        },
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': `${canonicalUrl}#webpage`,
        },
      },
      breadcrumbSchema([
        { name: 'Home', path: '/' },
        { name: 'Blog', path: '/blog/' },
        { name: post.category, path: getBlogCategoryPath(post.category) },
        { name: post.title, path: postPath },
      ]),
      ...(post.faqs.length > 0 ? [faqSchema(post.faqs)] : []),
      ...(customSchema ? [customSchema] : []),
    ])

    return (
      <>
        <BlogDetailPageView
          post={post}
          relatedPosts={relatedPosts}
          prevPost={prev}
          nextPost={next}
        />
        <JsonLd data={structuredData} />
      </>
    )
  }

  // 2. Category filter route: /blog/category/<category-slug>/
  const matchedCategory = await getPublishedBlogCategoryBySlug(param)
  if (matchedCategory) {
    const path = getBlogCategoryPath(matchedCategory)
    const title = `${matchedCategory} – Gold Guides & Articles`
    const description = `Browse practical ${matchedCategory.toLowerCase()} articles covering gold valuation, karat purity, spot pricing, and buying or selling tips.`

    const structuredData = jsonLdGraph([
      webPageSchema({
        type: 'CollectionPage',
        name: title,
        description,
        path,
      }),
      breadcrumbSchema([
        { name: 'Home', path: '/' },
        { name: 'Blog', path: '/blog/' },
        { name: matchedCategory, path },
      ]),
    ])

    return (
      <>
        <BlogPageView initialCategory={matchedCategory} />
        <JsonLd data={structuredData} />
      </>
    )
  }

  notFound()
}

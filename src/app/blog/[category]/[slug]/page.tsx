import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import JsonLd from '@/components/common/JsonLd'
import BlogDetailPageView from '@/components/pages/BlogDetailPageView'
import {
  getAdjacentBlogPosts,
  getAllBlogPosts,
  getBlogCategorySlug,
  getBlogPostByCategoryAndSlug,
  getBlogPostPath,
  getRelatedBlogPosts,
} from '@/lib/blog'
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
} from '@/lib/seo'

interface BlogCategorySlugPageProps {
  params: Promise<{ category: string; slug: string }>
}

export async function generateStaticParams() {
  return getAllBlogPosts().map((post) => ({
    category: getBlogCategorySlug(post.category),
    slug: post.slug,
  }))
}

export async function generateMetadata({
  params,
}: BlogCategorySlugPageProps): Promise<Metadata> {
  const { category, slug } = await params
  const post = getBlogPostByCategoryAndSlug(category, slug)
  if (!post) {
    return {
      title: 'Article Not Found',
      robots: { index: false, follow: true },
    }
  }
  return buildPageMetadata({
    title: post.title,
    description: post.excerpt,
    path: getBlogPostPath(post),
    ogType: 'article',
    image: post.image,
    imageAlt: post.imageAlt,
    publishedTime: post.publishedAt,
    modifiedTime: post.updatedAt,
  })
}

export default async function BlogDetailPage({
  params,
}: BlogCategorySlugPageProps) {
  const { category, slug } = await params
  const post = getBlogPostByCategoryAndSlug(category, slug)
  if (!post) notFound()

  const relatedPosts = getRelatedBlogPosts(post.slug, 3)
  const { prev, next } = getAdjacentBlogPosts(post.slug)
  const postPath = getBlogPostPath(post)
  const canonicalUrl = absoluteUrl(postPath)

  const structuredData = jsonLdGraph([
    {
      '@type': 'WebPage',
      '@id': `${canonicalUrl}#webpage`,
      url: canonicalUrl,
      name: post.title,
      description: post.excerpt,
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
      { name: post.title, path: postPath },
    ]),
    ...(post.faqs.length > 0 ? [faqSchema(post.faqs)] : []),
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

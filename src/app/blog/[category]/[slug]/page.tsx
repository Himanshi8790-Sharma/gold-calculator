import { notFound, permanentRedirect } from 'next/navigation'
import { getBlogPostPath } from '@/lib/blog'
import { getPublishedBlogPostByCategoryAndSlug } from '@/lib/blogDb'

export const dynamic = 'force-dynamic'

interface LegacyNestedBlogPageProps {
  params: Promise<{ category: string; slug: string }>
}

/**
 * Permanent 308 redirect from old `/blog/<category-slug>/<post-slug>/` URLs
 * to the canonical literal `/blog/category/<post-slug>/` URL.
 */
export default async function LegacyNestedBlogRedirectPage({
  params,
}: LegacyNestedBlogPageProps) {
  const { category, slug } = await params
  const post = await getPublishedBlogPostByCategoryAndSlug(category, slug)
  if (!post) notFound()
  permanentRedirect(getBlogPostPath(post))
}

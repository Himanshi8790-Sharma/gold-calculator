import { notFound, permanentRedirect } from 'next/navigation'
import { getBlogPostByCategoryAndSlug, getBlogPostPath } from '@/lib/blog'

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
  const post = getBlogPostByCategoryAndSlug(category, slug)
  if (!post) notFound()
  permanentRedirect(getBlogPostPath(post))
}

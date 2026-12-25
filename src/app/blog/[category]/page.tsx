import { notFound, permanentRedirect } from 'next/navigation'
import {
  getBlogCategoryBySlug,
  getBlogCategoryPath,
  getBlogPostBySlug,
  getBlogPostPath,
} from '@/lib/blog'

interface BlogSingleSegmentPageProps {
  params: Promise<{ category: string }>
}

/**
 * Handles legacy single-segment blog URLs using the same `[category]` dynamic
 * segment name as `[category]/[slug]` to avoid Next.js dynamic route conflicts.
 * - `/blog/<post-slug>/` -> 308 redirect to `/blog/<category-slug>/<post-slug>/`
 * - `/blog/<category-slug>/` -> 308 redirect to `/blog/category/<category-slug>/`
 */
export default async function BlogSingleSegmentRedirectPage({
  params,
}: BlogSingleSegmentPageProps) {
  const { category: segment } = await params

  const post = getBlogPostBySlug(segment)
  if (post) {
    permanentRedirect(getBlogPostPath(post))
  }

  const matchedCategory = getBlogCategoryBySlug(segment)
  if (matchedCategory) {
    permanentRedirect(getBlogCategoryPath(matchedCategory))
  }

  notFound()
}

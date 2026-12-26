import { notFound, permanentRedirect } from 'next/navigation'
import { getBlogCategoryPath, getBlogPostPath } from '@/lib/blog'
import {
  getPublishedBlogCategoryBySlug,
  getPublishedBlogPostBySlug,
} from '@/lib/blogDb'

export const dynamic = 'force-dynamic'

interface BlogSingleSegmentPageProps {
  params: Promise<{ category: string }>
}

/**
 * Handles legacy single-segment blog URLs:
 * - `/blog/<post-slug>/` -> 308 redirect to `/blog/category/<post-slug>/`
 * - `/blog/<category-slug>/` -> 308 redirect to `/blog/category/<category-slug>/`
 */
export default async function BlogSingleSegmentRedirectPage({
  params,
}: BlogSingleSegmentPageProps) {
  const { category: segment } = await params

  const post = await getPublishedBlogPostBySlug(segment)
  if (post) {
    permanentRedirect(getBlogPostPath(post))
  }

  const matchedCategory = await getPublishedBlogCategoryBySlug(segment)
  if (matchedCategory) {
    permanentRedirect(getBlogCategoryPath(matchedCategory))
  }

  notFound()
}

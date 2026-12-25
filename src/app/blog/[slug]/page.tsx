import { notFound, permanentRedirect } from 'next/navigation'
import { getBlogPostBySlug, getBlogPostPath } from '@/lib/blog'

interface LegacyBlogSlugPageProps {
  params: Promise<{ slug: string }>
}

export default async function LegacyBlogSlugRedirectPage({
  params,
}: LegacyBlogSlugPageProps) {
  const { slug } = await params
  const post = getBlogPostBySlug(slug)
  if (!post) notFound()
  permanentRedirect(getBlogPostPath(post))
}

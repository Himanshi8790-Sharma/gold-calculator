import PageCtaSection from '@/components/common/PageCtaSection'
import BlogListClient from '@/components/sections/blog/BlogListClient'
import type { BlogCategory } from '@/lib/blog'
import { getPublishedBlogCategories, getPublishedBlogPosts } from '@/lib/blogDb'

interface BlogPageViewProps {
  initialCategory?: 'All' | BlogCategory
}

export default async function BlogPageView({
  initialCategory = 'All',
}: BlogPageViewProps) {
  const [posts, categories] = await Promise.all([
    getPublishedBlogPosts(),
    getPublishedBlogCategories(),
  ])

  return (
    <>
      <BlogListClient
        posts={posts}
        categories={categories}
        initialCategory={initialCategory}
      />

      <PageCtaSection
        badge="Try the tool"
        title="Put Our Gold Calculator"
        highlight=" to Work"
        description="Turn what you've read into an estimate. Enter your weight and karat, then use live spot rates to see a Buy Gold price or a Sell Gold payout in seconds."
        primaryLabel="Calculate Gold Value"
        primaryHref="/"
        secondaryLabel="Gold Price Guide"
        secondaryHref="/gold-price-guide/"
      />
    </>
  )
}

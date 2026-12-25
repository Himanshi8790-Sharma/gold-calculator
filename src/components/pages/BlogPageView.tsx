import PageCtaSection from '@/components/common/PageCtaSection'
import BlogListClient from '@/components/sections/blog/BlogListClient'
import { getAllBlogPosts, type BlogCategory } from '@/lib/blog'

interface BlogPageViewProps {
  initialCategory?: 'All' | BlogCategory
}

export default function BlogPageView({
  initialCategory = 'All',
}: BlogPageViewProps) {
  const posts = getAllBlogPosts()

  return (
    <>
      <BlogListClient posts={posts} initialCategory={initialCategory} />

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

import PageCtaSection from '@/components/common/PageCtaSection'
import BlogListClient from '@/components/sections/blog/BlogListClient'
import { getAllBlogPosts } from '@/lib/blog'

export default function BlogPageView() {
  const posts = getAllBlogPosts()

  return (
    <>
      <BlogListClient posts={posts} />

      <PageCtaSection
        badge="Try the tool"
        title="Check Your Gold Value"
        highlight="in Seconds"
        description="Put these guides into practice using live spot rates, Buy Gold mode, and Sell Gold payout estimates."
        primaryLabel="Calculate Gold Value"
        primaryHref="/"
        secondaryLabel="Gold Price Guide"
        secondaryHref="/gold-price-guide/"
      />
    </>
  )
}

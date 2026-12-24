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

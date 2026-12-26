import { NextResponse, type NextRequest } from 'next/server'
import { apiError, requireAdminApi } from '@/lib/admin/auth'
import { getBlogCategoryPath, getBlogPostPath } from '@/lib/blog'
import { getPublishedBlogCategories, getPublishedBlogPosts } from '@/lib/blogDb'

interface CrawlResult {
  path: string
  group: 'page' | 'category' | 'blog'
  status: number
  ok: boolean
  responseTimeMs: number
  hasTitle: boolean
  title: string
  hasDescription: boolean
  hasCanonical: boolean
  hasH1: boolean
  hasSchema: boolean
  issues: string[]
}

const STATIC_PATHS = [
  '/',
  '/gold-calculator/',
  '/gold-price-guide/',
  '/how-it-works/',
  '/blog/',
  '/faq/',
  '/about/',
  '/contact-us/',
  '/privacy-policy/',
  '/terms-conditions/',
  '/disclaimer/',
]

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi(request)
  if ('response' in auth) return auth.response

  try {
    // Always crawl the current server's own origin (prevents SSRF)
    const origin = request.nextUrl.origin
    const [categories, posts] = await Promise.all([
      getPublishedBlogCategories(),
      getPublishedBlogPosts(),
    ])
    const targets: Array<{ path: string; group: 'page' | 'category' | 'blog' }> = [
      ...STATIC_PATHS.map((path) => ({ path, group: 'page' as const })),
      ...categories.map((cat) => ({
        path: getBlogCategoryPath(cat),
        group: 'category' as const,
      })),
      ...posts.map((post) => ({
        path: getBlogPostPath(post),
        group: 'blog' as const,
      })),
    ]

    const results: CrawlResult[] = []

    for (const target of targets) {
      const started = Date.now()
      try {
        const res = await fetch(`${origin}${target.path}`, {
          redirect: 'manual',
          cache: 'no-store',
          signal: AbortSignal.timeout(8000),
        })
        const html = await res.text()
        const responseTimeMs = Date.now() - started

        const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)
        const title = titleMatch ? titleMatch[1].trim() : ''
        const hasTitle = title.length > 0
        const hasDescription = /<meta[^>]*name=["']description["'][^>]*content=["'][^"']+["']/i.test(html)
        const hasCanonical = /<link[^>]*rel=["']canonical["'][^>]*href=["'][^"']+["']/i.test(html)
        const hasH1 = /<h1\b[^>]*>[\s\S]*?<\/h1>/i.test(html)
        const hasSchema = /<script[^>]*type=["']application\/ld\+json["'][^>]*>/i.test(html)

        const issues: string[] = []
        if (res.status !== 200) issues.push(`HTTP ${res.status}`)
        if (!hasTitle) issues.push('Missing <title>')
        if (!hasDescription) issues.push('Missing meta description')
        if (!hasCanonical) issues.push('Missing canonical')
        if (!hasH1) issues.push('Missing <h1>')
        if (!hasSchema) issues.push('Missing JSON-LD schema')

        results.push({
          path: target.path,
          group: target.group,
          status: res.status,
          ok: issues.length === 0,
          responseTimeMs,
          hasTitle,
          title,
          hasDescription,
          hasCanonical,
          hasH1,
          hasSchema,
          issues,
        })
      } catch (err) {
        results.push({
          path: target.path,
          group: target.group,
          status: 0,
          ok: false,
          responseTimeMs: Date.now() - started,
          hasTitle: false,
          title: '',
          hasDescription: false,
          hasCanonical: false,
          hasH1: false,
          hasSchema: false,
          issues: [err instanceof Error ? err.message : 'Request failed'],
        })
      }
    }

    const passed = results.filter((r) => r.ok).length
    const failed = results.length - passed
    const avgResponseTimeMs =
      results.length > 0
        ? Math.round(results.reduce((acc, r) => acc + r.responseTimeMs, 0) / results.length)
        : 0

    return NextResponse.json({
      summary: {
        total: results.length,
        passed,
        failed,
        avgResponseTimeMs,
        checkedAt: new Date().toISOString(),
      },
      results,
    })
  } catch (err) {
    return apiError(err, 'Crawl audit failed.')
  }
}

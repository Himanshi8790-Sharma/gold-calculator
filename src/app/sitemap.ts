import type { MetadataRoute } from 'next'
import type { RowDataPacket } from 'mysql2/promise'
import {
  getAllBlogCategories,
  getAllBlogPosts,
  getBlogCategoryPath,
  getBlogPostPath,
} from '@/lib/blog'
import { getDbPool } from '@/lib/db'
import { absoluteUrl } from '@/lib/seo'

export const dynamic = 'force-dynamic'

const staticRoutes: Array<{
  path: string
  changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency']
  priority: number
  lastModified: string
}> = [
  { path: '/', changeFrequency: 'daily', priority: 1.0, lastModified: '2026-12-24' },
  { path: '/gold-calculator/', changeFrequency: 'weekly', priority: 0.9, lastModified: '2026-12-24' },
  { path: '/gold-price-guide/', changeFrequency: 'daily', priority: 0.9, lastModified: '2026-12-24' },
  { path: '/how-it-works/', changeFrequency: 'monthly', priority: 0.8, lastModified: '2026-12-23' },
  { path: '/blog/', changeFrequency: 'weekly', priority: 0.8, lastModified: '2026-12-23' },
  { path: '/faq/', changeFrequency: 'monthly', priority: 0.7, lastModified: '2026-12-23' },
  { path: '/about/', changeFrequency: 'monthly', priority: 0.6, lastModified: '2026-12-23' },
  { path: '/contact-us/', changeFrequency: 'monthly', priority: 0.6, lastModified: '2026-12-23' },
  { path: '/privacy-policy/', changeFrequency: 'yearly', priority: 0.3, lastModified: '2026-12-23' },
  { path: '/terms-conditions/', changeFrequency: 'yearly', priority: 0.3, lastModified: '2026-12-23' },
  { path: '/disclaimer/', changeFrequency: 'yearly', priority: 0.3, lastModified: '2026-12-23' },
]

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const seoOverrides = new Map<
    string,
    {
      includeInSitemap: boolean
      priority: number
      changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency']
    }
  >()
  let dbBlogEntries: MetadataRoute.Sitemap | null = null

  try {
    if (process.env.DATABASE_URL?.trim()) {
      const pool = getDbPool()
      const [seoRows] = await pool.query<RowDataPacket[]>(
        "SELECT entity_key, include_in_sitemap, sitemap_priority, sitemap_changefreq FROM page_seo WHERE entity_type = 'page'",
      )
      for (const r of seoRows) {
        seoOverrides.set(String(r.entity_key), {
          includeInSitemap: Boolean(r.include_in_sitemap),
          priority: Number(r.sitemap_priority ?? 0.7),
          changeFrequency: String(
            r.sitemap_changefreq || 'weekly',
          ) as MetadataRoute.Sitemap[number]['changeFrequency'],
        })
      }

      const [blogRows] = await pool.query<RowDataPacket[]>(
        "SELECT slug, updated_at, robots_index FROM blogs WHERE status = 'published' ORDER BY published_at DESC",
      )
      if (blogRows.length > 0) {
        dbBlogEntries = blogRows
          .filter((r) => Boolean(r.robots_index))
          .map((r) => ({
            url: absoluteUrl(`/blog/category/${String(r.slug)}/`),
            lastModified: new Date(r.updated_at),
            changeFrequency: 'monthly' as const,
            priority: 0.7,
          }))
      }
    }
  } catch {
    // Graceful fallback to static sitemap routes if DB is not reachable or migrated yet
  }

  const pages: MetadataRoute.Sitemap = staticRoutes
    .filter((route) => {
      const ov = seoOverrides.get(route.path)
      return ov ? ov.includeInSitemap : true
    })
    .map((route) => {
      const ov = seoOverrides.get(route.path)
      return {
        url: absoluteUrl(route.path),
        lastModified: new Date(route.lastModified),
        changeFrequency: ov?.changeFrequency ?? route.changeFrequency,
        priority: ov?.priority ?? route.priority,
      }
    })

  const categoryRoutes: MetadataRoute.Sitemap = getAllBlogCategories().map((category) => ({
    url: absoluteUrl(getBlogCategoryPath(category)),
    lastModified: new Date('2026-12-25'),
    changeFrequency: 'weekly',
    priority: 0.7,
  }))

  const blogRoutes: MetadataRoute.Sitemap =
    dbBlogEntries ??
    getAllBlogPosts().map((post) => ({
      url: absoluteUrl(getBlogPostPath(post)),
      lastModified: new Date(post.updatedAt),
      changeFrequency: 'monthly',
      priority: 0.7,
    }))

  return [...pages, ...categoryRoutes, ...blogRoutes]
}

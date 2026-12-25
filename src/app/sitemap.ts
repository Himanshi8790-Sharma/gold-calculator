import type { MetadataRoute } from 'next'
import {
  getAllBlogCategories,
  getAllBlogPosts,
  getBlogCategoryPath,
  getBlogPostPath,
} from '@/lib/blog'
import { absoluteUrl } from '@/lib/seo'

const staticRoutes: Array<{
  path: string
  changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency']
  priority: number
  lastModified: string
}> = [
  { path: '/', changeFrequency: 'daily', priority: 1.0, lastModified: '2026-12-24' },
  {
    path: '/gold-calculator/',
    changeFrequency: 'weekly',
    priority: 0.9,
    lastModified: '2026-12-24',
  },
  {
    path: '/gold-price-guide/',
    changeFrequency: 'daily',
    priority: 0.9,
    lastModified: '2026-12-24',
  },
  {
    path: '/how-it-works/',
    changeFrequency: 'monthly',
    priority: 0.8,
    lastModified: '2026-12-23',
  },
  {
    path: '/blog/',
    changeFrequency: 'weekly',
    priority: 0.8,
    lastModified: '2026-12-23',
  },
  {
    path: '/faq/',
    changeFrequency: 'monthly',
    priority: 0.7,
    lastModified: '2026-12-23',
  },
  {
    path: '/about/',
    changeFrequency: 'monthly',
    priority: 0.6,
    lastModified: '2026-12-23',
  },
  {
    path: '/contact-us/',
    changeFrequency: 'monthly',
    priority: 0.6,
    lastModified: '2026-12-23',
  },
  {
    path: '/privacy-policy/',
    changeFrequency: 'yearly',
    priority: 0.3,
    lastModified: '2026-12-23',
  },
  {
    path: '/terms-conditions/',
    changeFrequency: 'yearly',
    priority: 0.3,
    lastModified: '2026-12-23',
  },
  {
    path: '/disclaimer/',
    changeFrequency: 'yearly',
    priority: 0.3,
    lastModified: '2026-12-23',
  },
]

export default function sitemap(): MetadataRoute.Sitemap {
  const categoryRoutes: MetadataRoute.Sitemap = getAllBlogCategories().map(
    (category) => ({
      url: absoluteUrl(getBlogCategoryPath(category)),
      lastModified: new Date('2026-12-25'),
      changeFrequency: 'weekly',
      priority: 0.7,
    }),
  )

  const blogRoutes: MetadataRoute.Sitemap = getAllBlogPosts().map((post) => ({
    url: absoluteUrl(getBlogPostPath(post)),
    lastModified: new Date(post.updatedAt),
    changeFrequency: 'monthly',
    priority: 0.7,
  }))

  const pages: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: absoluteUrl(route.path),
    lastModified: new Date(route.lastModified),
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }))

  return [...pages, ...categoryRoutes, ...blogRoutes]
}

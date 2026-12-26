import type { RowDataPacket } from 'mysql2/promise'
import { getDbPool } from '@/lib/db'
import { parseJsonSafe, sanitizeRichHtml, slugify } from '@/lib/admin/validation'
import {
  getBlogCategorySlug,
  type BlogCategory,
  type BlogFaq,
  type BlogPost,
  type BlogSection,
} from '@/lib/blog'

export interface DynamicBlogPost extends BlogPost {
  id: number
  contentHtml: string
  tocItems: Array<{ id: string; heading: string }>
  metaTitle?: string
  metaDescription?: string
  canonicalUrl?: string
  ogTitle?: string
  ogDescription?: string
  ogImage?: string
  twitterTitle?: string
  twitterDescription?: string
  robotsIndex: boolean
  robotsFollow: boolean
  schemaJson?: string
}

function decodeBasicEntities(input: string): string {
  return input
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
}

function toIsoDate(value: unknown): string {
  if (!value) return new Date().toISOString().slice(0, 10)
  const d = new Date(String(value))
  if (!Number.isFinite(d.getTime())) return new Date().toISOString().slice(0, 10)
  return d.toISOString().slice(0, 10)
}

/**
 * Injects deterministic `id` attributes into `<h2>` headings and builds the
 * sticky Table of Contents for both seeded articles and CKEditor 5 articles.
 */
function prepareArticleHtmlAndToc(rawHtml: string): {
  contentHtml: string
  tocItems: Array<{ id: string; heading: string }>
} {
  const safeHtml = sanitizeRichHtml(rawHtml || '')
  const tocItems: Array<{ id: string; heading: string }> = []
  const usedIds = new Set<string>()

  const contentHtml = safeHtml.replace(
    /<h2(\s[^>]*)?>([\s\S]*?)<\/h2>/gi,
    (_full, attrs = '', inner = '') => {
      const plainHeading = decodeBasicEntities(inner.replace(/<[^>]+>/g, ''))
        .replace(/\s+/g, ' ')
        .trim()
      if (!plainHeading) return `<h2${attrs}>${inner}</h2>`

      const existingIdMatch = String(attrs).match(/\bid=["']([^"']+)["']/i)
      let headingId = existingIdMatch?.[1] || slugify(plainHeading) || `section-${tocItems.length + 1}`
      let suffix = 2
      while (usedIds.has(headingId)) {
        headingId = `${slugify(plainHeading) || 'section'}-${suffix++}`
      }
      usedIds.add(headingId)
      tocItems.push({ id: headingId, heading: plainHeading })

      const cleanAttrs = String(attrs).replace(/\s+id=["'][^"']*["']/gi, '')
      return `<h2 id="${headingId}"${cleanAttrs}>${inner}</h2>`
    },
  )

  return { contentHtml, tocItems }
}

function mapRowToDynamicBlog(r: RowDataPacket): DynamicBlogPost {
  const rawHtml = String(r.content_html || '')
  const { contentHtml, tocItems } = prepareArticleHtmlAndToc(rawHtml)
  const sections: BlogSection[] = tocItems.map((item) => ({
    id: item.id,
    heading: item.heading,
    paragraphs: [],
  }))

  const publishedAt = toIsoDate(r.published_at || r.created_at)
  const updatedAt = toIsoDate(r.updated_at || r.published_at || r.created_at)
  const tags =
    typeof r.tags_csv === 'string' && r.tags_csv
      ? r.tags_csv.split('||').filter(Boolean)
      : []

  return {
    id: Number(r.id),
    slug: String(r.slug),
    title: String(r.title),
    excerpt: String(r.excerpt || ''),
    category: String(r.category_name || 'General') as BlogCategory,
    publishedAt,
    updatedAt,
    readTime: String(r.read_time || '5 min read'),
    author: String(r.author_name || 'GoldCalculator Editorial'),
    authorRole: String(r.author_role || 'Precious Metals Research Team'),
    authorBio: String(
      r.author_bio ||
        'We publish clear, math-first guides on gold purity, spot pricing, weight conversions, and buying or selling gold transparently in the United States.',
    ),
    image: r.featured_image_url ? String(r.featured_image_url) : '/gold-bullion.webp',
    imageAlt: String(r.featured_image_alt || r.title || 'Gold guide featured image'),
    featured: Boolean(r.featured),
    tags,
    keyTakeaways: parseJsonSafe<string[]>(r.key_takeaways_json, []),
    sections,
    faqs: parseJsonSafe<BlogFaq[]>(r.faqs_json, []),
    contentHtml,
    tocItems,
    metaTitle: r.meta_title ? String(r.meta_title) : undefined,
    metaDescription: r.meta_description ? String(r.meta_description) : undefined,
    canonicalUrl: r.canonical_url ? String(r.canonical_url) : undefined,
    ogTitle: r.og_title ? String(r.og_title) : undefined,
    ogDescription: r.og_description ? String(r.og_description) : undefined,
    ogImage: r.og_image ? String(r.og_image) : undefined,
    twitterTitle: r.twitter_title ? String(r.twitter_title) : undefined,
    twitterDescription: r.twitter_description ? String(r.twitter_description) : undefined,
    robotsIndex: r.robots_index !== 0,
    robotsFollow: r.robots_follow !== 0,
    schemaJson: r.schema_json ? String(r.schema_json) : undefined,
  }
}

const BLOG_SELECT_SQL = `
  SELECT
    b.*,
    c.name AS category_name,
    c.slug AS category_slug,
    GROUP_CONCAT(t.name ORDER BY t.name SEPARATOR '||') AS tags_csv
  FROM blogs b
  LEFT JOIN blog_categories c ON c.id = b.category_id
  LEFT JOIN blog_tag_map btm ON btm.blog_id = b.id
  LEFT JOIN blog_tags t ON t.id = btm.tag_id
`

export async function getPublishedBlogPosts(): Promise<DynamicBlogPost[]> {
  if (!process.env.DATABASE_URL?.trim()) return []
  try {
    const pool = getDbPool()
    const [rows] = await pool.query<RowDataPacket[]>(`
      ${BLOG_SELECT_SQL}
      WHERE b.status = 'published'
        AND (b.published_at IS NULL OR b.published_at <= NOW())
      GROUP BY b.id
      ORDER BY COALESCE(b.published_at, b.created_at) DESC, b.id DESC
    `)
    return rows.map(mapRowToDynamicBlog)
  } catch {
    return []
  }
}

export async function getPublishedBlogCategories(): Promise<string[]> {
  if (!process.env.DATABASE_URL?.trim()) return []
  try {
    const pool = getDbPool()
    const [rows] = await pool.query<RowDataPacket[]>(`
      SELECT DISTINCT c.name
      FROM blog_categories c
      LEFT JOIN blogs b
        ON b.category_id = c.id
        AND b.status = 'published'
        AND (b.published_at IS NULL OR b.published_at <= NOW())
      WHERE b.id IS NOT NULL
      ORDER BY c.name ASC
    `)
    return rows.map((r) => String(r.name)).filter(Boolean)
  } catch {
    return []
  }
}

export async function getPublishedBlogCategoryBySlug(
  categorySlug: string,
): Promise<string | undefined> {
  const categories = await getPublishedBlogCategories()
  return categories.find((name) => getBlogCategorySlug(name) === categorySlug)
}

export async function getPublishedBlogPostBySlug(
  slug: string,
): Promise<DynamicBlogPost | null> {
  if (!process.env.DATABASE_URL?.trim() || !slug.trim()) return null
  try {
    const pool = getDbPool()
    const [rows] = await pool.execute<RowDataPacket[]>(
      `
      ${BLOG_SELECT_SQL}
      WHERE b.slug = ?
        AND b.status = 'published'
        AND (b.published_at IS NULL OR b.published_at <= NOW())
      GROUP BY b.id
      LIMIT 1
      `,
      [slug.trim()],
    )
    if (!rows[0]) return null
    return mapRowToDynamicBlog(rows[0])
  } catch {
    return null
  }
}

export async function getPublishedBlogPostByCategoryAndSlug(
  categorySlug: string,
  slug: string,
): Promise<DynamicBlogPost | null> {
  const post = await getPublishedBlogPostBySlug(slug)
  if (!post) return null
  if (getBlogCategorySlug(post.category) !== categorySlug) return null
  return post
}

export async function getPublishedRelatedBlogPosts(
  currentSlug: string,
  limit = 3,
): Promise<DynamicBlogPost[]> {
  const all = await getPublishedBlogPosts()
  const current = all.find((p) => p.slug === currentSlug)
  const others = all.filter((p) => p.slug !== currentSlug)
  if (!current) return others.slice(0, limit)
  const sameCategory = others.filter((p) => p.category === current.category)
  const diffCategory = others.filter((p) => p.category !== current.category)
  return [...sameCategory, ...diffCategory].slice(0, limit)
}

export async function getPublishedAdjacentBlogPosts(currentSlug: string): Promise<{
  prev: DynamicBlogPost | null
  next: DynamicBlogPost | null
}> {
  const all = await getPublishedBlogPosts()
  const idx = all.findIndex((p) => p.slug === currentSlug)
  if (idx === -1) return { prev: null, next: null }
  return {
    prev: idx > 0 ? all[idx - 1] : null,
    next: idx < all.length - 1 ? all[idx + 1] : null,
  }
}

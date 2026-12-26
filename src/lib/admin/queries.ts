import type { RowDataPacket } from 'mysql2/promise'
import { getDbPool } from '@/lib/db'
import { parseJsonSafe } from './validation'

export interface DashboardStats {
  totalBlogs: number
  publishedBlogs: number
  draftBlogs: number
  scheduledBlogs: number
  totalCategories: number
  totalMedia: number
  totalFaqs: number
  totalInquiries: number
  unreadInquiries: number
  totalReviews: number
  pendingReviews: number
  totalBacklinks: number
  activeBacklinks: number
  totalSeoRecords: number
  seoCompleteCount: number
  recentActivity: Array<{
    id: number
    userEmail: string | null
    action: string
    entityType: string
    entityId: string | null
    summary: string
    createdAt: string
  }>
  recentBlogs: Array<{
    id: number
    title: string
    slug: string
    status: string
    categoryName: string | null
    updatedAt: string
  }>
}

async function safeCountQuery(sql: string): Promise<RowDataPacket | null> {
  try {
    const pool = getDbPool()
    const [rows] = await pool.query<RowDataPacket[]>(sql)
    return rows[0] ?? null
  } catch {
    return null
  }
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const pool = getDbPool()

  const [blogCounts] = await pool.query<RowDataPacket[]>(`
    SELECT
      COUNT(*) AS total,
      SUM(CASE WHEN status = 'published' THEN 1 ELSE 0 END) AS published,
      SUM(CASE WHEN status = 'draft' THEN 1 ELSE 0 END) AS drafts,
      SUM(CASE WHEN status = 'scheduled' THEN 1 ELSE 0 END) AS scheduled
    FROM blogs
  `)
  const [catCount] = await pool.query<RowDataPacket[]>('SELECT COUNT(*) AS cnt FROM blog_categories')
  const [mediaCount] = await pool.query<RowDataPacket[]>('SELECT COUNT(*) AS cnt FROM media_assets')
  const faqRow = await safeCountQuery('SELECT COUNT(*) AS cnt FROM faqs')
  const inqRow = await safeCountQuery(`
    SELECT
      COUNT(*) AS total,
      SUM(CASE WHEN status = 'unread' THEN 1 ELSE 0 END) AS unread
    FROM contact_inquiries
  `)
  const revRow = await safeCountQuery(`
    SELECT
      COUNT(*) AS total,
      SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending
    FROM reviews
  `)
  const [blCounts] = await pool.query<RowDataPacket[]>(`
    SELECT
      COUNT(*) AS total,
      SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) AS active
    FROM backlinks
  `)
  const [seoCounts] = await pool.query<RowDataPacket[]>(`
    SELECT
      COUNT(*) AS total,
      SUM(CASE WHEN COALESCE(meta_title, '') <> '' AND COALESCE(meta_description, '') <> '' THEN 1 ELSE 0 END) AS complete
    FROM page_seo
  `)
  const [recentActivity] = await pool.query<RowDataPacket[]>(`
    SELECT id, user_email, action, entity_type, entity_id, summary, created_at
    FROM activity_logs
    ORDER BY created_at DESC
    LIMIT 10
  `)
  const [recentBlogs] = await pool.query<RowDataPacket[]>(`
    SELECT b.id, b.title, b.slug, b.status, c.name AS category_name, b.updated_at
    FROM blogs b
    LEFT JOIN blog_categories c ON c.id = b.category_id
    ORDER BY b.updated_at DESC
    LIMIT 6
  `)

  const bc = blogCounts[0] || {}
  const bl = blCounts[0] || {}
  const sc = seoCounts[0] || {}

  return {
    totalBlogs: Number(bc.total || 0),
    publishedBlogs: Number(bc.published || 0),
    draftBlogs: Number(bc.drafts || 0),
    scheduledBlogs: Number(bc.scheduled || 0),
    totalCategories: Number(catCount[0]?.cnt || 0),
    totalMedia: Number(mediaCount[0]?.cnt || 0),
    totalFaqs: Number(faqRow?.cnt || 0),
    totalInquiries: Number(inqRow?.total || 0),
    unreadInquiries: Number(inqRow?.unread || 0),
    totalReviews: Number(revRow?.total || 0),
    pendingReviews: Number(revRow?.pending || 0),
    totalBacklinks: Number(bl.total || 0),
    activeBacklinks: Number(bl.active || 0),
    totalSeoRecords: Number(sc.total || 0),
    seoCompleteCount: Number(sc.complete || 0),
    recentActivity: recentActivity.map((r) => ({
      id: Number(r.id),
      userEmail: r.user_email ? String(r.user_email) : null,
      action: String(r.action),
      entityType: String(r.entity_type),
      entityId: r.entity_id ? String(r.entity_id) : null,
      summary: String(r.summary),
      createdAt: new Date(r.created_at).toISOString(),
    })),
    recentBlogs: recentBlogs.map((r) => ({
      id: Number(r.id),
      title: String(r.title),
      slug: String(r.slug),
      status: String(r.status),
      categoryName: r.category_name ? String(r.category_name) : null,
      updatedAt: new Date(r.updated_at).toISOString(),
    })),
  }
}

export async function getAllSiteSettingsMap(): Promise<Record<string, string>> {
  const pool = getDbPool()
  const [rows] = await pool.query<RowDataPacket[]>('SELECT setting_key, setting_value FROM site_settings')
  const map: Record<string, string> = {}
  for (const r of rows) {
    map[String(r.setting_key)] = r.setting_value != null ? String(r.setting_value) : ''
  }
  return map
}

export function serializeBlogRow(r: RowDataPacket) {
  return {
    id: Number(r.id),
    title: String(r.title),
    slug: String(r.slug),
    excerpt: String(r.excerpt || ''),
    contentHtml: String(r.content_html || ''),
    categoryId: r.category_id != null ? Number(r.category_id) : null,
    categoryName: r.category_name ? String(r.category_name) : null,
    categorySlug: r.category_slug ? String(r.category_slug) : null,
    authorName: String(r.author_name || 'GoldCalculator Editorial'),
    authorRole: String(r.author_role || ''),
    authorBio: String(r.author_bio || ''),
    featuredImageUrl: r.featured_image_url ? String(r.featured_image_url) : '',
    featuredImageAlt: String(r.featured_image_alt || ''),
    status: String(r.status) as 'draft' | 'scheduled' | 'published',
    featured: Boolean(r.featured),
    readTime: String(r.read_time || '5 min read'),
    scheduledAt: r.scheduled_at ? new Date(r.scheduled_at).toISOString() : null,
    publishedAt: r.published_at ? new Date(r.published_at).toISOString() : null,
    metaTitle: String(r.meta_title || ''),
    metaDescription: String(r.meta_description || ''),
    focusKeyword: String(r.focus_keyword || ''),
    canonicalUrl: String(r.canonical_url || ''),
    ogTitle: String(r.og_title || ''),
    ogDescription: String(r.og_description || ''),
    ogImage: String(r.og_image || ''),
    twitterTitle: String(r.twitter_title || ''),
    twitterDescription: String(r.twitter_description || ''),
    robotsIndex: Boolean(r.robots_index),
    robotsFollow: Boolean(r.robots_follow),
    schemaJson: String(r.schema_json || ''),
    keyTakeaways: parseJsonSafe<string[]>(r.key_takeaways_json, []),
    faqs: parseJsonSafe<Array<{ question: string; answer: string }>>(r.faqs_json, []),
    tags: typeof r.tags_csv === 'string' && r.tags_csv ? r.tags_csv.split('||').filter(Boolean) : [],
    createdAt: new Date(r.created_at).toISOString(),
    updatedAt: new Date(r.updated_at).toISOString(),
  }
}

import { z } from 'zod'

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 180)
}

export function sanitizeRichHtml(html: string): string {
  // Strip script/style/iframe/object/embed tags and inline event handlers / javascript: URLs
  return html
    .replace(/<\s*(script|style|iframe|object|embed|form|input|button)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, '')
    .replace(/<\s*(script|style|iframe|object|embed|form|input|button)[^>]*\/?>/gi, '')
    .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(href|src)\s*=\s*(["'])\s*javascript:[^"']*\2/gi, '$1=$2#$2')
}

export const safeUrlSchema = z
  .string()
  .trim()
  .max(500)
  .refine(
    (v) =>
      v === '' ||
      v.startsWith('/') ||
      /^https?:\/\//i.test(v),
    'Must be a valid relative path (/) or http(s) URL.',
  )

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.').max(191),
  password: z.string().min(1, 'Password is required.').max(200),
})

export const faqItemSchema = z.object({
  question: z.string().trim().min(1).max(300),
  answer: z.string().trim().min(1).max(2000),
})

export const blogInputSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters.').max(255),
  slug: z.string().trim().max(191).optional().default(''),
  excerpt: z.string().trim().min(10, 'Excerpt must be at least 10 characters.').max(1000),
  contentHtml: z.string().min(10, 'Article content is required.'),
  categoryId: z.number().int().positive().nullable().optional(),
  tags: z.array(z.string().trim().min(1).max(60)).max(25).optional().default([]),
  authorName: z.string().trim().min(1).max(120).optional().default('GoldCalculator Editorial'),
  authorRole: z.string().trim().max(160).optional().default('Precious Metals Research Team'),
  authorBio: z.string().trim().max(1000).optional().default(''),
  featuredImageUrl: safeUrlSchema.optional().default(''),
  featuredImageAlt: z.string().trim().max(255).optional().default(''),
  status: z.enum(['draft', 'scheduled', 'published']).default('draft'),
  featured: z.boolean().optional().default(false),
  readTime: z.string().trim().max(40).optional().default('5 min read'),
  scheduledAt: z.string().trim().nullable().optional(),
  publishedAt: z.string().trim().nullable().optional(),
  metaTitle: z.string().trim().max(255).optional().default(''),
  metaDescription: z.string().trim().max(500).optional().default(''),
  focusKeyword: z.string().trim().max(160).optional().default(''),
  canonicalUrl: safeUrlSchema.optional().default(''),
  ogTitle: z.string().trim().max(255).optional().default(''),
  ogDescription: z.string().trim().max(500).optional().default(''),
  ogImage: safeUrlSchema.optional().default(''),
  twitterTitle: z.string().trim().max(255).optional().default(''),
  twitterDescription: z.string().trim().max(500).optional().default(''),
  robotsIndex: z.boolean().optional().default(true),
  robotsFollow: z.boolean().optional().default(true),
  schemaJson: z.string().trim().max(10000).optional().default(''),
  keyTakeaways: z.array(z.string().trim().min(1).max(400)).max(10).optional().default([]),
  faqs: z.array(faqItemSchema).max(20).optional().default([]),
})

export const categorySchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z.string().trim().max(140).optional().default(''),
  description: z.string().trim().max(500).optional().default(''),
})

export const cmsPageUpdateSchema = z.object({
  title: z.string().trim().min(2).max(180),
  heroLabel: z.string().trim().max(120).optional().default(''),
  heroHeading: z.string().trim().max(255).optional().default(''),
  heroDescription: z.string().trim().max(2000).optional().default(''),
  sections: z
    .array(
      z.object({
        key: z.string().trim().min(1).max(80),
        heading: z.string().trim().max(255),
        body: z.string().trim().max(5000),
      }),
    )
    .max(30)
    .optional()
    .default([]),
  status: z.enum(['published', 'draft']).default('published'),
})

export const seoUpdateSchema = z.object({
  entityType: z.enum(['page', 'blog']),
  entityKey: z.string().trim().min(1).max(191),
  metaTitle: z.string().trim().max(255).optional().default(''),
  metaDescription: z.string().trim().max(500).optional().default(''),
  focusKeyword: z.string().trim().max(160).optional().default(''),
  canonicalUrl: safeUrlSchema.optional().default(''),
  ogTitle: z.string().trim().max(255).optional().default(''),
  ogDescription: z.string().trim().max(500).optional().default(''),
  ogImage: safeUrlSchema.optional().default(''),
  twitterTitle: z.string().trim().max(255).optional().default(''),
  twitterDescription: z.string().trim().max(500).optional().default(''),
  imageAlt: z.string().trim().max(255).optional().default(''),
  robotsIndex: z.boolean().default(true),
  robotsFollow: z.boolean().default(true),
  includeInSitemap: z.boolean().default(true),
  sitemapPriority: z.number().min(0.1).max(1).default(0.7),
  sitemapChangefreq: z
    .enum(['always', 'hourly', 'daily', 'weekly', 'monthly', 'yearly', 'never'])
    .default('weekly'),
  schemaJson: z.string().trim().max(20000).optional().default(''),
})

export const backlinkSchema = z.object({
  sourceUrl: z.string().trim().url('Enter a valid source URL.').max(500),
  referringDomain: z.string().trim().min(3).max(191).optional().default(''),
  targetUrl: safeUrlSchema.refine((v) => v.length > 0, 'Target URL is required.'),
  anchorText: z.string().trim().max(255).optional().default(''),
  linkType: z.enum(['dofollow', 'nofollow', 'sponsored', 'ugc']).default('dofollow'),
  status: z.enum(['prospect', 'active', 'lost', 'broken', 'rejected']).default('prospect'),
  domainRating: z.number().int().min(0).max(100).nullable().optional(),
  contactEmail: z.string().trim().email().max(191).or(z.literal('')).optional().default(''),
  notes: z.string().trim().max(2000).optional().default(''),
  acquiredAt: z.string().trim().nullable().optional(),
  lastCheckedAt: z.string().trim().nullable().optional(),
})

export const seoActivitySchema = z.object({
  activityType: z.enum(['outreach', 'guest_post', 'directory', 'pr', 'audit', 'note']).default('note'),
  title: z.string().trim().min(3).max(255),
  targetUrl: safeUrlSchema.optional().default(''),
  externalUrl: safeUrlSchema.optional().default(''),
  status: z.enum(['planned', 'in_progress', 'completed', 'on_hold']).default('planned'),
  notes: z.string().trim().max(3000).optional().default(''),
  activityDate: z.string().trim().nullable().optional(),
})

export const mediaUpdateSchema = z.object({
  altText: z.string().trim().max(255).default(''),
  caption: z.string().trim().max(500).default(''),
})

export const settingsUpdateSchema = z.object({
  site_name: z.string().trim().min(1).max(120),
  site_tagline: z.string().trim().max(255).optional().default(''),
  site_logo_url: safeUrlSchema.optional().default('/logo.webp'),
  site_favicon_url: safeUrlSchema.optional().default('/favicon.ico'),
  contact_email: z.string().trim().email().max(191).or(z.literal('')).optional().default(''),
  default_meta_title: z.string().trim().max(255).optional().default(''),
  default_meta_description: z.string().trim().max(500).optional().default(''),
  default_og_image: safeUrlSchema.optional().default('/gold-bullion.webp'),
  default_robots_index: z.boolean().optional().default(true),
  default_robots_follow: z.boolean().optional().default(true),
  sitemap_auto_update: z.boolean().optional().default(true),
  gsc_verification: z.string().trim().max(200).optional().default(''),
  bing_verification: z.string().trim().max(200).optional().default(''),
  ga4_measurement_id: z.string().trim().max(60).optional().default(''),
  social_links: z
    .object({
      facebook: safeUrlSchema.optional().default(''),
      twitter: safeUrlSchema.optional().default(''),
      instagram: safeUrlSchema.optional().default(''),
      linkedin: safeUrlSchema.optional().default(''),
      youtube: safeUrlSchema.optional().default(''),
      pinterest: safeUrlSchema.optional().default(''),
    })
    .optional(),
})

export const profileUpdateSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(191),
})

export const passwordChangeSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required.'),
    newPassword: z
      .string()
      .min(8, 'New password must be at least 8 characters.')
      .max(200),
    confirmPassword: z.string().min(1),
  })
  .refine((v) => v.newPassword === v.confirmPassword, {
    message: 'New passwords do not match.',
    path: ['confirmPassword'],
  })

export function parseJsonSafe<T>(raw: unknown, fallback: T): T {
  if (typeof raw !== 'string' || !raw.trim()) return fallback
  try {
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export function validateOptionalJsonString(raw: string): string | null {
  if (!raw.trim()) return null
  JSON.parse(raw) // throws if invalid JSON
  return raw.trim()
}

export const cmsFaqSchema = z.object({
  category: z.enum(['general', 'home', 'faq-page', 'price-guide', 'how-it-works']).default('general'),
  question: z.string().trim().min(5, 'Question must be at least 5 characters.').max(350),
  answer: z.string().trim().min(5, 'Answer must be at least 5 characters.').max(3000),
  isActive: z.boolean().optional().default(true),
})

export const cmsFaqReorderSchema = z.object({
  orderedIds: z.array(z.number().int().positive()).min(1).max(200),
})

export const contactInquiryInputSchema = z.object({
  firstName: z.string().trim().min(1, 'First name is required.').max(100),
  lastName: z.string().trim().max(100).optional().default(''),
  email: z.string().trim().email('Enter a valid email address.').max(191),
  topic: z.string().trim().min(1).max(120).optional().default('General Question'),
  message: z.string().trim().min(5, 'Message must be at least 5 characters.').max(5000),
})

export const contactInquiryStatusSchema = z.object({
  id: z.number().int().positive(),
  status: z.enum(['unread', 'read']),
})

export function parseCustomSchemaText(raw: string): {
  valid: boolean
  parsed?: Record<string, unknown>
  error?: string
} {
  let cleaned = raw.trim()
  if (!cleaned) return { valid: false, error: 'Schema JSON cannot be empty.' }
  const scriptMatch = cleaned.match(
    /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/i,
  )
  if (scriptMatch?.[1]) {
    cleaned = scriptMatch[1].trim()
  }
  try {
    const parsed = JSON.parse(cleaned)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { valid: false, error: 'Schema must be a JSON object.' }
    }
    return { valid: true, parsed: parsed as Record<string, unknown> }
  } catch (err) {
    return {
      valid: false,
      error: err instanceof Error ? err.message : 'Invalid JSON syntax.',
    }
  }
}

export const redirectRuleSchema = z.object({
  sourcePath: z
    .string()
    .trim()
    .min(1, 'Source path is required.')
    .max(191)
    .refine((v) => v.startsWith('/'), 'Source path must start with "/".'),
  targetUrl: safeUrlSchema.refine((v) => v.length > 0, 'Target URL is required.'),
  statusCode: z.union([z.literal(301), z.literal(308)]).default(301),
  isActive: z.boolean().default(true),
  notes: z.string().trim().max(500).optional().default(''),
})

export const reviewInputSchema = z.object({
  reviewerName: z.string().trim().min(2, 'Reviewer name is required.').max(120),
  reviewerRole: z.string().trim().max(140).optional().default(''),
  rating: z.number().int().min(1).max(5).default(5),
  title: z.string().trim().max(200).optional().default(''),
  content: z.string().trim().min(5, 'Review content must be at least 5 characters.').max(3000),
  status: z.enum(['pending', 'approved', 'rejected']).default('pending'),
  featured: z.boolean().optional().default(false),
})

export const reviewStatusPatchSchema = z.object({
  id: z.number().int().positive(),
  status: z.enum(['pending', 'approved', 'rejected']).optional(),
  featured: z.boolean().optional(),
})

export const technicalSeoSettingsSchema = z.object({
  robotsDisallowPaths: z.array(z.string().trim().min(1).max(191)).max(50).default([]),
  sitemapAutoUpdate: z.boolean().default(true),
})

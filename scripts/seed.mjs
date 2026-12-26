import fs from 'node:fs'
import path from 'node:path'
import bcrypt from 'bcryptjs'
import mysql from 'mysql2/promise'

function loadDotEnvIfNeeded() {
  const envPath = path.join(process.cwd(), '.env')
  if (!fs.existsSync(envPath)) return
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/)
  for (const line of lines) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const eqIndex = trimmed.indexOf('=')
    if (eqIndex <= 0) continue
    const key = trimmed.slice(0, eqIndex).trim()
    const rawValue = trimmed.slice(eqIndex + 1).trim()
    const value = rawValue.replace(/^['"]|['"]$/g, '')
    // Never overwrite existing environment variables (e.g. Hostinger DATABASE_URL)
    if (!(key in process.env)) {
      process.env[key] = value
    }
  }
}

function buildConnectionConfig(rawUrl) {
  const parsed = new URL(rawUrl)
  const database = decodeURIComponent(parsed.pathname.replace(/^\/+/, ''))
  const sslParam = parsed.searchParams.get('ssl')?.toLowerCase()
  const sslMode = parsed.searchParams.get('ssl-mode')?.toLowerCase()
  const useSsl =
    sslParam === 'true' ||
    sslParam === '1' ||
    sslMode === 'required' ||
    sslMode === 'verify_ca' ||
    sslMode === 'verify_identity'

  return {
    host: parsed.hostname,
    port: parsed.port ? Number(parsed.port) : 3306,
    user: decodeURIComponent(parsed.username),
    password: decodeURIComponent(parsed.password),
    database,
    ...(useSsl ? { ssl: { rejectUnauthorized: true } } : {}),
  }
}

function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function slugify(input) {
  return String(input)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function sectionsToHtml(sections) {
  return sections
    .map((s) => {
      const parts = [`<h2>${escapeHtml(s.heading)}</h2>`]
      for (const p of s.paragraphs || []) {
        parts.push(`<p>${escapeHtml(p)}</p>`)
      }
      if (Array.isArray(s.bullets) && s.bullets.length > 0) {
        parts.push(`<ul>${s.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>`)
      }
      if (s.tip) {
        parts.push(`<blockquote><strong>Pro tip:</strong> ${escapeHtml(s.tip)}</blockquote>`)
      }
      return parts.join('\n')
    })
    .join('\n\n')
}

const defaultPages = [
  {
    page_key: 'home',
    title: 'Home – Gold Calculator',
    route_path: '/',
    hero_label: 'FREE ONLINE TOOL · GOLD CALCULATOR',
    hero_heading: "Gold Calculator: Find Your Gold's Value Instantly",
    hero_description:
      'Calculate the value of 12K, 14K, 16K, 18K, 22K, or 24K gold by weight and live US spot price. Switch between Buy Gold and Sell Gold estimates instantly.',
    priority: 1.0,
    changefreq: 'daily',
  },
  {
    page_key: 'gold-calculator',
    title: 'Gold Value Calculator',
    route_path: '/gold-calculator/',
    hero_label: 'Free online tool',
    hero_heading: 'Gold Calculator',
    hero_description:
      'Estimate the melt value, purchase price, or dealer sell payout of 12K, 14K, 16K, 18K, 22K, or 24K gold using live US spot rates.',
    priority: 0.9,
    changefreq: 'weekly',
  },
  {
    page_key: 'gold-price-guide',
    title: 'Gold Price Guide',
    route_path: '/gold-price-guide/',
    hero_label: 'Live spot rates',
    hero_heading: 'Gold Price Guide: Gold Price Per Gram by Karat',
    hero_description:
      "Check today's gold price per gram for 12K, 14K, 16K, 18K, 22K, and 24K gold in USD and major currencies.",
    priority: 0.9,
    changefreq: 'daily',
  },
  {
    page_key: 'how-it-works',
    title: 'How It Works',
    route_path: '/how-it-works/',
    hero_label: 'Calculation methodology',
    hero_heading: 'How Our Gold Calculator Works',
    hero_description:
      "See what goes into every Buy Gold and Sell Gold result. Follow the math from start to finish.",
    priority: 0.8,
    changefreq: 'monthly',
  },
  {
    page_key: 'blog',
    title: 'Blog & Practical Gold Guides',
    route_path: '/blog/',
    hero_label: 'Guides & articles',
    hero_heading: 'Gold Calculator Blog & Practical Gold Guides',
    hero_description:
      'Gold valuation guides covering karat purity, spot vs. retail prices, troy ounces, US Mint coins, and selling tips.',
    priority: 0.8,
    changefreq: 'weekly',
  },
  {
    page_key: 'faq',
    title: 'Frequently Asked Questions',
    route_path: '/faq/',
    hero_label: 'Gold Calculator Help Center',
    hero_heading: 'Gold Calculator FAQ: Your Gold Value Questions Answered',
    hero_description:
      'Clear answers about gold purity, calculator estimates, weight units, making charges, live spot rates, and privacy.',
    priority: 0.7,
    changefreq: 'monthly',
  },
  {
    page_key: 'about',
    title: 'About Us',
    route_path: '/about/',
    hero_label: 'About GoldCalculator',
    hero_heading: 'About Us',
    hero_description:
      'Learn about GoldCalculator.us.com — a free, transparent, no-sign-up tool for estimating gold jewelry and bullion value.',
    priority: 0.6,
    changefreq: 'monthly',
  },
  {
    page_key: 'contact-us',
    title: 'Contact Us',
    route_path: '/contact-us/',
    hero_label: 'Get in touch',
    hero_heading: 'Contact Us',
    hero_description:
      'Contact GoldCalculator.us.com with questions, feedback, or suggestions about our live gold value calculator.',
    priority: 0.6,
    changefreq: 'monthly',
  },
  {
    page_key: 'privacy-policy',
    title: 'Privacy Policy',
    route_path: '/privacy-policy/',
    hero_label: 'Legal & Policies',
    hero_heading: 'Privacy Policy',
    hero_description:
      'How GoldCalculator.us.com handles your calculator inputs and market data requests.',
    priority: 0.3,
    changefreq: 'yearly',
  },
  {
    page_key: 'terms-conditions',
    title: 'Terms & Conditions',
    route_path: '/terms-conditions/',
    hero_label: 'Legal & Policies',
    hero_heading: 'Terms & Conditions',
    hero_description: 'The rules for using GoldCalculator.us.com.',
    priority: 0.3,
    changefreq: 'yearly',
  },
  {
    page_key: 'disclaimer',
    title: 'Disclaimer',
    route_path: '/disclaimer/',
    hero_label: 'Legal & Policies',
    hero_heading: 'Disclaimer',
    hero_description:
      'Please read this before relying on any gold value estimate or pricing information.',
    priority: 0.3,
    changefreq: 'yearly',
  },
]

const defaultSettings = {
  site_name: 'GoldCalculator.us.com',
  site_tagline: 'Free live gold value calculator for the United States',
  site_logo_url: '/logo.webp',
  site_favicon_url: '/favicon.ico',
  contact_email: 'contact@goldscalculator.us.com',
  default_meta_title: 'Gold Calculator – Live Gold Value by Weight & Purity | GoldsCalculator.us.com',
  default_meta_description:
    'Calculate the value of 12K, 14K, 16K, 18K, 22K, or 24K gold by weight and live US spot price. Switch between Buy Gold and Sell Gold estimates instantly.',
  default_og_image: '/gold-bullion.webp',
  default_robots_index: '1',
  default_robots_follow: '1',
  sitemap_auto_update: '1',
  social_links_json: JSON.stringify({
    facebook: '',
    twitter: '',
    instagram: '',
    linkedin: '',
    youtube: '',
    pinterest: '',
  }),
  gsc_verification: '',
  bing_verification: '',
  ga4_measurement_id: '',
}

const staticPublicMedia = [
  {
    filename: 'logo.webp',
    original_name: 'logo.webp',
    mime_type: 'image/webp',
    alt_text: 'GoldCalculator logo',
    url: '/logo.webp',
  },
  {
    filename: 'gold-bullion.webp',
    original_name: 'gold-bullion.webp',
    mime_type: 'image/webp',
    alt_text: 'Stacked fine gold bullion bars on a dark navy surface',
    url: '/gold-bullion.webp',
  },
  {
    filename: 'gold-jewelry-scale.jpg',
    original_name: 'gold-jewelry-scale.jpg',
    mime_type: 'image/jpeg',
    alt_text: 'Gold jewelry and bullion coins weighed on a digital precision scale',
    url: '/gold-jewelry-scale.jpg',
  },
  {
    filename: 'gold-purity-rings.jpg',
    original_name: 'gold-purity-rings.jpg',
    mime_type: 'image/jpeg',
    alt_text: 'Four yellow gold rings arranged from 14K to 24K showing progressive warmth',
    url: '/gold-purity-rings.jpg',
  },
]

async function runSeed() {
  loadDotEnvIfNeeded()

  const databaseUrl = process.env.DATABASE_URL?.trim()
  const adminEmail = process.env.INITIAL_ADMIN_EMAIL?.trim().toLowerCase()
  const adminPassword = process.env.INITIAL_ADMIN_PASSWORD
  const adminName = process.env.INITIAL_ADMIN_NAME?.trim() || 'Site Administrator'

  if (!databaseUrl) {
    throw new Error('DATABASE_URL is not set.')
  }
  if (!adminEmail || !adminPassword) {
    throw new Error(
      'INITIAL_ADMIN_EMAIL and INITIAL_ADMIN_PASSWORD must be set in environment variables to seed the admin account.',
    )
  }

  const connection = await mysql.createConnection(buildConnectionConfig(databaseUrl))

  try {
    // 1. Seed initial admin account (idempotent, hashed with bcrypt cost 12)
    const [existingAdmins] = await connection.execute(
      'SELECT id FROM admin_users WHERE email = ? LIMIT 1',
      [adminEmail],
    )
    let adminId
    if (existingAdmins.length === 0) {
      const passwordHash = await bcrypt.hash(adminPassword, 12)
      const [res] = await connection.execute(
        'INSERT INTO admin_users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
        [adminName, adminEmail, passwordHash, 'admin'],
      )
      adminId = res.insertId
      console.log(`Seeded initial admin user: ${adminEmail}`)
    } else {
      adminId = existingAdmins[0].id
      console.log(`Admin user already exists: ${adminEmail}`)
    }

    // 2. Seed existing static blog categories & posts from src/lib/blog.ts
    let blogPosts = []
    let blogCategories = []
    try {
      const mod = await import('../src/lib/blog.ts')
      blogPosts = mod.blogPosts || []
      blogCategories = (mod.blogCategories || []).filter((c) => c !== 'All')
    } catch {
      console.warn('Could not load src/lib/blog.ts automatically; run with Node 22+ to seed blog posts.')
    }

    const categoryMap = new Map()
    for (const catName of blogCategories) {
      const catSlug = slugify(catName)
      await connection.execute(
        'INSERT IGNORE INTO blog_categories (name, slug, description) VALUES (?, ?, ?)',
        [catName, catSlug, `${catName} articles and practical gold valuation guides.`],
      )
      const [rows] = await connection.execute(
        'SELECT id FROM blog_categories WHERE slug = ? LIMIT 1',
        [catSlug],
      )
      if (rows[0]) categoryMap.set(catName, rows[0].id)
    }

    for (const post of blogPosts) {
      const [existingPost] = await connection.execute(
        'SELECT id FROM blogs WHERE slug = ? LIMIT 1',
        [post.slug],
      )
      if (existingPost.length > 0) continue

      const contentHtml = sectionsToHtml(post.sections || [])
      const [insertRes] = await connection.execute(
        `INSERT INTO blogs (
          title, slug, excerpt, content_html, category_id,
          author_name, author_role, author_bio,
          featured_image_url, featured_image_alt,
          status, featured, read_time, published_at,
          meta_title, meta_description, focus_keyword, canonical_url,
          og_title, og_description, og_image,
          twitter_title, twitter_description,
          robots_index, robots_follow,
          key_takeaways_json, faqs_json, created_by
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'published', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 1, ?, ?, ?)`,
        [
          post.title,
          post.slug,
          post.excerpt,
          contentHtml,
          categoryMap.get(post.category) ?? null,
          post.author,
          post.authorRole,
          post.authorBio,
          post.image,
          post.imageAlt,
          post.featured ? 1 : 0,
          post.readTime,
          `${post.publishedAt} 09:00:00`,
          post.title,
          post.excerpt,
          post.tags?.[0] || post.category,
          `https://goldscalculator.us.com/blog/category/${post.slug}/`,
          post.title,
          post.excerpt,
          post.image,
          post.title,
          post.excerpt,
          JSON.stringify(post.keyTakeaways || []),
          JSON.stringify(post.faqs || []),
          adminId,
        ],
      )
      const blogId = insertRes.insertId

      for (const tagName of post.tags || []) {
        const tagSlug = slugify(tagName)
        await connection.execute(
          'INSERT IGNORE INTO blog_tags (name, slug) VALUES (?, ?)',
          [tagName, tagSlug],
        )
        const [tagRows] = await connection.execute(
          'SELECT id FROM blog_tags WHERE slug = ? LIMIT 1',
          [tagSlug],
        )
        if (tagRows[0]) {
          await connection.execute(
            'INSERT IGNORE INTO blog_tag_map (blog_id, tag_id) VALUES (?, ?)',
            [blogId, tagRows[0].id],
          )
        }
      }
      console.log(`Seeded blog post: ${post.slug}`)
    }

    // 3. Seed CMS pages & default SEO entries
    for (const p of defaultPages) {
      await connection.execute(
        `INSERT IGNORE INTO cms_pages (
          page_key, title, route_path, hero_label, hero_heading, hero_description, sections_json, status, updated_by
        ) VALUES (?, ?, ?, ?, ?, ?, ?, 'published', ?)`,
        [
          p.page_key,
          p.title,
          p.route_path,
          p.hero_label,
          p.hero_heading,
          p.hero_description,
          JSON.stringify([]),
          adminId,
        ],
      )
      await connection.execute(
        `INSERT IGNORE INTO page_seo (
          entity_type, entity_key, meta_title, meta_description, canonical_url,
          og_title, og_description, og_image, robots_index, robots_follow,
          include_in_sitemap, sitemap_priority, sitemap_changefreq
        ) VALUES ('page', ?, ?, ?, ?, ?, ?, '/gold-bullion.webp', 1, 1, 1, ?, ?)`,
        [
          p.route_path,
          p.title,
          p.hero_description,
          `https://goldscalculator.us.com${p.route_path}`,
          p.title,
          p.hero_description,
          p.priority,
          p.changefreq,
        ],
      )
    }

    // 4. Seed existing public media items
    for (const m of staticPublicMedia) {
      const fullPath = path.join(process.cwd(), 'public', m.filename)
      const sizeBytes = fs.existsSync(fullPath) ? fs.statSync(fullPath).size : 0
      await connection.execute(
        `INSERT IGNORE INTO media_assets (
          filename, original_name, mime_type, size_bytes, alt_text, caption, storage_path, url, uploaded_by
        ) VALUES (?, ?, ?, ?, ?, '', ?, ?, ?)`,
        [m.filename, m.original_name, m.mime_type, sizeBytes, m.alt_text, `public/${m.filename}`, m.url, adminId],
      )
    }

    // 5. Seed site settings (INSERT IGNORE preserves any edits already saved in admin)
    for (const [key, value] of Object.entries(defaultSettings)) {
      await connection.execute(
        'INSERT IGNORE INTO site_settings (setting_key, setting_value) VALUES (?, ?)',
        [key, value],
      )
    }

    await connection.execute(
      `INSERT INTO activity_logs (user_id, user_email, action, entity_type, entity_id, summary)
       VALUES (?, ?, 'seed', 'system', 'initial', 'Initial database seed executed successfully.')`,
      [adminId, adminEmail],
    )

    console.log('Seed completed successfully.')
  } finally {
    await connection.end()
  }
}

runSeed().catch((err) => {
  const message =
    err instanceof Error
      ? err.message.replace(/mysql2?:\/\/[^\s'"]+/gi, 'mysql://[redacted]')
      : 'Seed failed'
  console.error('Seed error:', message)
  process.exit(1)
})

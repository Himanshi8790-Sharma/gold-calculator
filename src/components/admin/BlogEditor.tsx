'use client'

import dynamic from 'next/dynamic'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState, type FormEvent } from 'react'
import { ArrowLeft, Image as ImageIcon, Plus, Save, Trash2 } from 'lucide-react'
import {
  AdminCard,
  AdminPageHeading,
  FeedbackBanner,
  adminGoldBtnCls,
  adminInputCls,
  adminLabelCls,
  adminSecondaryBtnCls,
  adminTextareaCls,
} from './AdminUiPrimitives'
import MediaPickerModal from './MediaPickerModal'

const CKEditorField = dynamic(() => import('./CKEditorField'), {
  ssr: false,
  loading: () => (
    <div className="flex min-h-[320px] items-center justify-center rounded-xl border border-line bg-cream/60 text-sm text-muted">
      Loading CKEditor 5…
    </div>
  ),
})

interface CategoryOption {
  id: number
  name: string
}

interface BlogFormValues {
  title: string
  slug: string
  excerpt: string
  contentHtml: string
  categoryId: number | null
  tagsInput: string
  authorName: string
  authorRole: string
  authorBio: string
  featuredImageUrl: string
  featuredImageAlt: string
  status: 'draft' | 'scheduled' | 'published'
  featured: boolean
  readTime: string
  scheduledAt: string
  metaTitle: string
  metaDescription: string
  focusKeyword: string
  canonicalUrl: string
  ogTitle: string
  ogDescription: string
  ogImage: string
  twitterTitle: string
  twitterDescription: string
  robotsIndex: boolean
  robotsFollow: boolean
  schemaJson: string
  keyTakeawaysText: string
  faqs: Array<{ question: string; answer: string }>
}

const emptyValues: BlogFormValues = {
  title: '',
  slug: '',
  excerpt: '',
  contentHtml: '',
  categoryId: null,
  tagsInput: '',
  authorName: 'GoldCalculator Editorial',
  authorRole: 'Precious Metals Research Team',
  authorBio:
    'We publish clear, math-first guides on gold purity, spot pricing, weight conversions, and buying or selling gold transparently in the United States.',
  featuredImageUrl: '',
  featuredImageAlt: '',
  status: 'draft',
  featured: false,
  readTime: '5 min read',
  scheduledAt: '',
  metaTitle: '',
  metaDescription: '',
  focusKeyword: '',
  canonicalUrl: '',
  ogTitle: '',
  ogDescription: '',
  ogImage: '',
  twitterTitle: '',
  twitterDescription: '',
  robotsIndex: true,
  robotsFollow: true,
  schemaJson: '',
  keyTakeawaysText: '',
  faqs: [],
}

function makeSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export default function BlogEditor({ blogId }: { blogId?: number }) {
  const router = useRouter()
  const isEdit = typeof blogId === 'number' && blogId > 0
  const [form, setForm] = useState<BlogFormValues>(emptyValues)
  const [categories, setCategories] = useState<CategoryOption[]>([])
  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)
  const [mediaTarget, setMediaTarget] = useState<'featured' | 'og' | null>(null)
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; message: string } | null>(null)

  useEffect(() => {
    fetch('/api/admin/categories')
      .then((r) => r.json())
      .then((d) => setCategories(d.items || []))
      .catch(() => null)
  }, [])

  useEffect(() => {
    if (!isEdit) return
    setLoading(true)
    fetch(`/api/admin/blogs/${blogId}`)
      .then(async (r) => {
        const d = await r.json()
        if (!r.ok) throw new Error(d.error || 'Failed to load blog.')
        const b = d.item
        setForm({
          title: b.title || '',
          slug: b.slug || '',
          excerpt: b.excerpt || '',
          contentHtml: b.contentHtml || '',
          categoryId: b.categoryId ?? null,
          tagsInput: (b.tags || []).join(', '),
          authorName: b.authorName || 'GoldCalculator Editorial',
          authorRole: b.authorRole || '',
          authorBio: b.authorBio || '',
          featuredImageUrl: b.featuredImageUrl || '',
          featuredImageAlt: b.featuredImageAlt || '',
          status: b.status || 'draft',
          featured: Boolean(b.featured),
          readTime: b.readTime || '5 min read',
          scheduledAt: b.scheduledAt ? b.scheduledAt.slice(0, 16) : '',
          metaTitle: b.metaTitle || '',
          metaDescription: b.metaDescription || '',
          focusKeyword: b.focusKeyword || '',
          canonicalUrl: b.canonicalUrl || '',
          ogTitle: b.ogTitle || '',
          ogDescription: b.ogDescription || '',
          ogImage: b.ogImage || '',
          twitterTitle: b.twitterTitle || '',
          twitterDescription: b.twitterDescription || '',
          robotsIndex: b.robotsIndex !== false,
          robotsFollow: b.robotsFollow !== false,
          schemaJson: b.schemaJson || '',
          keyTakeawaysText: (b.keyTakeaways || []).join('\n'),
          faqs: Array.isArray(b.faqs) ? b.faqs : [],
        })
      })
      .catch((err) =>
        setFeedback({ kind: 'error', message: err instanceof Error ? err.message : 'Error loading blog.' }),
      )
      .finally(() => setLoading(false))
  }, [blogId, isEdit])

  const update = <K extends keyof BlogFormValues>(key: K, value: BlogFormValues[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }))

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    setFeedback(null)

    const payload = {
      title: form.title,
      slug: form.slug || makeSlug(form.title),
      excerpt: form.excerpt,
      contentHtml: form.contentHtml,
      categoryId: form.categoryId,
      tags: form.tagsInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      authorName: form.authorName,
      authorRole: form.authorRole,
      authorBio: form.authorBio,
      featuredImageUrl: form.featuredImageUrl,
      featuredImageAlt: form.featuredImageAlt,
      status: form.status,
      featured: form.featured,
      readTime: form.readTime,
      scheduledAt: form.status === 'scheduled' && form.scheduledAt ? form.scheduledAt : null,
      metaTitle: form.metaTitle,
      metaDescription: form.metaDescription,
      focusKeyword: form.focusKeyword,
      canonicalUrl: form.canonicalUrl,
      ogTitle: form.ogTitle,
      ogDescription: form.ogDescription,
      ogImage: form.ogImage,
      twitterTitle: form.twitterTitle,
      twitterDescription: form.twitterDescription,
      robotsIndex: form.robotsIndex,
      robotsFollow: form.robotsFollow,
      schemaJson: form.schemaJson,
      keyTakeaways: form.keyTakeawaysText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
      faqs: form.faqs.filter((f) => f.question.trim() && f.answer.trim()),
    }

    try {
      const res = await fetch(isEdit ? `/api/admin/blogs/${blogId}` : '/api/admin/blogs', {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setFeedback({ kind: 'error', message: data.error || 'Failed to save blog post.' })
        return
      }
      setFeedback({ kind: 'success', message: isEdit ? 'Blog updated successfully.' : 'Blog created successfully.' })
      if (!isEdit && data.id) {
        router.push(`/admin/blogs/${data.id}/`)
      }
    } catch {
      setFeedback({ kind: 'error', message: 'Network error while saving post.' })
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <p className="py-12 text-center text-sm text-muted">Loading blog editor…</p>
  }

  const effectiveSlug = form.slug || makeSlug(form.title) || 'your-article-slug'

  return (
    <form onSubmit={handleSubmit}>
      <AdminPageHeading
        title={isEdit ? 'Edit Blog Post' : 'Create Blog Post'}
        description={`Canonical URL preview: https://goldscalculator.us.com/blog/category/${effectiveSlug}/`}
        actions={
          <>
            <Link href="/admin/blogs/" className={adminSecondaryBtnCls}>
              <ArrowLeft className="size-4" /> Back
            </Link>
            <button type="submit" disabled={saving} className={adminGoldBtnCls}>
              <Save className="size-4" /> {saving ? 'Saving…' : 'Save Post'}
            </button>
          </>
        }
      />

      {feedback && (
        <FeedbackBanner
          kind={feedback.kind}
          message={feedback.message}
          onDismiss={() => setFeedback(null)}
        />
      )}

      <div className="grid gap-6 xl:grid-cols-[1.65fr_0.95fr]">
        {/* Left Main Editor */}
        <div className="space-y-6">
          <AdminCard className="space-y-4">
            <div>
              <label className={adminLabelCls}>Title *</label>
              <input
                required
                value={form.title}
                onChange={(e) => {
                  const title = e.target.value
                  setForm((prev) => ({
                    ...prev,
                    title,
                    slug: isEdit || prev.slug ? prev.slug : makeSlug(title),
                  }))
                }}
                placeholder="Enter blog headline"
                className={adminInputCls}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={adminLabelCls}>URL Slug *</label>
                <input
                  value={form.slug}
                  onChange={(e) => update('slug', makeSlug(e.target.value))}
                  placeholder="auto-generated-from-title"
                  className={adminInputCls}
                />
              </div>
              <div>
                <label className={adminLabelCls}>Read Time</label>
                <input
                  value={form.readTime}
                  onChange={(e) => update('readTime', e.target.value)}
                  placeholder="5 min read"
                  className={adminInputCls}
                />
              </div>
            </div>

            <div>
              <label className={adminLabelCls}>Excerpt *</label>
              <textarea
                required
                rows={3}
                value={form.excerpt}
                onChange={(e) => update('excerpt', e.target.value)}
                placeholder="Concise summary shown on cards and search results…"
                className={adminTextareaCls}
              />
            </div>

            <div>
              <label className={adminLabelCls}>Content (CKEditor 5) *</label>
              <CKEditorField
                value={form.contentHtml}
                onChange={(html) => update('contentHtml', html)}
              />
            </div>
          </AdminCard>

          {/* Key Takeaways & FAQs */}
          <AdminCard className="space-y-5">
            <div>
              <label className={adminLabelCls}>Key Takeaways (one per line)</label>
              <textarea
                rows={3}
                value={form.keyTakeawaysText}
                onChange={(e) => update('keyTakeawaysText', e.target.value)}
                placeholder="Karat measures pure gold out of 24 equal parts..."
                className={adminTextareaCls}
              />
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <label className={`${adminLabelCls} mb-0`}>Article FAQs (for FAQPage Schema)</label>
                <button
                  type="button"
                  onClick={() => update('faqs', [...form.faqs, { question: '', answer: '' }])}
                  className="inline-flex items-center gap-1 text-xs font-bold text-gold-dark hover:underline"
                >
                  <Plus className="size-3.5" /> Add FAQ
                </button>
              </div>
              <div className="space-y-3">
                {form.faqs.map((faq, idx) => (
                  <div key={idx} className="rounded-xl border border-line bg-cream/40 p-3 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-muted uppercase">
                        FAQ #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          update(
                            'faqs',
                            form.faqs.filter((_, i) => i !== idx),
                          )
                        }
                        className="text-red-600 hover:text-red-800"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                    <input
                      value={faq.question}
                      onChange={(e) => {
                        const next = [...form.faqs]
                        next[idx] = { ...next[idx], question: e.target.value }
                        update('faqs', next)
                      }}
                      placeholder="Question"
                      className={adminInputCls}
                    />
                    <textarea
                      rows={2}
                      value={faq.answer}
                      onChange={(e) => {
                        const next = [...form.faqs]
                        next[idx] = { ...next[idx], answer: e.target.value }
                        update('faqs', next)
                      }}
                      placeholder="Answer"
                      className={adminTextareaCls}
                    />
                  </div>
                ))}
              </div>
            </div>
          </AdminCard>

          {/* On-Page SEO Panel */}
          <AdminCard className="space-y-4">
            <h2 className="text-base font-extrabold text-navy">On-Page SEO &amp; Schema</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={adminLabelCls}>
                  Meta Title ({form.metaTitle.length}/60)
                </label>
                <input
                  value={form.metaTitle}
                  onChange={(e) => update('metaTitle', e.target.value)}
                  className={adminInputCls}
                />
              </div>
              <div>
                <label className={adminLabelCls}>Focus Keyword</label>
                <input
                  value={form.focusKeyword}
                  onChange={(e) => update('focusKeyword', e.target.value)}
                  placeholder="e.g. gold purity guide"
                  className={adminInputCls}
                />
              </div>
            </div>
            <div>
              <label className={adminLabelCls}>
                Meta Description ({form.metaDescription.length}/160)
              </label>
              <textarea
                rows={2}
                value={form.metaDescription}
                onChange={(e) => update('metaDescription', e.target.value)}
                className={adminTextareaCls}
              />
            </div>
            <div>
              <label className={adminLabelCls}>Canonical URL Override</label>
              <input
                value={form.canonicalUrl}
                onChange={(e) => update('canonicalUrl', e.target.value)}
                placeholder={`https://goldscalculator.us.com/blog/category/${effectiveSlug}/`}
                className={adminInputCls}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={adminLabelCls}>Open Graph Title</label>
                <input
                  value={form.ogTitle}
                  onChange={(e) => update('ogTitle', e.target.value)}
                  className={adminInputCls}
                />
              </div>
              <div>
                <label className={adminLabelCls}>Twitter Title</label>
                <input
                  value={form.twitterTitle}
                  onChange={(e) => update('twitterTitle', e.target.value)}
                  className={adminInputCls}
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-6 pt-1 text-sm font-semibold text-navy">
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.robotsIndex}
                  onChange={(e) => update('robotsIndex', e.target.checked)}
                />
                Allow Indexing (index)
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.robotsFollow}
                  onChange={(e) => update('robotsFollow', e.target.checked)}
                />
                Follow Links (follow)
              </label>
            </div>
            <div>
              <label className={adminLabelCls}>Custom JSON-LD Schema (optional)</label>
              <textarea
                rows={3}
                value={form.schemaJson}
                onChange={(e) => update('schemaJson', e.target.value)}
                placeholder='{"@context":"https://schema.org","@type":"Article"}'
                className={`${adminTextareaCls} font-mono text-xs`}
              />
            </div>
          </AdminCard>
        </div>

        {/* Right Sidebar Controls */}
        <div className="space-y-6">
          <AdminCard className="space-y-4">
            <h2 className="text-base font-extrabold text-navy">Publishing</h2>
            <div>
              <label className={adminLabelCls}>Status</label>
              <select
                value={form.status}
                onChange={(e) =>
                  update('status', e.target.value as 'draft' | 'scheduled' | 'published')
                }
                className={adminInputCls}
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="scheduled">Scheduled</option>
              </select>
            </div>
            {form.status === 'scheduled' && (
              <div>
                <label className={adminLabelCls}>Schedule Date &amp; Time</label>
                <input
                  type="datetime-local"
                  value={form.scheduledAt}
                  onChange={(e) => update('scheduledAt', e.target.value)}
                  className={adminInputCls}
                />
              </div>
            )}
            <label className="inline-flex items-center gap-2 text-sm font-semibold text-navy">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => update('featured', e.target.checked)}
              />
              Mark as Featured Guide
            </label>
          </AdminCard>

          <AdminCard className="space-y-4">
            <h2 className="text-base font-extrabold text-navy">Category &amp; Tags</h2>
            <div>
              <label className={adminLabelCls}>Category</label>
              <select
                value={form.categoryId ?? ''}
                onChange={(e) =>
                  update('categoryId', e.target.value ? Number(e.target.value) : null)
                }
                className={adminInputCls}
              >
                <option value="">Select category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={adminLabelCls}>Tags (comma-separated)</label>
              <input
                value={form.tagsInput}
                onChange={(e) => update('tagsInput', e.target.value)}
                placeholder="Gold Purity, 24K Gold, US Mint"
                className={adminInputCls}
              />
            </div>
          </AdminCard>

          <AdminCard className="space-y-4">
            <div>
              <h2 className="text-base font-extrabold text-navy">Featured Image</h2>
              <p className="mt-0.5 text-[11px] text-muted">
                Recommended: 1200 × 675 px WebP (16:9 ratio — displays full without cropping)
              </p>
            </div>
            {form.featuredImageUrl && (
              <div className="aspect-video w-full overflow-hidden rounded-xl border border-line bg-cream/40">
                <img
                  src={form.featuredImageUrl}
                  width={1200}
                  height={675}
                  alt={form.featuredImageAlt || 'Featured preview'}
                  className="block size-full object-contain object-center"
                />
              </div>
            )}
            <div className="flex gap-2">
              <input
                value={form.featuredImageUrl}
                onChange={(e) => update('featuredImageUrl', e.target.value)}
                placeholder="/gold-purity-rings.jpg"
                className={adminInputCls}
              />
              <button
                type="button"
                onClick={() => setMediaTarget('featured')}
                className={adminSecondaryBtnCls}
              >
                <ImageIcon className="size-4" />
              </button>
            </div>
            <div>
              <label className={adminLabelCls}>Image Alt Text</label>
              <input
                value={form.featuredImageAlt}
                onChange={(e) => update('featuredImageAlt', e.target.value)}
                placeholder="Descriptive alt text for SEO"
                className={adminInputCls}
              />
            </div>
          </AdminCard>

          <AdminCard className="space-y-3">
            <h2 className="text-base font-extrabold text-navy">Author Details</h2>
            <div>
              <label className={adminLabelCls}>Author Name</label>
              <input
                value={form.authorName}
                onChange={(e) => update('authorName', e.target.value)}
                className={adminInputCls}
              />
            </div>
            <div>
              <label className={adminLabelCls}>Author Role</label>
              <input
                value={form.authorRole}
                onChange={(e) => update('authorRole', e.target.value)}
                className={adminInputCls}
              />
            </div>
            <div>
              <label className={adminLabelCls}>Author Bio</label>
              <textarea
                rows={2}
                value={form.authorBio}
                onChange={(e) => update('authorBio', e.target.value)}
                className={adminTextareaCls}
              />
            </div>
          </AdminCard>
        </div>
      </div>

      <MediaPickerModal
        open={mediaTarget !== null}
        onClose={() => setMediaTarget(null)}
        onSelect={({ url, altText }) => {
          if (mediaTarget === 'featured') {
            update('featuredImageUrl', url)
            if (!form.featuredImageAlt && altText) update('featuredImageAlt', altText)
          } else if (mediaTarget === 'og') {
            update('ogImage', url)
          }
        }}
      />
    </form>
  )
}

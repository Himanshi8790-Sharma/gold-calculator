'use client'

import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'
import { ExternalLink, FolderPlus, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import {
  AdminCard,
  AdminPageHeading,
  FeedbackBanner,
  StatusBadge,
  adminDangerBtnCls,
  adminGoldBtnCls,
  adminInputCls,
  adminLabelCls,
  adminPrimaryBtnCls,
  adminSecondaryBtnCls,
} from './AdminUiPrimitives'

interface BlogItem {
  id: number
  title: string
  slug: string
  categoryName: string | null
  status: string
  featured: boolean
  updatedAt: string
}

interface CategoryItem {
  id: number
  name: string
  slug: string
  description: string
  blogCount: number
}

export default function BlogsManager() {
  const [blogs, setBlogs] = useState<BlogItem[]>([])
  const [categories, setCategories] = useState<CategoryItem[]>([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; message: string } | null>(null)

  // Category quick form
  const [catName, setCatName] = useState('')
  const [catDesc, setCatDesc] = useState('')
  const [showCatPanel, setShowCatPanel] = useState(false)

  const loadCategories = useCallback(async () => {
    const res = await fetch('/api/admin/categories')
    const data = await res.json().catch(() => ({}))
    if (res.ok) setCategories(data.items || [])
  }, [])

  const loadBlogs = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ page: String(page), limit: '10' })
      if (search.trim()) params.set('search', search.trim())
      if (statusFilter) params.set('status', statusFilter)
      if (categoryFilter) params.set('categoryId', categoryFilter)
      const res = await fetch(`/api/admin/blogs?${params.toString()}`)
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Failed to load blogs.')
      setBlogs(data.items || [])
      setTotalPages(data.pagination?.totalPages || 1)
      setTotal(data.pagination?.total || 0)
    } catch (err) {
      setFeedback({
        kind: 'error',
        message: err instanceof Error ? err.message : 'Failed to load blogs.',
      })
    } finally {
      setLoading(false)
    }
  }, [page, search, statusFilter, categoryFilter])

  useEffect(() => {
    loadCategories()
  }, [loadCategories])

  useEffect(() => {
    loadBlogs()
  }, [loadBlogs])

  async function handleDelete(blog: BlogItem) {
    if (!window.confirm(`Delete "${blog.title}"? This action cannot be undone.`)) return
    const res = await fetch(`/api/admin/blogs/${blog.id}`, { method: 'DELETE' })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      setFeedback({ kind: 'error', message: data.error || 'Delete failed.' })
      return
    }
    setFeedback({ kind: 'success', message: `Deleted "${blog.title}".` })
    loadBlogs()
  }

  async function handleCreateCategory() {
    if (!catName.trim()) return
    const res = await fetch('/api/admin/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: catName.trim(), description: catDesc.trim() }),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      setFeedback({ kind: 'error', message: data.error || 'Could not create category.' })
      return
    }
    setCatName('')
    setCatDesc('')
    setFeedback({ kind: 'success', message: 'Category created successfully.' })
    loadCategories()
  }

  async function handleDeleteCategory(cat: CategoryItem) {
    if (!window.confirm(`Delete category "${cat.name}"?`)) return
    const res = await fetch(`/api/admin/categories/${cat.id}`, { method: 'DELETE' })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      setFeedback({ kind: 'error', message: data.error || 'Could not delete category.' })
      return
    }
    setFeedback({ kind: 'success', message: `Deleted category "${cat.name}".` })
    loadCategories()
  }

  return (
    <>
      <AdminPageHeading
        title="Blog Management"
        description="Create, edit, schedule, publish, and optimize articles with CKEditor 5."
        actions={
          <>
            <button
              type="button"
              onClick={() => setShowCatPanel((p) => !p)}
              className={adminSecondaryBtnCls}
            >
              <FolderPlus className="size-4 text-gold-dark" />
              Categories ({categories.length})
            </button>
            <Link href="/admin/blogs/new/" className={adminGoldBtnCls}>
              <Plus className="size-4" />
              New Blog Post
            </Link>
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

      {showCatPanel && (
        <AdminCard className="mb-6">
          <h2 className="mb-4 text-base font-extrabold text-navy">Manage Categories</h2>
          <div className="grid gap-3 sm:grid-cols-[1fr_1.4fr_auto] sm:items-end">
            <div>
              <label className={adminLabelCls}>Category Name</label>
              <input
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                placeholder="e.g. Gold Coins"
                className={adminInputCls}
              />
            </div>
            <div>
              <label className={adminLabelCls}>Description</label>
              <input
                value={catDesc}
                onChange={(e) => setCatDesc(e.target.value)}
                placeholder="Optional short description"
                className={adminInputCls}
              />
            </div>
            <button type="button" onClick={handleCreateCategory} className={adminPrimaryBtnCls}>
              Add Category
            </button>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {categories.map((cat) => (
              <span
                key={cat.id}
                className="inline-flex items-center gap-2 rounded-full border border-gold-border bg-cream px-3 py-1 text-xs font-semibold text-navy"
              >
                {cat.name} <span className="text-muted">({cat.blogCount})</span>
                <button
                  type="button"
                  onClick={() => handleDeleteCategory(cat)}
                  className="text-red-600 hover:text-red-800"
                  aria-label={`Delete ${cat.name}`}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </AdminCard>
      )}

      <AdminCard>
        <div className="mb-4 grid gap-3 md:grid-cols-[1.6fr_1fr_1fr]">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(1)
              }}
              placeholder="Search blogs by title, slug, or excerpt…"
              className={`${adminInputCls} pl-9`}
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value)
              setPage(1)
            }}
            className={adminInputCls}
          >
            <option value="">All Statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="scheduled">Scheduled</option>
          </select>
          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value)
              setPage(1)
            }}
            className={adminInputCls}
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <p className="py-12 text-center text-sm text-muted">Loading blog posts…</p>
        ) : blogs.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm font-semibold text-navy">No matching blog posts found.</p>
            <Link href="/admin/blogs/new/" className={`${adminGoldBtnCls} mt-4`}>
              <Plus className="size-4" /> Create Your First Post
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-line text-[11px] font-bold tracking-[0.06em] text-muted uppercase">
                  <th className="pb-3 pr-4">Article</th>
                  <th className="pb-3 pr-4">Category</th>
                  <th className="pb-3 pr-4">Status</th>
                  <th className="pb-3 pr-4">Updated</th>
                  <th className="pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {blogs.map((blog) => (
                  <tr key={blog.id} className="hover:bg-cream/40">
                    <td className="py-3.5 pr-4">
                      <p className="font-bold text-navy">{blog.title}</p>
                      <p className="mt-0.5 text-xs text-muted">/blog/category/{blog.slug}/</p>
                    </td>
                    <td className="py-3.5 pr-4 text-xs font-semibold text-muted">
                      {blog.categoryName || 'Uncategorized'}
                    </td>
                    <td className="py-3.5 pr-4">
                      <StatusBadge status={blog.status} />
                    </td>
                    <td className="py-3.5 pr-4 text-xs text-muted tabular-nums">
                      {new Date(blog.updatedAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        {blog.status === 'published' && (
                          <Link
                            href={`/blog/category/${blog.slug}/`}
                            target="_blank"
                            className="inline-flex min-h-9 items-center rounded-lg border border-line px-2.5 text-xs font-semibold text-muted hover:border-gold hover:text-navy"
                            title="View live post"
                          >
                            <ExternalLink className="size-3.5" />
                          </Link>
                        )}
                        <Link
                          href={`/admin/blogs/${blog.id}/`}
                          className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-gold-border bg-white px-3 text-xs font-bold text-navy hover:border-gold hover:bg-gold-tint"
                        >
                          <Pencil className="size-3.5" /> Edit
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(blog)}
                          className={adminDangerBtnCls}
                        >
                          <Trash2 className="size-3.5" /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4 text-xs text-muted">
          <span className="tabular-nums">
            Showing {blogs.length} of {total} posts (Page {page} of {totalPages})
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="rounded-lg border border-line px-3 py-1.5 font-semibold text-navy hover:border-gold disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-lg border border-line px-3 py-1.5 font-semibold text-navy hover:border-gold disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </AdminCard>
    </>
  )
}

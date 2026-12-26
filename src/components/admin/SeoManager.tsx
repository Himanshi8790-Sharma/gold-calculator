'use client'

import { useCallback, useEffect, useState } from 'react'
import { ChevronDown, ChevronUp, ExternalLink, Image as ImageIcon, Plus, Save, Trash2 } from 'lucide-react'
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

interface SchemaItem {
  id: string
  name: string
  json: string
}

interface SeoRecord {
  id?: number
  entityType: 'page' | 'blog'
  entityKey: string
  metaTitle: string
  metaDescription: string
  focusKeyword: string
  canonicalUrl: string
  ogTitle: string
  ogDescription: string
  ogImage: string
  twitterTitle: string
  twitterDescription: string
  imageAlt: string
  robotsIndex: boolean
  robotsFollow: boolean
  includeInSitemap: boolean
  sitemapPriority: number
  sitemapChangefreq: string
  schemaJson: string
}

const SCHEMA_TEMPLATES = [
  'WebApplication',
  'FAQPage',
  'HowTo',
  'Article',
  'BlogPosting',
  'AboutPage',
  'ContactPage',
  'CollectionPage',
  'Organization',
] as const

function parseSchemaList(raw: string): SchemaItem[] {
  if (!raw || !raw.trim()) return []
  try {
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed)) {
      return parsed.map((item, idx) => ({
        id: String(item?.id || `schema-${idx}-${Date.now()}`),
        name: String(item?.name || `Schema ${idx + 1}`),
        json: typeof item?.json === 'string' ? item.json : JSON.stringify(item, null, 2),
      }))
    }
    if (parsed && typeof parsed === 'object') {
      const detected = parsed['@type']
        ? Array.isArray(parsed['@type'])
          ? parsed['@type'].join(', ')
          : String(parsed['@type'])
        : 'Custom Schema'
      return [{ id: `schema-0`, name: detected, json: JSON.stringify(parsed, null, 2) }]
    }
  } catch {
    return [{ id: 'schema-raw', name: 'Raw Schema', json: raw }]
  }
  return []
}

function validateSchemaJson(raw: string): { valid: boolean; parsed?: Record<string, unknown>; error?: string } {
  let cleaned = raw.trim()
  if (!cleaned) return { valid: false, error: 'Empty JSON' }
  const scriptMatch = cleaned.match(
    /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/i,
  )
  if (scriptMatch?.[1]) cleaned = scriptMatch[1].trim()
  try {
    const parsed = JSON.parse(cleaned)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { valid: false, error: 'Must be a JSON object.' }
    }
    return { valid: true, parsed: parsed as Record<string, unknown> }
  } catch (err) {
    return { valid: false, error: err instanceof Error ? err.message : 'Invalid JSON' }
  }
}

function meterColor(len: number, max: number): string {
  if (len === 0) return 'text-muted'
  return len <= max ? 'text-emerald-700' : 'text-amber-700'
}

export default function SeoManager() {
  const [records, setRecords] = useState<SeoRecord[]>([])
  const [selected, setSelected] = useState<SeoRecord | null>(null)
  const [schemas, setSchemas] = useState<SchemaItem[]>([])
  const [expandedSchemaId, setExpandedSchemaId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [pickerOpen, setPickerOpen] = useState(false)
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; message: string } | null>(null)

  const loadSeo = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/seo')
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Failed to load SEO records.')
      const list = (data.items || []) as SeoRecord[]
      setRecords(list)
      setSelected((prev) => {
        const next = prev
          ? list.find((r) => r.entityType === prev.entityType && r.entityKey === prev.entityKey) ||
            list[0] ||
            null
          : list[0] || null
        if (next) setSchemas(parseSchemaList(next.schemaJson))
        return next
      })
    } catch (err) {
      setFeedback({ kind: 'error', message: err instanceof Error ? err.message : 'Error loading SEO data.' })
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadSeo()
  }, [loadSeo])

  function selectRecord(r: SeoRecord) {
    setSelected({ ...r })
    setSchemas(parseSchemaList(r.schemaJson))
    setExpandedSchemaId(null)
  }

  function addSchema(templateType: string) {
    if (!selected) return
    const url = selected.canonicalUrl || `https://goldscalculator.us.com${selected.entityKey}`
    const name = selected.metaTitle || 'GoldCalculator.us.com'
    const desc = selected.metaDescription || ''

    let obj: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': templateType,
      name,
      description: desc,
      url,
    }
    if (templateType === 'FAQPage') {
      obj = {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: 'Sample question?',
            acceptedAnswer: { '@type': 'Answer', text: 'Sample answer here.' },
          },
        ],
      }
    } else if (templateType === 'WebApplication') {
      obj = {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name,
        description: desc,
        url,
        applicationCategory: 'FinanceApplication',
        operatingSystem: 'Any',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      }
    } else if (templateType === 'HowTo') {
      obj = {
        '@context': 'https://schema.org',
        '@type': 'HowTo',
        name,
        description: desc,
        step: [
          { '@type': 'HowToStep', position: 1, name: 'Step 1', text: 'Enter gold weight and purity.' },
        ],
      }
    }

    const newItem: SchemaItem = {
      id: `schema-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: templateType,
      json: JSON.stringify(obj, null, 2),
    }
    setSchemas((prev) => [...prev, newItem])
    setExpandedSchemaId(newItem.id)
  }

  async function handleSave() {
    if (!selected) return
    // Validate all schema items before saving
    const cleanedSchemas: SchemaItem[] = []
    for (let i = 0; i < schemas.length; i++) {
      const check = validateSchemaJson(schemas[i].json)
      if (!check.valid || !check.parsed) {
        setExpandedSchemaId(schemas[i].id)
        setFeedback({
          kind: 'error',
          message: `Schema #${i + 1} (${schemas[i].name}) has invalid JSON: ${check.error}`,
        })
        return
      }
      cleanedSchemas.push({
        id: schemas[i].id,
        name: schemas[i].name.trim() || String(check.parsed['@type'] || `Schema ${i + 1}`),
        json: JSON.stringify(check.parsed, null, 2),
      })
    }

    setSaving(true)
    setFeedback(null)
    try {
      const res = await fetch('/api/admin/seo', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...selected,
          schemaJson: cleanedSchemas.length > 0 ? JSON.stringify(cleanedSchemas) : '',
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Failed to save SEO settings.')
      setFeedback({ kind: 'success', message: `Saved SEO & ${cleanedSchemas.length} schema block(s) for ${selected.entityKey}.` })
      loadSeo()
    } catch (err) {
      setFeedback({ kind: 'error', message: err instanceof Error ? err.message : 'Save failed.' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <AdminPageHeading
        title="On-Page SEO & Multi-Schema"
        description="Manage meta titles, descriptions, focus keywords, canonical URLs, Open Graph, Twitter Cards, robots directives, XML sitemap priority, and multiple JSON-LD schemas."
        actions={
          <a href="/sitemap.xml" target="_blank" rel="noopener noreferrer" className={adminSecondaryBtnCls}>
            View XML Sitemap <ExternalLink className="size-4" />
          </a>
        }
      />

      {feedback && (
        <FeedbackBanner kind={feedback.kind} message={feedback.message} onDismiss={() => setFeedback(null)} />
      )}

      {loading ? (
        <p className="py-12 text-center text-sm text-muted">Loading SEO records…</p>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[290px_1fr]">
          <AdminCard className="p-3 sm:p-4">
            <h2 className="mb-3 px-2 text-xs font-bold tracking-[0.08em] text-muted uppercase">
              Pages &amp; Entities ({records.length})
            </h2>
            <ul className="space-y-1">
              {records.map((r) => {
                const active =
                  selected?.entityType === r.entityType && selected?.entityKey === r.entityKey
                return (
                  <li key={`${r.entityType}-${r.entityKey}`}>
                    <button
                      type="button"
                      onClick={() => selectRecord(r)}
                      className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition-colors ${
                        active ? 'bg-navy text-white' : 'text-navy hover:bg-cream'
                      }`}
                    >
                      <span className="truncate font-mono">{r.entityKey}</span>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                          r.robotsIndex
                            ? active
                              ? 'bg-gold text-navy-deep'
                              : 'bg-emerald-50 text-emerald-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {r.robotsIndex ? 'index' : 'noindex'}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </AdminCard>

          {selected && (
            <AdminCard className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
                <div>
                  <p className="text-[11px] font-bold tracking-[0.08em] text-gold-dark uppercase">
                    {selected.entityType} SEO
                  </p>
                  <h2 className="font-mono text-lg font-extrabold text-navy">{selected.entityKey}</h2>
                </div>
                <button type="button" onClick={handleSave} disabled={saving} className={adminGoldBtnCls}>
                  <Save className="size-4" /> {saving ? 'Saving…' : 'Save SEO & Schemas'}
                </button>
              </div>

              {/* SERP & Social Preview */}
              <div className="grid gap-4 lg:grid-cols-2">
                <div className="rounded-xl border border-line bg-cream/60 p-4">
                  <p className="mb-1 text-[10px] font-bold tracking-[0.1em] text-muted uppercase">
                    Google Search Preview
                  </p>
                  <p className="truncate text-xs text-emerald-700">
                    {selected.canonicalUrl || `https://goldscalculator.us.com${selected.entityKey}`}
                  </p>
                  <p className="mt-0.5 truncate text-base font-bold text-[#1a0dab]">
                    {selected.metaTitle || 'Meta title preview'}
                  </p>
                  <p className="mt-0.5 line-clamp-2 text-xs text-[#4d5156]">
                    {selected.metaDescription || 'Meta description preview will appear here.'}
                  </p>
                </div>

                <div className="overflow-hidden rounded-xl border border-line bg-white">
                  <p className="border-b border-line bg-cream/60 px-3 py-1.5 text-[10px] font-bold tracking-[0.1em] text-muted uppercase">
                    Social Card Preview
                  </p>
                  <div className="flex gap-3 p-3">
                    {selected.ogImage && (
                      <img
                        src={selected.ogImage}
                        alt={selected.imageAlt || 'Social preview'}
                        className="size-16 shrink-0 rounded-lg border border-line object-cover"
                      />
                    )}
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold text-muted uppercase">GOLDSCALCULATOR.US.COM</p>
                      <p className="truncate text-sm font-bold text-navy">
                        {selected.ogTitle || selected.metaTitle || 'Social Title'}
                      </p>
                      <p className="line-clamp-2 text-xs text-muted">
                        {selected.ogDescription || selected.metaDescription || 'Social summary'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label className={`${adminLabelCls} mb-0`}>Meta Title</label>
                    <span className={`text-[11px] font-bold ${meterColor(selected.metaTitle.length, 60)}`}>
                      {selected.metaTitle.length}/60
                    </span>
                  </div>
                  <input
                    value={selected.metaTitle}
                    onChange={(e) => setSelected({ ...selected, metaTitle: e.target.value })}
                    className={adminInputCls}
                  />
                </div>
                <div>
                  <label className={adminLabelCls}>Focus Keyword</label>
                  <input
                    value={selected.focusKeyword}
                    onChange={(e) => setSelected({ ...selected, focusKeyword: e.target.value })}
                    className={adminInputCls}
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className={`${adminLabelCls} mb-0`}>Meta Description</label>
                  <span className={`text-[11px] font-bold ${meterColor(selected.metaDescription.length, 160)}`}>
                    {selected.metaDescription.length}/160
                  </span>
                </div>
                <textarea
                  rows={2}
                  value={selected.metaDescription}
                  onChange={(e) => setSelected({ ...selected, metaDescription: e.target.value })}
                  className={adminTextareaCls}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={adminLabelCls}>Canonical URL</label>
                  <input
                    value={selected.canonicalUrl}
                    onChange={(e) => setSelected({ ...selected, canonicalUrl: e.target.value })}
                    className={adminInputCls}
                  />
                </div>
                <div>
                  <label className={adminLabelCls}>Default Image Alt Text</label>
                  <input
                    value={selected.imageAlt}
                    onChange={(e) => setSelected({ ...selected, imageAlt: e.target.value })}
                    className={adminInputCls}
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={adminLabelCls}>OG Title</label>
                  <input
                    value={selected.ogTitle}
                    onChange={(e) => setSelected({ ...selected, ogTitle: e.target.value })}
                    className={adminInputCls}
                  />
                </div>
                <div>
                  <label className={adminLabelCls}>Twitter Title</label>
                  <input
                    value={selected.twitterTitle}
                    onChange={(e) => setSelected({ ...selected, twitterTitle: e.target.value })}
                    className={adminInputCls}
                  />
                </div>
              </div>

              <div>
                <label className={adminLabelCls}>OG / Social Image</label>
                <div className="flex gap-2">
                  <input
                    value={selected.ogImage}
                    onChange={(e) => setSelected({ ...selected, ogImage: e.target.value })}
                    className={adminInputCls}
                  />
                  <button type="button" onClick={() => setPickerOpen(true)} className={adminSecondaryBtnCls}>
                    <ImageIcon className="size-4" />
                  </button>
                </div>
              </div>

              <div className="grid gap-4 rounded-xl border border-line bg-cream/40 p-4 sm:grid-cols-3">
                <label className="inline-flex items-center gap-2 text-sm font-semibold text-navy">
                  <input
                    type="checkbox"
                    checked={selected.robotsIndex}
                    onChange={(e) => setSelected({ ...selected, robotsIndex: e.target.checked })}
                  />
                  Robots: index
                </label>
                <label className="inline-flex items-center gap-2 text-sm font-semibold text-navy">
                  <input
                    type="checkbox"
                    checked={selected.robotsFollow}
                    onChange={(e) => setSelected({ ...selected, robotsFollow: e.target.checked })}
                  />
                  Robots: follow
                </label>
                <label className="inline-flex items-center gap-2 text-sm font-semibold text-navy">
                  <input
                    type="checkbox"
                    checked={selected.includeInSitemap}
                    onChange={(e) => setSelected({ ...selected, includeInSitemap: e.target.checked })}
                  />
                  Include in sitemap.xml
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={adminLabelCls}>Sitemap Priority (0.1 – 1.0)</label>
                  <input
                    type="number"
                    min="0.1"
                    max="1.0"
                    step="0.1"
                    value={selected.sitemapPriority}
                    onChange={(e) =>
                      setSelected({ ...selected, sitemapPriority: Number(e.target.value) || 0.7 })
                    }
                    className={adminInputCls}
                  />
                </div>
                <div>
                  <label className={adminLabelCls}>Sitemap Change Frequency</label>
                  <select
                    value={selected.sitemapChangefreq}
                    onChange={(e) => setSelected({ ...selected, sitemapChangefreq: e.target.value })}
                    className={adminInputCls}
                  >
                    <option value="daily">daily</option>
                    <option value="weekly">weekly</option>
                    <option value="monthly">monthly</option>
                    <option value="yearly">yearly</option>
                    <option value="always">always</option>
                    <option value="hourly">hourly</option>
                    <option value="never">never</option>
                  </select>
                </div>
              </div>

              {/* Multi-Schema Manager */}
              <div className="rounded-2xl border border-gold-border bg-cream/40 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-extrabold text-navy">
                      Active Page Schemas ({schemas.length})
                    </h3>
                    <p className="text-xs text-muted">
                      Add, edit, validate, or delete multiple JSON-LD schemas (paste raw JSON or &lt;script&gt; tags).
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => addSchema('WebPage')}
                    className={`${adminSecondaryBtnCls} min-h-9 text-xs`}
                  >
                    <Plus className="size-3.5" /> Add Custom Schema
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-dashed border-gold-border bg-white p-2.5">
                  <span className="mr-1 text-[11px] font-bold text-muted uppercase">Templates:</span>
                  {SCHEMA_TEMPLATES.map((tpl) => (
                    <button
                      key={tpl}
                      type="button"
                      onClick={() => addSchema(tpl)}
                      className="rounded-lg border border-line bg-cream/60 px-2.5 py-1 text-[11px] font-semibold text-navy hover:border-gold hover:bg-gold-soft"
                    >
                      + {tpl}
                    </button>
                  ))}
                </div>

                {schemas.length === 0 ? (
                  <p className="rounded-xl border border-line bg-white px-4 py-4 text-center text-xs text-muted">
                    No custom schema overrides added yet. Click any template above to add one.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {schemas.map((item, idx) => {
                      const check = validateSchemaJson(item.json)
                      const expanded = expandedSchemaId === item.id
                      return (
                        <div
                          key={item.id}
                          className={`overflow-hidden rounded-xl border bg-white ${
                            check.valid ? 'border-line' : 'border-red-300'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5">
                            <div className="flex items-center gap-2">
                              <span className="rounded-full bg-navy px-2 py-0.5 text-[10px] font-bold text-gold-light">
                                #{idx + 1}
                              </span>
                              <span className="text-xs font-bold text-navy">{item.name}</span>
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                  check.valid
                                    ? 'bg-emerald-50 text-emerald-700'
                                    : 'bg-red-50 text-red-700'
                                }`}
                              >
                                {check.valid ? 'Valid JSON' : 'Invalid'}
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setExpandedSchemaId(expanded ? null : item.id)}
                                className="inline-flex items-center gap-1 rounded-lg border border-line px-2.5 py-1 text-[11px] font-semibold text-navy hover:border-gold"
                              >
                                {expanded ? <ChevronUp className="size-3.5" /> : <ChevronDown className="size-3.5" />}
                                {expanded ? 'Close' : 'Edit'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setSchemas((prev) => prev.filter((s) => s.id !== item.id))}
                                className="rounded-lg border border-red-200 bg-red-50 p-1.5 text-red-700 hover:bg-red-100"
                              >
                                <Trash2 className="size-3.5" />
                              </button>
                            </div>
                          </div>

                          {expanded && (
                            <div className="space-y-2.5 border-t border-line bg-cream/30 p-3.5">
                              <div className="flex flex-wrap items-end gap-2">
                                <div className="flex-1 min-w-[180px]">
                                  <label className={adminLabelCls}>Label / Type</label>
                                  <input
                                    value={item.name}
                                    onChange={(e) =>
                                      setSchemas((prev) =>
                                        prev.map((s) =>
                                          s.id === item.id ? { ...s, name: e.target.value } : s,
                                        ),
                                      )
                                    }
                                    className={`${adminInputCls} h-9 text-xs`}
                                  />
                                </div>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (!check.valid || !check.parsed) {
                                      setFeedback({ kind: 'error', message: `Cannot format: ${check.error}` })
                                      return
                                    }
                                    setSchemas((prev) =>
                                      prev.map((s) =>
                                        s.id === item.id
                                          ? { ...s, json: JSON.stringify(check.parsed, null, 2) }
                                          : s,
                                      ),
                                    )
                                  }}
                                  className={`${adminSecondaryBtnCls} min-h-9 text-xs`}
                                >
                                  Format JSON
                                </button>
                              </div>
                              <textarea
                                rows={7}
                                value={item.json}
                                onChange={(e) =>
                                  setSchemas((prev) =>
                                    prev.map((s) =>
                                      s.id === item.id ? { ...s, json: e.target.value } : s,
                                    ),
                                  )
                                }
                                className={`${adminTextareaCls} font-mono text-xs`}
                              />
                              {!check.valid && (
                                <p className="text-xs font-semibold text-red-700">Error: {check.error}</p>
                              )}
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </AdminCard>
          )}
        </div>
      )}

      <MediaPickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={({ url, altText }) => {
          if (!selected) return
          setSelected({ ...selected, ogImage: url, imageAlt: selected.imageAlt || altText })
        }}
      />
    </>
  )
}

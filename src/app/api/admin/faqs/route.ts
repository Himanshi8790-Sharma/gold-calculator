import { revalidatePath } from 'next/cache'
import { NextResponse, type NextRequest } from 'next/server'
import type { ResultSetHeader, RowDataPacket } from 'mysql2/promise'
import { apiError, logActivity, requireAdminApi } from '@/lib/admin/auth'
import { cmsFaqReorderSchema, cmsFaqSchema } from '@/lib/admin/validation'
import { getDbPool } from '@/lib/db'
import { faqPageItems, homeFaqs } from '@/lib/gold'

function mapFaq(r: RowDataPacket) {
  return {
    id: Number(r.id),
    category: String(r.category),
    question: String(r.question),
    answer: String(r.answer),
    sortOrder: Number(r.sort_order),
    isActive: Boolean(r.is_active),
    updatedAt: new Date(r.updated_at).toISOString(),
  }
}

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi(request)
  if ('response' in auth) return auth.response

  try {
    const category = (request.nextUrl.searchParams.get('category') || '').trim()
    const pool = getDbPool()
    const [rows] = await pool.execute<RowDataPacket[]>(
      category
        ? 'SELECT * FROM faqs WHERE category = ? ORDER BY sort_order ASC, id ASC'
        : 'SELECT * FROM faqs ORDER BY category ASC, sort_order ASC, id ASC',
      category ? [category] : [],
    )
    return NextResponse.json({ items: rows.map(mapFaq) })
  } catch (err) {
    return apiError(err, 'Failed to fetch FAQs.')
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi(request)
  if ('response' in auth) return auth.response

  try {
    const body = await request.json().catch(() => null)
    const pool = getDbPool()

    // One-click import of existing static site FAQs
    if (body?.action === 'import_defaults') {
      const [existingRows] = await pool.query<RowDataPacket[]>('SELECT question FROM faqs')
      const existingSet = new Set(existingRows.map((r) => String(r.question).toLowerCase()))
      let inserted = 0
      const seedPairs: Array<{ category: string; items: ReadonlyArray<{ readonly question: string; readonly answer: string }> }> = [
        { category: 'home', items: homeFaqs },
        { category: 'faq-page', items: faqPageItems },
      ]
      for (const group of seedPairs) {
        let order = 1
        for (const item of group.items) {
          if (existingSet.has(item.question.toLowerCase())) continue
          await pool.execute(
            'INSERT INTO faqs (category, question, answer, sort_order, is_active) VALUES (?, ?, ?, ?, 1)',
            [group.category, item.question, item.answer, order++],
          )
          existingSet.add(item.question.toLowerCase())
          inserted++
        }
      }
      await logActivity({
        userId: auth.session.user.id,
        userEmail: auth.session.user.email,
        action: 'faq_import',
        entityType: 'faq',
        entityId: 'defaults',
        summary: `Imported ${inserted} existing website FAQs.`,
      })
      return NextResponse.json({ ok: true, inserted })
    }

    const parsed = cmsFaqSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid FAQ input.' },
        { status: 400 },
      )
    }

    const [maxRows] = await pool.execute<RowDataPacket[]>(
      'SELECT COALESCE(MAX(sort_order), 0) AS max_order FROM faqs WHERE category = ?',
      [parsed.data.category],
    )
    const nextOrder = Number(maxRows[0]?.max_order || 0) + 1

    const [res] = await pool.execute<ResultSetHeader>(
      'INSERT INTO faqs (category, question, answer, sort_order, is_active) VALUES (?, ?, ?, ?, ?)',
      [
        parsed.data.category,
        parsed.data.question,
        parsed.data.answer,
        nextOrder,
        parsed.data.isActive ? 1 : 0,
      ],
    )

    await logActivity({
      userId: auth.session.user.id,
      userEmail: auth.session.user.email,
      action: 'faq_create',
      entityType: 'faq',
      entityId: res.insertId,
      summary: `Created FAQ: "${parsed.data.question.slice(0, 80)}".`,
    })
    revalidatePath('/faq/')
    revalidatePath('/')
    return NextResponse.json({ id: res.insertId }, { status: 201 })
  } catch (err) {
    return apiError(err, 'Failed to create FAQ.')
  }
}

export async function PUT(request: NextRequest) {
  const auth = await requireAdminApi(request)
  if ('response' in auth) return auth.response

  try {
    const body = await request.json().catch(() => null)
    const id = Number(body?.id || 0)
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: 'Invalid FAQ ID.' }, { status: 400 })
    }
    const parsed = cmsFaqSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid FAQ input.' },
        { status: 400 },
      )
    }

    const pool = getDbPool()
    await pool.execute(
      'UPDATE faqs SET category = ?, question = ?, answer = ?, is_active = ? WHERE id = ?',
      [
        parsed.data.category,
        parsed.data.question,
        parsed.data.answer,
        parsed.data.isActive ? 1 : 0,
        id,
      ],
    )
    await logActivity({
      userId: auth.session.user.id,
      userEmail: auth.session.user.email,
      action: 'faq_update',
      entityType: 'faq',
      entityId: id,
      summary: `Updated FAQ #${id}.`,
    })
    revalidatePath('/faq/')
    revalidatePath('/')
    return NextResponse.json({ ok: true })
  } catch (err) {
    return apiError(err, 'Failed to update FAQ.')
  }
}

export async function PATCH(request: NextRequest) {
  const auth = await requireAdminApi(request)
  if ('response' in auth) return auth.response

  try {
    const body = await request.json().catch(() => null)
    const parsed = cmsFaqReorderSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid reorder list.' }, { status: 400 })
    }

    const pool = getDbPool()
    for (let i = 0; i < parsed.data.orderedIds.length; i++) {
      await pool.execute('UPDATE faqs SET sort_order = ? WHERE id = ?', [
        i + 1,
        parsed.data.orderedIds[i],
      ])
    }
    return NextResponse.json({ ok: true })
  } catch (err) {
    return apiError(err, 'Failed to reorder FAQs.')
  }
}

export async function DELETE(request: NextRequest) {
  const auth = await requireAdminApi(request, ['admin'])
  if ('response' in auth) return auth.response

  try {
    const id = Number(request.nextUrl.searchParams.get('id') || 0)
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: 'Invalid FAQ ID.' }, { status: 400 })
    }
    const pool = getDbPool()
    await pool.execute('DELETE FROM faqs WHERE id = ?', [id])
    await logActivity({
      userId: auth.session.user.id,
      userEmail: auth.session.user.email,
      action: 'faq_delete',
      entityType: 'faq',
      entityId: id,
      summary: `Deleted FAQ #${id}.`,
    })
    revalidatePath('/faq/')
    revalidatePath('/')
    return NextResponse.json({ ok: true })
  } catch (err) {
    return apiError(err, 'Failed to delete FAQ.')
  }
}

import { NextResponse, type NextRequest } from 'next/server'
import type { ResultSetHeader } from 'mysql2/promise'
import { apiError, getClientIp } from '@/lib/admin/auth'
import { contactInquiryInputSchema } from '@/lib/admin/validation'
import { getDbPool } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null)
    const parsed = contactInquiryInputSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Please complete all required fields.' },
        { status: 400 },
      )
    }

    const d = parsed.data
    const pool = getDbPool()
    const [res] = await pool.execute<ResultSetHeader>(
      `INSERT INTO contact_inquiries (first_name, last_name, email, topic, message, status, ip_address)
       VALUES (?, ?, ?, ?, ?, 'unread', ?)`,
      [
        d.firstName,
        d.lastName,
        d.email.toLowerCase(),
        d.topic,
        d.message,
        getClientIp(request) || null,
      ],
    )

    return NextResponse.json(
      { ok: true, id: res.insertId, message: 'Message received. Thank you for reaching out!' },
      { status: 201 },
    )
  } catch (err) {
    return apiError(err, 'Unable to save message right now. Please try email instead.')
  }
}

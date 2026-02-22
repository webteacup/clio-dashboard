/**
 * Proxy to Clio GET /api/v4/activities/{id} (single activity with nested data)
 * Supports optional ?fields=... query parameter.
 */

import { NextRequest, NextResponse } from 'next/server'

const CLIO_BASE =
  process.env.NEXT_PUBLIC_CLIO_BASE_URL ?? process.env.CLIO_BASE_URL ?? 'https://app.clio.com'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = request.headers.get('authorization')
  if (!auth?.startsWith('Bearer ')) {
    return NextResponse.json({ error: 'Missing or invalid Authorization header' }, { status: 401 })
  }

  const { id } = await params
  if (!id) {
    return NextResponse.json({ error: 'Missing activity id' }, { status: 400 })
  }

  const { searchParams } = new URL(request.url)
  const fields = searchParams.get('fields')
  const path = `/api/v4/activities/${encodeURIComponent(id)}`
  const url = fields
    ? `${CLIO_BASE}${path}?${new URLSearchParams({ fields }).toString()}`
    : `${CLIO_BASE}${path}`

  try {
    const res = await fetch(url, {
      headers: { Authorization: auth },
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      return NextResponse.json(data, { status: res.status })
    }
    return NextResponse.json(data)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json({ error: 'Failed to reach Clio. ' + message }, { status: 502 })
  }
}

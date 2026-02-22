/**
 * Proxy to Clio GET /api/v4/matters (list with pagination)
 * Request uses available matter fields per Clio API.
 * @see https://docs.developers.clio.com/api-docs/clio-manage/paging/
 */

import { NextRequest, NextResponse } from 'next/server'

const CLIO_BASE =
  process.env.NEXT_PUBLIC_CLIO_BASE_URL ?? process.env.CLIO_BASE_URL ?? 'https://app.clio.com'

const MATTERS_FIELDS = [
  'id',
  'etag',
  'number',
  'display_number',
  'custom_number',
  'currency',
  'description',
  'status',
  'location',
  'client_reference',
  'client_id',
  'billable',
  'maildrop_address',
  'billing_method',
  'open_date',
  'close_date',
  'pending_date',
  'created_at',
  'updated_at',
  'shared',
  'has_tasks',
  'last_activity_date',
  'matter_stage_updated_at',
].join(',')

export async function GET(request: NextRequest) {
  const auth = request.headers.get('authorization')
  if (!auth?.startsWith('Bearer ')) {
    return NextResponse.json({ error: 'Missing or invalid Authorization header' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const limit = searchParams.get('limit') ?? '20'
  const offset = searchParams.get('offset') ?? '0'
  const params = new URLSearchParams({ limit, offset, fields: MATTERS_FIELDS })
  const url = `${CLIO_BASE}/api/v4/matters?${params.toString()}`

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

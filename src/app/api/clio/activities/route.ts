/**
 * Proxy to Clio GET /api/v4/activities (list with pagination)
 * Request uses available activity fields per Clio API, order=id(asc).
 * @see https://docs.developers.clio.com/api-docs/clio-manage/paging/
 */

import { NextRequest, NextResponse } from 'next/server'

const CLIO_BASE =
  process.env.NEXT_PUBLIC_CLIO_BASE_URL ?? process.env.CLIO_BASE_URL ?? 'https://app.clio.com'

const ACTIVITIES_FIELDS = [
  'id',
  'etag',
  'type',
  'date',
  'quantity_in_hours',
  'rounded_quantity_in_hours',
  'quantity',
  'rounded_quantity',
  'quantity_redacted',
  'price',
  'note',
  'flat_rate',
  'billed',
  'on_bill',
  'total',
  'contingency_fee',
  'created_at',
  'updated_at',
  'reference',
  'non_billable',
  'non_billable_total',
  'no_charge',
  'tax_setting',
].join(',')

export async function GET(request: NextRequest) {
  const auth = request.headers.get('authorization')
  if (!auth?.startsWith('Bearer ')) {
    return NextResponse.json({ error: 'Missing or invalid Authorization header' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const limit = searchParams.get('limit') ?? '20'
  const offset = searchParams.get('offset') ?? '0'
  const params = new URLSearchParams({ limit, offset, fields: ACTIVITIES_FIELDS, order: 'id(asc)' })
  const url = `${CLIO_BASE}/api/v4/activities?${params.toString()}`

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

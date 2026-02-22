/**
 * Proxy to Clio GET /api/v4/contacts (list with pagination)
 * Request uses available contact fields per Clio API.
 * @see https://docs.developers.clio.com/api-docs/clio-manage/paging/
 */

import { NextRequest, NextResponse } from 'next/server'

const CLIO_BASE =
  process.env.NEXT_PUBLIC_CLIO_BASE_URL ?? process.env.CLIO_BASE_URL ?? 'https://app.clio.com'

const CONTACTS_FIELDS = [
  'id',
  'etag',
  'name',
  'first_name',
  'middle_name',
  'last_name',
  'date_of_birth',
  'type',
  'created_at',
  'updated_at',
  'prefix',
  'title',
  'initials',
  'clio_connect_email',
  'locked_clio_connect_email',
  'client_connect_user_id',
  'primary_email_address',
  'secondary_email_address',
  'primary_phone_number',
  'secondary_phone_number',
  'ledes_client_id',
  'has_clio_for_clients_permission',
  'is_client',
  'is_clio_for_client_user',
  'is_co_counsel',
  'is_bill_recipient',
  'sales_tax_number',
].join(',')

export async function GET(request: NextRequest) {
  const auth = request.headers.get('authorization')
  if (!auth?.startsWith('Bearer ')) {
    return NextResponse.json({ error: 'Missing or invalid Authorization header' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const limit = searchParams.get('limit') ?? '20'
  const offset = searchParams.get('offset') ?? '0'
  const params = new URLSearchParams({ limit, offset, fields: CONTACTS_FIELDS })
  const url = `${CLIO_BASE}/api/v4/contacts?${params.toString()}`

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

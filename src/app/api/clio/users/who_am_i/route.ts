/**
 * Proxy to Clio GET /api/v4/users/who_am_i
 * Client sends Authorization: Bearer <access_token>
 * @see https://docs.developers.clio.com/handbook/getting-started/example-api-application/
 */

import { NextRequest, NextResponse } from 'next/server'

const CLIO_BASE =
  process.env.NEXT_PUBLIC_CLIO_BASE_URL ?? process.env.CLIO_BASE_URL ?? 'https://app.clio.com'
const url = `${CLIO_BASE}/api/v4/users/who_am_i`

export async function GET(request: NextRequest) {
  const auth = request.headers.get('authorization')
  if (!auth?.startsWith('Bearer ')) {
    return NextResponse.json({ error: 'Missing or invalid Authorization header' }, { status: 401 })
  }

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

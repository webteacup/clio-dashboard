/**
 * Exchange OAuth code for tokens. Runs on server so client_secret is never exposed.
 * @see https://docs.developers.clio.com/api-docs/clio-manage/authorization/
 */

import { NextRequest, NextResponse } from 'next/server'

const CLIO_BASE =
  process.env.NEXT_PUBLIC_CLIO_BASE_URL ?? process.env.CLIO_BASE_URL ?? 'https://app.clio.com'
const tokenUrl = `${CLIO_BASE}/oauth/token`
const clientId = process.env.NEXT_PUBLIC_CLIO_CLIENT_ID ?? ''
const clientSecret = process.env.CLIO_CLIENT_SECRET ?? ''
const redirectUri = process.env.NEXT_PUBLIC_CLIO_REDIRECT_URI ?? ''

export async function POST(request: NextRequest) {
  let body: { code?: string }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON body. Send { "code": "..." }.' },
      { status: 400 }
    )
  }

  const code = typeof body?.code === 'string' ? body.code.trim() : ''
  if (!code) {
    return NextResponse.json(
      { error: 'Missing or invalid "code" in request body.' },
      { status: 400 }
    )
  }

  if (!clientSecret) {
    return NextResponse.json(
      { error: 'Server misconfiguration: CLIO_CLIENT_SECRET is not set in .env' },
      { status: 500 }
    )
  }
  if (!clientId || !redirectUri) {
    return NextResponse.json(
      { error: 'Set NEXT_PUBLIC_CLIO_CLIENT_ID and NEXT_PUBLIC_CLIO_REDIRECT_URI in .env' },
      { status: 500 }
    )
  }

  const formBody = new URLSearchParams({
    client_id: clientId,
    client_secret: clientSecret,
    grant_type: 'authorization_code',
    code,
    redirect_uri: redirectUri,
  }).toString()

  try {
    const res = await fetch(tokenUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: formBody,
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      return NextResponse.json(
        data?.error_description ? { error: data.error_description, ...data } : data,
        { status: res.status }
      )
    }
    return NextResponse.json(data)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json(
      { error: 'Failed to reach Clio. ' + message },
      { status: 502 }
    )
  }
}

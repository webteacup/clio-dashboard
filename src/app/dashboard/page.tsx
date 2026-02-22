'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { AUTH_TOKEN_KEY } from '@/lib/clio'
import type { ClioTokens } from '@/lib/clio'

export default function DashboardPage() {
  const [tokens, setTokens] = useState<ClioTokens | null>(null)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(AUTH_TOKEN_KEY)
      setTokens(raw ? (JSON.parse(raw) as ClioTokens) : null)
    } catch {
      setTokens(null)
    }
  }, [])

  const disconnect = () => {
    localStorage.removeItem(AUTH_TOKEN_KEY)
    window.location.href = '/'
  }

  if (tokens === null) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-slate-300 border-t-amber-500" />
      </div>
    )
  }

  if (!tokens.access_token) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <p className="text-slate-600">Not connected to Clio.</p>
          <Link href="/" className="mt-2 inline-block text-amber-600 hover:underline">
            Connect with Clio
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-6">
      <header className="mx-auto flex max-w-4xl items-center justify-between">
        <h1 className="text-xl font-semibold text-slate-800">Dashboard</h1>
        <div className="flex gap-3">
          <Link
            href="/"
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-100"
          >
            Home
          </Link>
          <button
            type="button"
            onClick={disconnect}
            className="rounded-lg bg-slate-200 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-300"
          >
            Disconnect
          </button>
        </div>
      </header>
      <main className="mx-auto mt-8 max-w-4xl">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-medium text-slate-800">Authorization complete</h2>
          <p className="mt-2 text-slate-600">
            You have an access token. Use it with Axios to call the Clio API (e.g.{' '}
            <code className="rounded bg-slate-100 px-1">GET /api/v4/users/who_am_i</code>).
          </p>
          <p className="mt-4 text-sm text-slate-500">
            Token expires in {tokens.expires_in} seconds. Use the refresh token to get a new
            access token when needed.
          </p>
        </div>
      </main>
    </div>
  )
}

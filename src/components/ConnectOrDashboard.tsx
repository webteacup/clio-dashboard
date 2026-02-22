'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { AUTH_TOKEN_KEY } from '@/lib/clio'

type ConnectOrDashboardProps = {
  redirectAction: () => Promise<void>
}

export function ConnectOrDashboard({ redirectAction }: ConnectOrDashboardProps) {
  const [hasTokens, setHasTokens] = useState<boolean | null>(null)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(AUTH_TOKEN_KEY)
      setHasTokens(!!raw && raw !== 'null')
    } catch {
      setHasTokens(false)
    }
  }, [])

  if (hasTokens === null) {
    return (
      <div className="mt-6 h-10 w-full animate-pulse rounded-lg bg-slate-100" />
    )
  }

  if (hasTokens) {
    return (
      <div className="mt-6 space-y-3">
        <p className="text-sm text-emerald-600">You are connected to Clio.</p>
        <Link
          href="/dashboard"
          className="block w-full rounded-lg bg-slate-800 px-4 py-2.5 text-center font-medium text-white transition hover:bg-slate-700"
        >
          Go to Dashboard
        </Link>
      </div>
    )
  }

  return (
    <form action={redirectAction} className="mt-6">
      <button
        type="submit"
        className="w-full rounded-lg bg-amber-500 px-4 py-2.5 font-medium text-white transition hover:bg-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2"
      >
        Connect with Clio
      </button>
    </form>
  )
}

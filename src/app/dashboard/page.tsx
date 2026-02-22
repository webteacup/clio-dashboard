'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { AUTH_TOKEN_KEY } from '@/lib/clio'
import type { ClioTokens } from '@/lib/clio'

const quickLinks = [
  { href: '/dashboard/profile', label: 'Profile', description: 'View your Clio user info' },
  { href: '/dashboard/matters', label: 'Matters', description: 'Browse matters with pagination' },
  { href: '/dashboard/contacts', label: 'Contacts', description: 'Browse and view contacts' },
  { href: '/dashboard/activities', label: 'Activities', description: 'Browse time & fee activities' },
]

function formatTokenExpiry(seconds: number) {
  const hours = Math.floor(seconds / 3600)
  const mins = Math.floor((seconds % 3600) / 60)
  if (hours > 0) return `${hours}h ${mins}m`
  if (mins > 0) return `${mins} minutes`
  return `${seconds} seconds`
}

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

  if (tokens === null) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50/50">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-slate-300 border-t-amber-500" />
      </div>
    )
  }

  if (!tokens.access_token) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50/50">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <p className="text-slate-600">Not connected to Clio.</p>
          <Link
            href="/"
            className="mt-4 inline-block rounded-lg bg-amber-500 px-4 py-2 text-sm font-medium text-white hover:bg-amber-600"
          >
            Connect with Clio
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-full bg-slate-50/50 p-6">
      <div className="mx-auto max-w-4xl">
        <header className="mb-8">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-800">
            Dashboard
          </h1>
          <p className="mt-1 text-slate-500">
            Clio Manage API — access your matters, contacts, and activities
          </p>
        </header>

        <div className="mb-8 rounded-xl border border-emerald-200 bg-emerald-50/80 px-4 py-3 text-sm text-emerald-800">
          <span className="font-medium">Connected to Clio</span>
          <span className="mx-2 text-emerald-600">·</span>
          <span className="text-emerald-700">
            Token expires in {formatTokenExpiry(tokens.expires_in)}
          </span>
        </div>

        <section>
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-500">
            Quick links
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {quickLinks.map(({ href, label, description }) => (
              <Link
                key={href}
                href={href}
                className="group flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-amber-200 hover:shadow-md"
              >
                <span className="font-medium text-slate-800 group-hover:text-amber-700">
                  {label}
                </span>
                <span className="mt-1 text-sm text-slate-500">{description}</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="mt-8 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
            About
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Use the sidebar or the cards above to open Profile (who_am_i), Matters, Contacts, or
            Activities. List pages support pagination; each row links to a detail view where
            available.
          </p>
        </section>
      </div>
    </div>
  )
}

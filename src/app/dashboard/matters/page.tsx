'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import axios from 'axios'
import { AUTH_TOKEN_KEY } from '@/lib/clio'

type Matter = {
  id: number
  etag?: string
  number?: number
  display_number?: string
  custom_number?: string
  description?: string
  status?: string
  location?: string
  client_reference?: string
  client_id?: number
  billable?: boolean
  billing_method?: string
  open_date?: string
  close_date?: string
  pending_date?: string
  created_at?: string
  updated_at?: string
  shared?: boolean
  has_tasks?: boolean
  last_activity_date?: string
  matter_stage_updated_at?: string
  [key: string]: unknown
}

type MattersResponse = {
  data?: Matter[]
  meta?: {
    paging?: {
      next?: string
      previous?: string
    }
  }
}

const LIMIT = 20

export default function MattersPage() {
  const [matters, setMatters] = useState<Matter[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [offset, setOffset] = useState(0)
  const [hasMore, setHasMore] = useState(false)

  const fetchMatters = (off: number) => {
    const raw = localStorage.getItem(AUTH_TOKEN_KEY)
    if (!raw) {
      setError('Not connected')
      setLoading(false)
      return
    }
    let tokens: { access_token?: string }
    try {
      tokens = JSON.parse(raw)
    } catch {
      setError('Invalid token')
      setLoading(false)
      return
    }
    if (!tokens.access_token) {
      setError('No access token')
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)
    axios
      .get<MattersResponse>('/api/clio/matters', {
        headers: { Authorization: `Bearer ${tokens.access_token}` },
        params: { limit: LIMIT, offset: off },
      })
      .then((res) => {
        const list = res.data?.data ?? []
        setMatters(list)
        setOffset(off)
        const next = res.data?.meta?.paging?.next
        setHasMore(!!next && list.length === LIMIT)
      })
      .catch((err) => {
        const msg =
          err?.response?.data?.error ??
          err?.response?.data?.error_description ??
          err?.message ??
          'Request failed'
        setError(String(msg))
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchMatters(0)
  }, [])

  if (loading && matters.length === 0) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-slate-300 border-t-amber-500" />
      </div>
    )
  }

  if (error && matters.length === 0) {
    return (
      <div className="p-6">
        <h1 className="text-xl font-semibold text-slate-800">Matters</h1>
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
          {error}
        </div>
      </div>
    )
  }

  return (
    <div className="p-6">
      <h1 className="text-xl font-semibold text-slate-800">Matters</h1>
      <p className="mt-1 text-sm text-slate-500">
        Clio matters from GET /api/v4/matters (with pagination)
      </p>

      <div className="mt-6 rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-slate-500">
                  ID
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-slate-500">
                  Display #
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-slate-500">
                  Description
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-slate-500">
                  Status
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-slate-500">
                  Client ID
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-slate-500">
                  Client ref
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-slate-500">
                  Open date
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-slate-500">
                  Close date
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-slate-500">
                  Billing
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-slate-500">
                  Billable
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-slate-500">
                  Location
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {matters.map((m) => (
                <tr key={m.id} className="hover:bg-slate-50/50">
                  <td className="whitespace-nowrap px-4 py-3 font-mono text-sm text-slate-800">
                    {m.id}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-700">
                    <Link
                      href={`/dashboard/matters/${m.id}`}
                      className="text-amber-600 hover:underline"
                    >
                      {m.display_number ?? m.custom_number ?? m.id}
                    </Link>
                  </td>
                  <td className="max-w-xs truncate px-4 py-3 text-sm text-slate-700">
                    {m.description ?? '—'}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-700">{m.status ?? '—'}</td>
                  <td className="px-4 py-3 text-sm text-slate-700">
                    {m.client_id != null ? m.client_id : '—'}
                  </td>
                  <td className="max-w-xs truncate px-4 py-3 text-sm text-slate-700">
                    {m.client_reference ?? '—'}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-700">
                    {m.open_date ?? '—'}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-700">
                    {m.close_date ?? '—'}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-700">
                    {m.billing_method ?? '—'}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-700">
                    {m.billable == null ? '—' : m.billable ? 'Yes' : 'No'}
                  </td>
                  <td className="max-w-xs truncate px-4 py-3 text-sm text-slate-700">
                    {m.location ?? '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {matters.length === 0 && !loading && (
          <p className="py-8 text-center text-slate-500">No matters found.</p>
        )}
        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-4 py-3">
          <span className="text-sm text-slate-600">
            Showing {matters.length} matter{matters.length !== 1 ? 's' : ''}
            {offset > 0 && ` (from offset ${offset})`}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={offset === 0 || loading}
              onClick={() => fetchMatters(Math.max(0, offset - LIMIT))}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 disabled:opacity-50 hover:bg-slate-50"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={!hasMore || loading}
              onClick={() => fetchMatters(offset + LIMIT)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 disabled:opacity-50 hover:bg-slate-50"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

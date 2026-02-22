'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import axios from 'axios'
import { AUTH_TOKEN_KEY } from '@/lib/clio'

type Activity = {
  id: number
  etag?: string
  type?: string
  date?: string
  quantity_in_hours?: number
  rounded_quantity_in_hours?: number
  quantity?: number
  rounded_quantity?: number
  quantity_redacted?: boolean
  price?: number
  note?: string
  flat_rate?: boolean
  billed?: boolean
  on_bill?: boolean
  total?: number
  contingency_fee?: boolean
  created_at?: string
  updated_at?: string
  reference?: string
  non_billable?: boolean
  non_billable_total?: number
  no_charge?: boolean
  tax_setting?: string
  [key: string]: unknown
}

type ActivitiesResponse = {
  data?: Activity[]
  meta?: {
    paging?: {
      next?: string
      previous?: string
    }
  }
}

const LIMIT = 20

export default function ActivitiesPage() {
  const [activities, setActivities] = useState<Activity[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [offset, setOffset] = useState(0)
  const [hasMore, setHasMore] = useState(false)

  const fetchActivities = (off: number) => {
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
      .get<ActivitiesResponse>('/api/clio/activities', {
        headers: { Authorization: `Bearer ${tokens.access_token}` },
        params: { limit: LIMIT, offset: off },
      })
      .then((res) => {
        const list = res.data?.data ?? []
        setActivities(list)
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
    fetchActivities(0)
  }, [])

  if (loading && activities.length === 0) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-slate-300 border-t-amber-500" />
      </div>
    )
  }

  if (error && activities.length === 0) {
    return (
      <div className="p-6">
        <h1 className="text-xl font-semibold text-slate-800">Activities</h1>
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
          {error}
        </div>
      </div>
    )
  }

  return (
    <div className="p-6">
      <h1 className="text-xl font-semibold text-slate-800">Activities</h1>
      <p className="mt-1 text-sm text-slate-500">
        Clio activities from GET /api/v4/activities (with pagination)
      </p>

      <div className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-slate-500">
                  ID
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-slate-500">
                  Type
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-slate-500">
                  Date
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-slate-500">
                  Qty (hrs)
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-slate-500">
                  Price
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-slate-500">
                  Total
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-slate-500">
                  Note
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-slate-500">
                  Billed
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-slate-500">
                  On bill
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-slate-500">
                  Created
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {activities.map((a) => (
                <tr key={a.id} className="hover:bg-slate-50/50">
                  <td className="whitespace-nowrap px-4 py-3 font-mono text-sm text-slate-800">
                    <Link
                      href={`/dashboard/activities/${a.id}`}
                      className="text-amber-600 hover:underline"
                    >
                      {a.id}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-700">{a.type ?? '—'}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-700">
                    {a.date ?? '—'}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-700">
                    {a.quantity_in_hours != null ? a.quantity_in_hours : '—'}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-700">
                    {a.price != null ? a.price : '—'}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-700">
                    {a.total != null ? a.total : '—'}
                  </td>
                  <td className="max-w-xs truncate px-4 py-3 text-sm text-slate-700">
                    {a.note ?? '—'}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-700">
                    {a.billed == null ? '—' : a.billed ? 'Yes' : 'No'}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-700">
                    {a.on_bill == null ? '—' : a.on_bill ? 'Yes' : 'No'}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-700">
                    {a.created_at ? new Date(a.created_at).toLocaleDateString() : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {activities.length === 0 && !loading && (
          <p className="py-8 text-center text-slate-500">No activities found.</p>
        )}
        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-4 py-3">
          <span className="text-sm text-slate-600">
            Showing {activities.length} activit{activities.length !== 1 ? 'ies' : 'y'}
            {offset > 0 && ` (from offset ${offset})`}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={offset === 0 || loading}
              onClick={() => fetchActivities(Math.max(0, offset - LIMIT))}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 disabled:opacity-50 hover:bg-slate-50"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={!hasMore || loading}
              onClick={() => fetchActivities(offset + LIMIT)}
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

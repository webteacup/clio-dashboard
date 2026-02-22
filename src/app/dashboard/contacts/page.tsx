'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import axios from 'axios'
import { AUTH_TOKEN_KEY } from '@/lib/clio'

type Contact = {
  id: number
  etag?: string
  name?: string
  first_name?: string
  middle_name?: string
  last_name?: string
  date_of_birth?: string
  type?: string
  created_at?: string
  updated_at?: string
  prefix?: string
  title?: string
  initials?: string
  clio_connect_email?: string
  locked_clio_connect_email?: boolean
  client_connect_user_id?: number
  primary_email_address?: string
  secondary_email_address?: string
  primary_phone_number?: string
  secondary_phone_number?: string
  ledes_client_id?: string
  has_clio_for_clients_permission?: boolean
  is_client?: boolean
  is_clio_for_client_user?: boolean
  is_co_counsel?: boolean
  is_bill_recipient?: boolean
  sales_tax_number?: string
  [key: string]: unknown
}

type ContactsResponse = {
  data?: Contact[]
  meta?: {
    paging?: {
      next?: string
      previous?: string
    }
  }
}

const LIMIT = 20

export default function ContactsPage() {
  const [contacts, setContacts] = useState<Contact[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [offset, setOffset] = useState(0)
  const [hasMore, setHasMore] = useState(false)

  const fetchContacts = (off: number) => {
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
      .get<ContactsResponse>('/api/clio/contacts', {
        headers: { Authorization: `Bearer ${tokens.access_token}` },
        params: { limit: LIMIT, offset: off },
      })
      .then((res) => {
        const list = res.data?.data ?? []
        setContacts(list)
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
    fetchContacts(0)
  }, [])

  if (loading && contacts.length === 0) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-slate-300 border-t-amber-500" />
      </div>
    )
  }

  if (error && contacts.length === 0) {
    return (
      <div className="p-6">
        <h1 className="text-xl font-semibold text-slate-800">Contacts</h1>
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
          {error}
        </div>
      </div>
    )
  }

  return (
    <div className="p-6">
      <h1 className="text-xl font-semibold text-slate-800">Contacts</h1>
      <p className="mt-1 text-sm text-slate-500">
        Clio contacts from GET /api/v4/contacts (with pagination)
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
                  Name
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-slate-500">
                  Type
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-slate-500">
                  Primary email
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-slate-500">
                  Primary phone
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-slate-500">
                  Title
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-slate-500">
                  Is client
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase text-slate-500">
                  Created
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {contacts.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/50">
                  <td className="whitespace-nowrap px-4 py-3 font-mono text-sm text-slate-800">
                    {c.id}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-700">
                    <Link
                      href={`/dashboard/contacts/${c.id}`}
                      className="text-amber-600 hover:underline"
                    >
                      {c.name ?? '—'}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-700">{c.type ?? '—'}</td>
                  <td className="max-w-xs truncate px-4 py-3 text-sm text-slate-700">
                    {c.primary_email_address ?? '—'}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-700">
                    {c.primary_phone_number ?? '—'}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-700">{c.title ?? '—'}</td>
                  <td className="px-4 py-3 text-sm text-slate-700">
                    {c.is_client == null ? '—' : c.is_client ? 'Yes' : 'No'}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-700">
                    {c.created_at ? new Date(c.created_at).toLocaleDateString() : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {contacts.length === 0 && !loading && (
          <p className="py-8 text-center text-slate-500">No contacts found.</p>
        )}
        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-4 py-3">
          <span className="text-sm text-slate-600">
            Showing {contacts.length} contact{contacts.length !== 1 ? 's' : ''}
            {offset > 0 && ` (from offset ${offset})`}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={offset === 0 || loading}
              onClick={() => fetchContacts(Math.max(0, offset - LIMIT))}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 disabled:opacity-50 hover:bg-slate-50"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={!hasMore || loading}
              onClick={() => fetchContacts(offset + LIMIT)}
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

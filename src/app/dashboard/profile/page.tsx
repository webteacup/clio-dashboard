'use client'

import { useEffect, useState } from 'react'
import axios from 'axios'
import { AUTH_TOKEN_KEY } from '@/lib/clio'

type WhoAmI = {
  data?: {
    id: number
    name?: string
    primary_email_address?: string
    [key: string]: unknown
  }
}

export default function ProfilePage() {
  const [data, setData] = useState<WhoAmI | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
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

    axios
      .get<WhoAmI>('/api/clio/users/who_am_i', {
        headers: { Authorization: `Bearer ${tokens.access_token}` },
      })
      .then((res) => setData(res.data))
      .catch((err) => {
        const msg =
          err?.response?.data?.error ??
          err?.response?.data?.error_description ??
          err?.message ??
          'Request failed'
        setError(String(msg))
      })
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-slate-300 border-t-amber-500" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-6">
        <h1 className="text-xl font-semibold text-slate-800">Profile</h1>
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
          {error}
        </div>
      </div>
    )
  }

  const user = data?.data

  return (
    <div className="p-6">
      <h1 className="text-xl font-semibold text-slate-800">Profile</h1>
      <p className="mt-1 text-sm text-slate-500">Clio user from GET /api/v4/users/who_am_i</p>
      <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        {user ? (
          <dl className="grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-sm font-medium text-slate-500">ID</dt>
              <dd className="mt-0.5 font-mono text-slate-800">{user.id}</dd>
            </div>
            {user.name != null && (
              <div>
                <dt className="text-sm font-medium text-slate-500">Name</dt>
                <dd className="mt-0.5 text-slate-800">{user.name}</dd>
              </div>
            )}
            {user.primary_email_address != null && (
              <div className="sm:col-span-2">
                <dt className="text-sm font-medium text-slate-500">Primary email</dt>
                <dd className="mt-0.5 text-slate-800">{user.primary_email_address}</dd>
              </div>
            )}
          </dl>
        ) : (
          <p className="text-slate-600">No user data returned.</p>
        )}
      </div>
    </div>
  )
}

'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import axios from 'axios'
import { AUTH_TOKEN_KEY } from '@/lib/clio'

type UserRef = {
  id?: number
  name?: string
  first_name?: string
  last_name?: string
  email?: string
  [key: string]: unknown
}

type MatterDetail = {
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
  maildrop_address?: string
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
  currency?: { id?: number; code?: string; sign?: string }
  client?: { id?: number; name?: string; primary_email_address?: string; primary_phone_number?: string }
  originating_attorney?: UserRef
  responsible_attorney?: UserRef
  responsible_staff?: UserRef
  practice_area?: { id?: number; name?: string; category?: string; code?: string }
  matter_stage?: { id?: number; name?: string; order?: number }
  folder?: { id?: number; name?: string; type?: string; root?: boolean }
  matter_budget?: { id?: number; budget?: number; include_expenses?: boolean; notification_threshold?: number }
  account_balances?: Array<{ id?: number; balance?: number; type?: string; name?: string; currency_id?: number }>
  custom_rate?: { type?: string; on_invoice?: boolean; rates?: Array<{ rate?: number; award?: number; note?: string; date?: string }> }
  evergreen_retainer?: { id?: number; minimum_threshold?: number }
  [key: string]: unknown
}

/** Fields to request from Clio for the matter detail view */
const MATTER_DETAIL_FIELDS = [
  'id',
  'etag',
  'number',
  'display_number',
  'custom_number',
  'description',
  'status',
  'location',
  'client_reference',
  'client_id',
  'billable',
  'maildrop_address',
  'billing_method',
  'open_date',
  'close_date',
  'pending_date',
  'created_at',
  'updated_at',
  'shared',
  'has_tasks',
  'last_activity_date',
  'matter_stage_updated_at',
  'currency',
  'client',
  'originating_attorney',
  'responsible_attorney',
  'responsible_staff',
  'practice_area',
  'matter_stage',
  'folder',
  'matter_budget',
  'account_balances',
  'custom_rate',
  'evergreen_retainer',
].join(',')

function DetailSection({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  )
}

function DlRow({ label, value }: { label: string; value: React.ReactNode }) {
  if (value == null || value === '') return null
  return (
    <div className="flex gap-3 py-1.5 text-sm">
      <dt className="w-44 shrink-0 font-medium text-slate-500">{label}</dt>
      <dd className="text-slate-800">{value}</dd>
    </div>
  )
}

export default function MatterDetailPage() {
  const params = useParams()
  const id = params?.id as string
  const [matter, setMatter] = useState<MatterDetail | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) {
      setLoading(false)
      return
    }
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
      .get<{ data: MatterDetail }>(`/api/clio/matters/${id}`, {
        headers: { Authorization: `Bearer ${tokens.access_token}` },
        params: { fields: MATTER_DETAIL_FIELDS },
      })
      .then((res) => setMatter(res.data?.data ?? null))
      .catch((err) => {
        const msg =
          err?.response?.data?.error ??
          err?.response?.data?.error_description ??
          err?.message ??
          'Failed to load matter'
        setError(String(msg))
      })
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-slate-300 border-t-amber-500" />
      </div>
    )
  }

  if (error || !matter) {
    return (
      <div className="p-6">
        <Link href="/dashboard/matters" className="text-sm text-amber-600 hover:underline">
          ← Back to Matters
        </Link>
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
          {error ?? 'Matter not found'}
        </div>
      </div>
    )
  }

  const userDisplay = (u: UserRef | null | undefined) =>
    u?.name ?? (u?.first_name || u?.last_name ? [u.first_name, u.last_name].filter(Boolean).join(' ') : null) ?? u?.email ?? (u?.id != null ? `ID ${u.id}` : null)

  return (
    <div className="p-6">
      <Link href="/dashboard/matters" className="text-sm text-amber-600 hover:underline">
        ← Back to Matters
      </Link>

      <div className="mt-4 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-slate-800">
          {matter.display_number ?? matter.custom_number ?? `Matter #${matter.id}`}
        </h1>
        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-sm text-slate-600">
          {matter.status ?? '—'}
        </span>
      </div>
      {matter.description && (
        <p className="mt-2 max-w-2xl text-slate-600">{matter.description}</p>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <DetailSection title="Overview">
          <dl className="divide-y divide-slate-100">
            <DlRow label="ID" value={matter.id} />
            <DlRow label="Number" value={matter.number != null ? matter.number : null} />
            <DlRow label="Display number" value={matter.display_number} />
            <DlRow label="Custom number" value={matter.custom_number} />
            <DlRow label="Location" value={matter.location} />
            <DlRow label="Client reference" value={matter.client_reference} />
            <DlRow label="Client ID" value={matter.client_id != null ? matter.client_id : null} />
            <DlRow label="Maildrop address" value={matter.maildrop_address} />
            <DlRow
              label="Billable"
              value={matter.billable == null ? null : matter.billable ? 'Yes' : 'No'}
            />
            <DlRow label="Shared" value={matter.shared == null ? null : matter.shared ? 'Yes' : 'No'} />
            <DlRow label="Has tasks" value={matter.has_tasks == null ? null : matter.has_tasks ? 'Yes' : 'No'} />
            <DlRow
              label="Created"
              value={matter.created_at ? new Date(matter.created_at).toLocaleString() : null}
            />
            <DlRow
              label="Updated"
              value={matter.updated_at ? new Date(matter.updated_at).toLocaleString() : null}
            />
          </dl>
        </DetailSection>

        <DetailSection title="Dates">
          <dl className="divide-y divide-slate-100">
            <DlRow label="Open date" value={matter.open_date} />
            <DlRow label="Close date" value={matter.close_date} />
            <DlRow label="Pending date" value={matter.pending_date} />
            <DlRow label="Last activity" value={matter.last_activity_date} />
          </dl>
        </DetailSection>

        <DetailSection title="Billing">
          <dl className="divide-y divide-slate-100">
            <DlRow label="Billing method" value={matter.billing_method} />
            <DlRow
              label="Currency"
              value={
                matter.currency
                  ? [matter.currency.code, matter.currency.sign].filter(Boolean).join(' ') || null
                  : null
              }
            />
          </dl>
        </DetailSection>

        {matter.client && (
          <DetailSection title="Client">
            <dl className="divide-y divide-slate-100">
              <DlRow label="Name" value={matter.client.name} />
              <DlRow label="ID" value={matter.client.id != null ? matter.client.id : null} />
              <DlRow label="Primary email" value={matter.client.primary_email_address} />
              <DlRow label="Primary phone" value={matter.client.primary_phone_number} />
            </dl>
            {matter.client.id != null && (
              <Link
                href={`/dashboard/contacts/${matter.client.id}`}
                className="mt-2 inline-block text-sm text-amber-600 hover:underline"
              >
                View contact →
              </Link>
            )}
          </DetailSection>
        )}

        {matter.originating_attorney && (
          <DetailSection title="Originating attorney">
            <p className="text-sm text-slate-700">
              {userDisplay(matter.originating_attorney)}
              {matter.originating_attorney.email && (
                <span className="block text-slate-500">{matter.originating_attorney.email}</span>
              )}
            </p>
          </DetailSection>
        )}

        {matter.responsible_attorney && (
          <DetailSection title="Responsible attorney">
            <p className="text-sm text-slate-700">
              {userDisplay(matter.responsible_attorney)}
              {matter.responsible_attorney.email && (
                <span className="block text-slate-500">{matter.responsible_attorney.email}</span>
              )}
            </p>
          </DetailSection>
        )}

        {matter.responsible_staff && (
          <DetailSection title="Responsible staff">
            <p className="text-sm text-slate-700">{userDisplay(matter.responsible_staff)}</p>
          </DetailSection>
        )}

        {matter.practice_area && (
          <DetailSection title="Practice area">
            <dl className="divide-y divide-slate-100">
              <DlRow label="Name" value={matter.practice_area.name} />
              <DlRow label="Category" value={matter.practice_area.category} />
              <DlRow label="Code" value={matter.practice_area.code} />
            </dl>
          </DetailSection>
        )}

        {matter.matter_stage && (
          <DetailSection title="Matter stage">
            <p className="text-sm text-slate-700">
              {matter.matter_stage.name ?? `Order ${matter.matter_stage.order}`}
            </p>
          </DetailSection>
        )}

        {matter.folder && (
          <DetailSection title="Folder">
            <p className="text-sm text-slate-700">
              {matter.folder.name ?? matter.folder.type}
              {matter.folder.root && (
                <span className="ml-1 text-slate-500">(root)</span>
              )}
            </p>
          </DetailSection>
        )}

        {matter.matter_budget && (
          <DetailSection title="Matter budget">
            <dl className="divide-y divide-slate-100">
              <DlRow label="Budget" value={matter.matter_budget.budget != null ? matter.matter_budget.budget : null} />
              <DlRow label="Include expenses" value={matter.matter_budget.include_expenses ? 'Yes' : 'No'} />
              <DlRow label="Notification threshold" value={matter.matter_budget.notification_threshold} />
            </dl>
          </DetailSection>
        )}

        {matter.evergreen_retainer && (
          <DetailSection title="Evergreen retainer">
            <DlRow label="Minimum threshold" value={matter.evergreen_retainer.minimum_threshold} />
          </DetailSection>
        )}

        {Array.isArray(matter.account_balances) && matter.account_balances.length > 0 && (
          <DetailSection title="Account balances">
            <ul className="space-y-2">
              {matter.account_balances.map((b, i) => (
                <li key={b.id ?? i} className="text-sm text-slate-700">
                  {b.name ?? b.type}: {b.balance != null ? b.balance : '—'}
                </li>
              ))}
            </ul>
          </DetailSection>
        )}

        {matter.custom_rate?.rates && matter.custom_rate.rates.length > 0 && (
          <DetailSection title="Custom rates">
            <ul className="space-y-2">
              {matter.custom_rate.rates.map((r, i) => (
                <li key={i} className="text-sm text-slate-700">
                  Rate: {r.rate ?? '—'}
                  {r.award != null && `, Award: ${r.award}`}
                  {r.note && ` — ${r.note}`}
                </li>
              ))}
            </ul>
          </DetailSection>
        )}
      </div>
    </div>
  )
}

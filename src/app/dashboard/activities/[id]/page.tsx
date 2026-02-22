'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import axios from 'axios'
import { AUTH_TOKEN_KEY } from '@/lib/clio'

type ActivityDetail = {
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
  matter?: { id?: number; display_number?: string; description?: string }
  user?: { id?: number; name?: string; email?: string }
  contact?: { id?: number; name?: string }
  activity_description?: { id?: number; name?: string }
  [key: string]: unknown
}

/** Fields to request from Clio for the activity detail view */
const ACTIVITY_DETAIL_FIELDS = [
  'id',
  'etag',
  'type',
  'date',
  'quantity_in_hours',
  'rounded_quantity_in_hours',
  'quantity',
  'rounded_quantity',
  'quantity_redacted',
  'price',
  'note',
  'flat_rate',
  'billed',
  'on_bill',
  'total',
  'contingency_fee',
  'created_at',
  'updated_at',
  'reference',
  'non_billable',
  'non_billable_total',
  'no_charge',
  'tax_setting',
  'matter',
  'user',
  'activity_description',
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

export default function ActivityDetailPage() {
  const params = useParams()
  const id = params?.id as string
  const [activity, setActivity] = useState<ActivityDetail | null>(null)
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
      .get<{ data: ActivityDetail }>(`/api/clio/activities/${id}`, {
        headers: { Authorization: `Bearer ${tokens.access_token}` },
        params: { fields: ACTIVITY_DETAIL_FIELDS },
      })
      .then((res) => setActivity(res.data?.data ?? null))
      .catch((err) => {
        const msg =
          err?.response?.data?.error ??
          err?.response?.data?.error_description ??
          err?.message ??
          'Failed to load activity'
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

  if (error || !activity) {
    return (
      <div className="p-6">
        <Link href="/dashboard/activities" className="text-sm text-amber-600 hover:underline">
          ← Back to Activities
        </Link>
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
          {error ?? 'Activity not found'}
        </div>
      </div>
    )
  }

  return (
    <div className="p-6">
      <Link href="/dashboard/activities" className="text-sm text-amber-600 hover:underline">
        ← Back to Activities
      </Link>

      <div className="mt-4 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-slate-800">
          Activity #{activity.id}
        </h1>
        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-sm text-slate-600">
          {activity.type ?? '—'}
        </span>
      </div>
      {activity.note && (
        <p className="mt-2 max-w-2xl text-slate-600">{activity.note}</p>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <DetailSection title="Overview">
          <dl className="divide-y divide-slate-100">
            <DlRow label="ID" value={activity.id} />
            <DlRow label="Type" value={activity.type} />
            <DlRow label="Date" value={activity.date} />
            <DlRow label="Reference" value={activity.reference} />
            <DlRow
              label="Quantity (hours)"
              value={activity.quantity_in_hours != null ? activity.quantity_in_hours : null}
            />
            <DlRow
              label="Rounded qty (hours)"
              value={activity.rounded_quantity_in_hours != null ? activity.rounded_quantity_in_hours : null}
            />
            <DlRow
              label="Quantity"
              value={activity.quantity != null ? activity.quantity : null}
            />
            <DlRow
              label="Quantity redacted"
              value={activity.quantity_redacted == null ? null : activity.quantity_redacted ? 'Yes' : 'No'}
            />
            <DlRow
              label="Created"
              value={activity.created_at ? new Date(activity.created_at).toLocaleString() : null}
            />
            <DlRow
              label="Updated"
              value={activity.updated_at ? new Date(activity.updated_at).toLocaleString() : null}
            />
          </dl>
        </DetailSection>

        <DetailSection title="Billing">
          <dl className="divide-y divide-slate-100">
            <DlRow label="Price" value={activity.price != null ? activity.price : null} />
            <DlRow label="Total" value={activity.total != null ? activity.total : null} />
            <DlRow
              label="Flat rate"
              value={activity.flat_rate == null ? null : activity.flat_rate ? 'Yes' : 'No'}
            />
            <DlRow
              label="Billed"
              value={activity.billed == null ? null : activity.billed ? 'Yes' : 'No'}
            />
            <DlRow
              label="On bill"
              value={activity.on_bill == null ? null : activity.on_bill ? 'Yes' : 'No'}
            />
            <DlRow
              label="Contingency fee"
              value={activity.contingency_fee == null ? null : activity.contingency_fee ? 'Yes' : 'No'}
            />
            <DlRow
              label="Non-billable"
              value={activity.non_billable == null ? null : activity.non_billable ? 'Yes' : 'No'}
            />
            <DlRow
              label="Non-billable total"
              value={activity.non_billable_total != null ? activity.non_billable_total : null}
            />
            <DlRow
              label="No charge"
              value={activity.no_charge == null ? null : activity.no_charge ? 'Yes' : 'No'}
            />
            <DlRow label="Tax setting" value={activity.tax_setting} />
          </dl>
        </DetailSection>

        {activity.matter && (
          <DetailSection title="Matter">
            <dl className="divide-y divide-slate-100">
              <DlRow label="Display number" value={activity.matter.display_number} />
              <DlRow label="Description" value={activity.matter.description} />
            </dl>
            {activity.matter.id != null && (
              <Link
                href={`/dashboard/matters/${activity.matter.id}`}
                className="mt-2 inline-block text-sm text-amber-600 hover:underline"
              >
                View matter →
              </Link>
            )}
          </DetailSection>
        )}

        {activity.user && (
          <DetailSection title="User">
            <p className="text-sm text-slate-700">
              {activity.user.name ?? `ID ${activity.user.id}`}
              {activity.user.email && (
                <span className="block text-slate-500">{activity.user.email}</span>
              )}
            </p>
          </DetailSection>
        )}

        {activity.contact && (
          <DetailSection title="Contact">
            <p className="text-sm text-slate-700">
              {activity.contact.name ?? `ID ${activity.contact.id}`}
            </p>
            {activity.contact.id != null && (
              <Link
                href={`/dashboard/contacts/${activity.contact.id}`}
                className="mt-2 inline-block text-sm text-amber-600 hover:underline"
              >
                View contact →
              </Link>
            )}
          </DetailSection>
        )}

        {activity.activity_description && (
          <DetailSection title="Activity description">
            <p className="text-sm text-slate-700">
              {activity.activity_description.name ?? `ID ${activity.activity_description.id}`}
            </p>
          </DetailSection>
        )}
      </div>
    </div>
  )
}

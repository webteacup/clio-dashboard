'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import axios from 'axios'
import { AUTH_TOKEN_KEY } from '@/lib/clio'

type ContactDetail = {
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
  primary_email_address?: string
  secondary_email_address?: string
  primary_phone_number?: string
  secondary_phone_number?: string
  is_client?: boolean
  is_bill_recipient?: boolean
  sales_tax_number?: string
  currency?: { id?: number; code?: string; sign?: string }
  activity_rates?: Array<{ id?: number; rate?: number; flat_rate?: boolean }>
  addresses?: Array<{
    id?: number
    street?: string
    city?: string
    province?: string
    postal_code?: string
    country?: string
    name?: string
    primary?: boolean
  }>
  email_addresses?: Array<{ id?: number; address?: string; name?: string; primary?: boolean }>
  phone_numbers?: Array<{ id?: number; number?: string; name?: string; primary?: boolean }>
  web_sites?: Array<{ id?: number; address?: string; name?: string; default_web_site?: boolean }>
  primary_work_address?: {
    street?: string
    city?: string
    province?: string
    postal_code?: string
    country?: string
  }
  primary_address?: {
    street?: string
    city?: string
    province?: string
    postal_code?: string
    country?: string
  }
  company?: { id?: number; name?: string }
  [key: string]: unknown
}

/** Fields to request from Clio for the contact detail view (reduces payload) */
const CONTACT_DETAIL_FIELDS = [
  'id',
  'etag',
  'name',
  'first_name',
  'middle_name',
  'last_name',
  'date_of_birth',
  'type',
  'created_at',
  'updated_at',
  'prefix',
  'title',
  'initials',
  'primary_email_address',
  'secondary_email_address',
  'primary_phone_number',
  'secondary_phone_number',
  'is_client',
  'is_bill_recipient',
  'sales_tax_number',
  'currency',
  'activity_rates',
  'addresses',
  'email_addresses',
  'phone_numbers',
  'web_sites',
  'primary_work_address',
  'primary_address',
  'company',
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
      <dt className="w-40 shrink-0 font-medium text-slate-500">{label}</dt>
      <dd className="text-slate-800">{value}</dd>
    </div>
  )
}

export default function ContactDetailPage() {
  const params = useParams()
  const id = params?.id as string
  const [contact, setContact] = useState<ContactDetail | null>(null)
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
      .get<{ data: ContactDetail }>(`/api/clio/contacts/${id}`, {
        headers: { Authorization: `Bearer ${tokens.access_token}` },
        params: { fields: CONTACT_DETAIL_FIELDS },
      })
      .then((res) => setContact(res.data?.data ?? null))
      .catch((err) => {
        const msg =
          err?.response?.data?.error ??
          err?.response?.data?.error_description ??
          err?.message ??
          'Failed to load contact'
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

  if (error || !contact) {
    return (
      <div className="p-6">
        <Link
          href="/dashboard/contacts"
          className="text-sm text-amber-600 hover:underline"
        >
          ← Back to Contacts
        </Link>
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
          {error ?? 'Contact not found'}
        </div>
      </div>
    )
  }

  const formatAddr = (a: {
    street?: string
    city?: string
    province?: string
    postal_code?: string
    country?: string
  } | null) => {
    if (!a) return null
    const parts = [a.street, [a.city, a.province, a.postal_code].filter(Boolean).join(' '), a.country].filter(Boolean)
    return parts.length ? parts.join(', ') : null
  }

  return (
    <div className="p-6">
      <Link
        href="/dashboard/contacts"
        className="text-sm text-amber-600 hover:underline"
      >
        ← Back to Contacts
      </Link>

      <div className="mt-4 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-slate-800">
          {contact.name ?? `Contact #${contact.id}`}
        </h1>
        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-sm text-slate-600">
          {contact.type ?? '—'}
        </span>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <DetailSection title="Overview">
          <dl className="divide-y divide-slate-100">
            <DlRow label="ID" value={contact.id} />
            <DlRow label="Name" value={contact.name} />
            <DlRow label="First name" value={contact.first_name} />
            <DlRow label="Middle name" value={contact.middle_name} />
            <DlRow label="Last name" value={contact.last_name} />
            <DlRow label="Prefix" value={contact.prefix} />
            <DlRow label="Title" value={contact.title} />
            <DlRow label="Initials" value={contact.initials} />
            <DlRow label="Date of birth" value={contact.date_of_birth} />
            <DlRow label="Primary email" value={contact.primary_email_address} />
            <DlRow label="Secondary email" value={contact.secondary_email_address} />
            <DlRow label="Primary phone" value={contact.primary_phone_number} />
            <DlRow label="Secondary phone" value={contact.secondary_phone_number} />
            <DlRow
              label="Is client"
              value={contact.is_client == null ? null : contact.is_client ? 'Yes' : 'No'}
            />
            <DlRow
              label="Is bill recipient"
              value={contact.is_bill_recipient == null ? null : contact.is_bill_recipient ? 'Yes' : 'No'}
            />
            <DlRow label="Sales tax number" value={contact.sales_tax_number} />
            <DlRow
              label="Currency"
              value={
                contact.currency
                  ? [contact.currency.code, contact.currency.sign].filter(Boolean).join(' ') || null
                  : null
              }
            />
            <DlRow
              label="Created"
              value={contact.created_at ? new Date(contact.created_at).toLocaleString() : null}
            />
            <DlRow
              label="Updated"
              value={contact.updated_at ? new Date(contact.updated_at).toLocaleString() : null}
            />
          </dl>
        </DetailSection>

        <DetailSection title="Primary work address">
          {contact.primary_work_address ? (
            <p className="text-sm text-slate-700">
              {formatAddr(contact.primary_work_address) ?? '—'}
            </p>
          ) : contact.primary_address ? (
            <p className="text-sm text-slate-700">
              {formatAddr(contact.primary_address) ?? '—'}
            </p>
          ) : (
            <p className="text-sm text-slate-500">—</p>
          )}
        </DetailSection>

        {Array.isArray(contact.addresses) && contact.addresses.length > 0 && (
          <DetailSection title="Addresses">
            <ul className="space-y-3">
              {contact.addresses.map((addr, i) => (
                <li key={addr.id ?? i} className="text-sm text-slate-700">
                  {addr.name && <span className="font-medium text-slate-600">{addr.name}: </span>}
                  {formatAddr(addr) ?? '—'}
                  {addr.primary && (
                    <span className="ml-1 rounded bg-amber-100 px-1 text-xs text-amber-800">
                      Primary
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </DetailSection>
        )}

        {Array.isArray(contact.phone_numbers) && contact.phone_numbers.length > 0 && (
          <DetailSection title="Phone numbers">
            <ul className="space-y-2">
              {contact.phone_numbers.map((p, i) => (
                <li key={p.id ?? i} className="text-sm text-slate-700">
                  {p.name && <span className="font-medium text-slate-600">{p.name}: </span>}
                  {p.number ?? '—'}
                  {p.primary && (
                    <span className="ml-1 text-xs text-slate-500">(primary)</span>
                  )}
                </li>
              ))}
            </ul>
          </DetailSection>
        )}

        {Array.isArray(contact.email_addresses) && contact.email_addresses.length > 0 && (
          <DetailSection title="Email addresses">
            <ul className="space-y-2">
              {contact.email_addresses.map((e, i) => (
                <li key={e.id ?? i} className="text-sm text-slate-700">
                  {e.name && <span className="font-medium text-slate-600">{e.name}: </span>}
                  {e.address ?? '—'}
                  {e.primary && (
                    <span className="ml-1 text-xs text-slate-500">(primary)</span>
                  )}
                </li>
              ))}
            </ul>
          </DetailSection>
        )}

        {Array.isArray(contact.activity_rates) && contact.activity_rates.length > 0 && (
          <DetailSection title="Activity rates">
            <ul className="space-y-2">
              {contact.activity_rates.map((r, i) => (
                <li key={r.id ?? i} className="text-sm text-slate-700">
                  Rate: {r.rate != null ? r.rate : '—'}
                  {r.flat_rate && (
                    <span className="ml-1 text-xs text-slate-500">(flat)</span>
                  )}
                </li>
              ))}
            </ul>
          </DetailSection>
        )}

        {Array.isArray(contact.web_sites) && contact.web_sites.length > 0 && (
          <DetailSection title="Websites">
            <ul className="space-y-2">
              {contact.web_sites.map((w, i) => (
                <li key={w.id ?? i} className="text-sm">
                  {w.name && <span className="font-medium text-slate-600">{w.name}: </span>}
                  <a
                    href={w.address?.startsWith('http') ? w.address : `https://${w.address}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-amber-600 hover:underline"
                  >
                    {w.address ?? '—'}
                  </a>
                </li>
              ))}
            </ul>
          </DetailSection>
        )}

        {contact.company && (
          <DetailSection title="Company">
            <p className="text-sm text-slate-700">
              {contact.company.name ?? `ID ${contact.company.id}`}
            </p>
          </DetailSection>
        )}
      </div>
    </div>
  )
}

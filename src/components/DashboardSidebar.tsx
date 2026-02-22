'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { AUTH_TOKEN_KEY } from '@/lib/clio'

const nav = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/dashboard/profile', label: 'Profile' },
  { href: '/dashboard/matters', label: 'Matters' },
  { href: '/dashboard/contacts', label: 'Contacts' },
  { href: '/dashboard/activities', label: 'Activities' },
]

export function DashboardSidebar() {
  const pathname = usePathname()

  const disconnect = () => {
    localStorage.removeItem(AUTH_TOKEN_KEY)
    window.location.href = '/'
  }

  return (
    <aside className="flex w-56 flex-col border-r border-slate-200 bg-slate-50/50">
      <div className="flex flex-col gap-1 p-3">
        {nav.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
              pathname === href
                ? 'bg-amber-100 text-amber-900'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            {label}
          </Link>
        ))}
      </div>
      <div className="mt-auto border-t border-slate-200 p-3">
        <Link
          href="/"
          className="block rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-100"
        >
          Home
        </Link>
        <button
          type="button"
          onClick={disconnect}
          className="mt-1 w-full rounded-lg px-3 py-2 text-left text-sm text-slate-600 hover:bg-slate-100"
        >
          Disconnect
        </button>
      </div>
    </aside>
  )
}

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
    <aside className="flex w-56 flex-col border-r border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 px-4 py-4">
        <Link href="/dashboard" className="font-semibold text-slate-800 hover:text-amber-600">
          Clio Integration
        </Link>
      </div>
      <nav className="flex flex-1 flex-col gap-0.5 p-3">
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
      </nav>
      <div className="border-t border-slate-200 p-3">
        <Link
          href="/"
          className="block rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-100"
        >
          Home
        </Link>
        <button
          type="button"
          onClick={disconnect}
          className="mt-0.5 w-full rounded-lg px-3 py-2 text-left text-sm text-slate-600 hover:bg-slate-100"
        >
          Disconnect
        </button>
      </div>
    </aside>
  )
}

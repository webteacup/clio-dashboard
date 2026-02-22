'use client'

import { useEffect, useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import axios from 'axios'
import { AUTH_TOKEN_KEY } from '@/lib/clio'

function CallbackContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')
  const [message, setMessage] = useState('')

  useEffect(() => {
    const code = searchParams.get('code')
    const error = searchParams.get('error')

    if (error === 'access_denied') {
      setStatus('error')
      setMessage('You declined access. Try again from the home page.')
      return
    }

    if (!code) {
      setStatus('error')
      setMessage('No authorization code received.')
      return
    }

    axios
      .post<{ access_token: string; refresh_token?: string; expires_in: number; token_type: string }>(
        '/api/clio/token',
        { code }
      )
      .then(({ data }) => {
        localStorage.setItem(AUTH_TOKEN_KEY, JSON.stringify(data))
        setStatus('success')
        setMessage('Connected! Redirecting…')
        setTimeout(() => router.replace('/dashboard'), 1500)
      })
      .catch((err) => {
        setStatus('error')
        const msg =
          err?.response?.data?.error ??
          err?.response?.data?.error_description ??
          err?.message ??
          'Token exchange failed.'
        setMessage(String(msg))
      })
  }, [searchParams, router])

  return (
    <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm text-center">
      {status === 'loading' && (
        <>
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-slate-300 border-t-amber-500" />
          <p className="mt-4 text-slate-600">Completing sign in…</p>
        </>
      )}
      {status === 'success' && <p className="text-emerald-600 font-medium">{message}</p>}
      {status === 'error' && (
        <>
          <p className="text-red-600">{message}</p>
          <a href="/" className="mt-4 inline-block text-amber-600 hover:underline">
            Back to home
          </a>
        </>
      )}
    </div>
  )
}

export default function AuthCallbackPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4">
      <Suspense
        fallback={
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-slate-300 border-t-amber-500" />
        }
      >
        <CallbackContent />
      </Suspense>
    </div>
  )
}

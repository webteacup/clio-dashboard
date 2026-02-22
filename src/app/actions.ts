'use server'

import { redirect } from 'next/navigation'
import { clioConfig } from '@/lib/clio'

/**
 * Redirect browser to Clio OAuth authorize URL.
 * @see https://docs.developers.clio.com/api-docs/clio-manage/authorization/
 */
export async function redirectToClioAuthorize() {
  const params = new URLSearchParams({
    response_type: 'code',
    client_id: clioConfig.clientId,
    redirect_uri: clioConfig.redirectUri,
    redirect_on_decline: 'true',
  })
  const url = `${clioConfig.authorizeUrl}?${params.toString()}`
  redirect(url)
}

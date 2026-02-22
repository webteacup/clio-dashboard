/**
 * Clio OAuth config (client-safe and server env).
 * @see https://docs.developers.clio.com/api-docs/clio-manage/authorization/
 */

const CLIO_BASE =
  process.env.NEXT_PUBLIC_CLIO_BASE_URL ?? 'https://app.clio.com'

export const clioConfig = {
  authorizeUrl: `${CLIO_BASE}/oauth/authorize`,
  tokenUrl: `${CLIO_BASE}/oauth/token`,
  apiBase: `${CLIO_BASE}/api/v4`,
  clientId: process.env.NEXT_PUBLIC_CLIO_CLIENT_ID ?? '',
  redirectUri: process.env.NEXT_PUBLIC_CLIO_REDIRECT_URI ?? '',
} as const

export const AUTH_TOKEN_KEY = 'clio_tokens'

export type ClioTokens = {
  access_token: string
  refresh_token?: string
  expires_in: number
  token_type: string
}

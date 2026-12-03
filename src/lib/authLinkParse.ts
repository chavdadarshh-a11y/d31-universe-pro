/**
 * Email-link redirects (magic link, confirm, reset password) come back to the app in three shapes:
 *   1. error in the URL hash   …/beta/#error=access_denied&error_code=otp_expired&error_description=…&sb=
 *   2. error in the query      …/beta/?error=access_denied&error_code=otp_expired&…
 *   3. our own safe link       …/beta/#/auth/confirm?token_hash=…&type=email   (opened by a person, checked in the app)
 * This file only reads those shapes (no browser calls) so it can be unit-tested.
 */
import type { StringKey } from '../i18n'

export type AuthIssueKind = 'expired' | 'failed' | 'rate' | 'other'
export type EmailOtpType = 'email' | 'magiclink' | 'recovery' | 'signup' | 'invite' | 'email_change'

export type AuthRedirect =
  | { kind: 'none' }
  | { kind: 'error'; issue: AuthIssueKind; code: string; description: string; search: string }
  | { kind: 'verify'; tokenHash: string; type: EmailOtpType; search: string }

const TYPES: EmailOtpType[] = ['email', 'magiclink', 'recovery', 'signup', 'invite', 'email_change']

/** Which friendly message does a Supabase error code / text map to? */
export function issueOf(code: string, text: string): AuthIssueKind {
  const c = (code || '').toLowerCase()
  const s = (text || '').toLowerCase()
  if (c === 'otp_expired' || /invalid or has expired|expired|already been used|invalid or expired/.test(s)) return 'expired'
  if (c === 'over_email_send_rate_limit' || c === 'over_request_rate_limit' || /rate limit|too many requests|security purposes/.test(s)) return 'rate'
  if (/code verifier|pkce|flow state|bad_code_verifier/.test(s) || c === 'flow_state_not_found' || c === 'bad_code_verifier') return 'failed'
  return 'other'
}

export function issueKey(i: AuthIssueKind): StringKey {
  return i === 'expired' ? 'authLinkExpired' : i === 'rate' ? 'authRateLimit' : i === 'failed' ? 'authLinkOtherBrowser' : 'authLinkProblem'
}

function dropParams(search: string, names: string[]): string {
  const p = new URLSearchParams(search)
  for (const n of names) p.delete(n)
  const s = p.toString()
  return s ? `?${s}` : ''
}

/** Read `location.search` + `location.hash` once, at startup. */
export function parseAuthRedirect(search: string, hash: string): AuthRedirect {
  const q = new URLSearchParams(search)
  const h = hash.replace(/^#/, '')

  // 3) our token_hash link  #/auth/confirm?token_hash=…&type=…
  if (/^\/auth\/confirm(\?|$)/.test(h)) {
    const hp = new URLSearchParams(h.includes('?') ? h.slice(h.indexOf('?') + 1) : '')
    const tokenHash = hp.get('token_hash') || ''
    const type = (hp.get('type') || 'email') as EmailOtpType
    if (tokenHash && TYPES.includes(type)) return { kind: 'verify', tokenHash, type, search }
    return { kind: 'error', issue: 'expired', code: 'otp_expired', description: '', search }
  }

  // 1) error in the hash (Supabase puts it right after '#', not behind a '/' route)
  if (h && !h.startsWith('/')) {
    const hp = new URLSearchParams(h.replace(/&sb=$/, ''))
    const err = hp.get('error') || hp.get('error_code')
    if (err) {
      const code = hp.get('error_code') || err
      const description = hp.get('error_description') || ''
      return { kind: 'error', issue: issueOf(code, description), code, description, search }
    }
  }

  // 2) error in the query
  if (q.get('error') || q.get('error_code')) {
    const code = q.get('error_code') || q.get('error') || ''
    const description = q.get('error_description') || ''
    return { kind: 'error', issue: issueOf(code, description), code, description, search: dropParams(search, ['error', 'error_code', 'error_description']) }
  }
  return { kind: 'none' }
}

/** Page-view paths must never contain link tokens or error text. */
export function safePath(path: string): string {
  return /^\/?(error|error_code|access_token|refresh_token|token_hash|code|type)=/.test(path) || /token_hash|access_token/.test(path) ? '/auth' : path
}

/** A raw Supabase error → a message a person can act on. Unknown errors keep their own text. */
export function friendlyAuthError(e: unknown, t: (k: StringKey) => string): string {
  const msg = e instanceof Error ? e.message : String(e)
  const code = typeof e === 'object' && e && 'code' in e ? String((e as { code?: unknown }).code || '') : ''
  const kind = issueOf(code, msg)
  return kind === 'rate' || kind === 'expired' ? t(issueKey(kind)) : msg
}

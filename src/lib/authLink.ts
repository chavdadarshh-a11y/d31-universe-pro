/**
 * Catches email-link problems wherever they land, BEFORE the router or Supabase look at the URL:
 *  - Supabase error redirects (#error=…otp_expired…, ?error=…) → clean URL → sign-in screen with a clear message
 *  - our safe link  #/auth/confirm?token_hash=…  → the app signs the person in itself (a mail scanner that only
 *    opens the link cannot use it up, because nothing happens until this code runs in a real browser)
 *  - a failed ?code= exchange (link opened in another browser than the one that asked for it) → clear message
 * Imported by supabase.ts so it runs first.
 */
import { create } from 'zustand'
import { isLive } from './env'
import { parseAuthRedirect, issueOf, type AuthIssueKind, type AuthRedirect, type EmailOtpType } from './authLinkParse'

type IssueState = { issue: AuthIssueKind | null; set: (i: AuthIssueKind | null) => void }
export const useAuthIssue = create<IssueState>((set) => ({ issue: null, set: (issue) => set({ issue }) }))

let pending: Extract<AuthRedirect, { kind: 'verify' }> | null = null
let hadCode = false // the page was opened with ?code=… (PKCE email link)

function hasVerifier(): boolean {
  try {
    for (let i = 0; i < localStorage.length; i++) if (localStorage.key(i)?.endsWith('-code-verifier')) return true
  } catch { /* storage blocked */ }
  return false
}

function capture(runtime = false) {
  if (typeof window === 'undefined') return
  try {
    if (!runtime) hadCode = new URLSearchParams(window.location.search).has('code')
    const r = parseAuthRedirect(window.location.search, window.location.hash)
    if (r.kind === 'none') {
      // ?code=… but this browser never asked for a link (no PKCE verifier saved): Supabase would ignore it silently
      if (!runtime && hadCode && isLive && !hasVerifier()) {
        useAuthIssue.setState({ issue: 'failed' })
        const u = new URL(window.location.href)
        u.searchParams.delete('code')
        window.history.replaceState(null, '', `${u.pathname}${u.search}#/auth`)
      }
      return
    }
    const base = window.location.pathname
    if (r.kind === 'error') {
      useAuthIssue.setState({ issue: r.issue })
      window.history.replaceState(null, '', `${base}${r.search}#/auth`)
      if (runtime) window.dispatchEvent(new HashChangeEvent('hashchange')) // the page was already open: tell the router
    } else {
      pending = r
      // remove the token from the address bar and history straight away
      window.history.replaceState(null, '', `${base}${r.search}#/home`)
      if (runtime) window.dispatchEvent(new HashChangeEvent('hashchange'))
    }
  } catch { /* never block the app */ }
}
capture()

/** The app was already open when the link was tapped (only the #hash changed): handle it the same way. */
let runner: (() => void) | null = null
export function watchEmailLinks(run: () => void) { runner = run }
if (typeof window !== 'undefined') window.addEventListener('hashchange', () => { capture(true); if (pending) runner?.() })

/** Called by initAuth before the session is read. Signs the person in from a token_hash link. */
export async function finishEmailLink(
  client: { auth: { verifyOtp: (p: { token_hash: string; type: EmailOtpType }) => Promise<{ error: { message: string; code?: string } | null }> } },
  onDone: (ok: boolean) => void,
) {
  if (!pending) return
  const p = pending
  pending = null
  const { error } = await client.auth.verifyOtp({ token_hash: p.tokenHash, type: p.type })
  if (error) useAuthIssue.setState({ issue: issueOf(error.code || '', error.message) === 'other' ? 'expired' : issueOf(error.code || '', error.message) })
  onDone(!error)
}

/** Called with the result of supabase.auth.initialize(): a failed ?code= exchange must not be silent. Returns true when it showed a problem. */
export function reportInitError(error: { message?: string; code?: string; name?: string } | null | undefined): boolean {
  if (!error || !hadCode) return false
  const issue = issueOf(error.code || '', `${error.name || ''} ${error.message || ''}`)
  useAuthIssue.setState({ issue: issue === 'other' ? 'failed' : issue })
  try {
    const u = new URL(window.location.href)
    u.searchParams.delete('code')
    window.history.replaceState(null, '', `${u.pathname}${u.search}#/auth`)
  } catch { /* ignore */ }
  return true
}

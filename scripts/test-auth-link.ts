// Email-link problems: Supabase error redirects, our token_hash link, friendly messages, safe page-view paths.
import { parseAuthRedirect, issueOf, issueKey, friendlyAuthError, safePath } from '../src/lib/authLinkParse.ts'

let fails = 0
const ok = (n: string, c: boolean, x = '') => { console.log(`${c ? '✓' : '✗ FAIL'} ${n}${x ? ' — ' + x : ''}`); if (!c) fails++ }

// 1) the exact redirect that sent a real visitor to a 404 screen (hash, not a route)
const a = parseAuthRedirect('', '#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired&sb=')
ok('hash otp_expired → expired', a.kind === 'error' && a.issue === 'expired' && a.code === 'otp_expired', JSON.stringify(a))
const b = parseAuthRedirect('', '#error=server_error&error_code=unexpected_failure&error_description=Database+error+finding+user+from+email+link&sb=')
ok('hash server_error → other (friendly generic text)', b.kind === 'error' && b.issue === 'other')
// 2) query form
const c = parseAuthRedirect('?error=access_denied&error_code=otp_expired&error_description=x&keep=1', '')
ok('query otp_expired → expired, keeps other params', c.kind === 'error' && c.issue === 'expired' && c.search === '?keep=1', c.kind === 'error' ? c.search : '')
// 3) normal URLs are untouched
ok('plain route is not an auth redirect', parseAuthRedirect('', '#/home').kind === 'none')
ok('route with query is not an auth redirect', parseAuthRedirect('?src=twa', '#/library?tab=shoot').kind === 'none')
ok('empty hash', parseAuthRedirect('', '').kind === 'none')
ok('?code= alone is left to Supabase', parseAuthRedirect('?code=abc', '').kind === 'none')
// 4) our link
const d = parseAuthRedirect('', '#/auth/confirm?token_hash=abc123&type=email')
ok('token_hash link → verify', d.kind === 'verify' && d.tokenHash === 'abc123' && d.type === 'email')
const e = parseAuthRedirect('', '#/auth/confirm?token_hash=zzz&type=recovery')
ok('recovery type accepted', e.kind === 'verify' && e.type === 'recovery')
const f = parseAuthRedirect('', '#/auth/confirm?token_hash=zzz&type=evil')
ok('unknown type is refused', f.kind === 'error')
const g = parseAuthRedirect('', '#/auth/confirm')
ok('confirm link without token → expired message, no crash', g.kind === 'error' && g.issue === 'expired')
// 5) messages
ok('rate limit text → rate', issueOf('', 'email rate limit exceeded') === 'rate')
ok('rate limit code → rate', issueOf('over_email_send_rate_limit', '') === 'rate')
ok('"For security purposes, you can only request this after 52 seconds" → rate', issueOf('', 'For security purposes, you can only request this after 52 seconds.') === 'rate')
ok('PKCE verifier missing → failed', issueOf('', 'PKCE code verifier not found in storage') === 'failed')
ok('invalid password is NOT rewritten', issueOf('invalid_credentials', 'Invalid login credentials') === 'other')
const T = (k: string) => `T(${k})`
ok('friendly: rate limit', friendlyAuthError(Object.assign(new Error('email rate limit exceeded'), { code: 'over_email_send_rate_limit' }), T as never) === 'T(authRateLimit)')
ok('friendly: expired', friendlyAuthError(new Error('Email link is invalid or has expired'), T as never) === 'T(authLinkExpired)')
ok('friendly: other errors keep their own text', friendlyAuthError(new Error('Invalid login credentials'), T as never) === 'Invalid login credentials')
ok('issueKey maps every kind', (['expired', 'failed', 'rate', 'other'] as const).every((k) => issueKey(k).startsWith('auth')))
// 6) analytics never stores link tokens / error text as a page path
ok('page path: error text → /auth', safePath('/error=access_denied&error_code=otp_expired&error_description=x') === '/auth')
ok('page path: token_hash → /auth', safePath('/auth/confirm?token_hash=abc') === '/auth')
ok('page path: access_token → /auth', safePath('/access_token=abc&refresh_token=def') === '/auth')
ok('page path: normal paths untouched', safePath('/library/pull-up') === '/library/pull-up' && safePath('/home') === '/home')

if (fails) { console.log(`\n${fails} failed`); process.exit(1) }
console.log('\nAuth link checks passed')

/**
 * Owner login that never drops by itself (t261u).
 *  • The owner's Supabase session is copied to IndexedDB whenever it is saved, and put back if localStorage
 *    lost it (browser clean-up, "Remember me" off, beta/live sharing) — unless the owner tapped Sign out.
 *  • On this phone, once the owner signed in with a password, that password is kept (only on this device) and
 *    reused if the phone was logged out, so the owner is signed straight back in.
 *  • If the owner signs in on "Create account" with an email that already exists, it signs in with that password.
 * Nothing here changes any screen.
 */
import { OWNER_EMAILS } from '../config/access'

const isOwner = (e: unknown) => typeof e === 'string' && OWNER_EMAILS.includes(e.trim().toLowerCase())
const OUT_KEY = 'd31-owner-out' // set only by an explicit owner Sign out
const PW_KEY = 'd31-owner-k' // this device only
const DB = 'd31-owner-session', STORE = 'kv', ROW = 'session'

const rawGet = (k: string) => { try { return Storage.prototype.getItem.call(localStorage, k) } catch { return null } }
const rawSet = (k: string, v: string) => { try { Storage.prototype.setItem.call(localStorage, k, v) } catch { /* ignore */ } }
const rawDel = (k: string) => { try { Storage.prototype.removeItem.call(localStorage, k) } catch { /* ignore */ } }

function tokenKey(): string | null {
  try {
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && /^sb-.*-auth-token$/.test(k)) return k }
  } catch { /* ignore */ }
  return null
}
export function decodeStoredSession(v: string | null) { return decode(v) as { access_token?: string; refresh_token?: string; user?: { email?: string } } | null }
function decode(v: string | null): Record<string, unknown> | null {
  if (!v) return null
  try {
    if (v.startsWith('base64-')) { const b = atob(v.slice(7).replace(/-/g, '+').replace(/_/g, '/')); return JSON.parse(new TextDecoder().decode(Uint8Array.from(b, (c) => c.charCodeAt(0)))) }
    return JSON.parse(v)
  } catch { return null }
}
const emailOf = (s: Record<string, unknown> | null) => (s?.user as { email?: string } | undefined)?.email

function idb(): Promise<IDBDatabase | null> {
  return new Promise((res) => {
    try {
      const r = indexedDB.open(DB, 1)
      r.onupgradeneeded = () => { r.result.createObjectStore(STORE) }
      r.onsuccess = () => res(r.result)
      r.onerror = () => res(null)
    } catch { res(null) }
  })
}
async function idbGet(): Promise<{ key: string; value: string } | null> {
  const db = await idb(); if (!db) return null
  return new Promise((res) => { try { const q = db.transaction(STORE).objectStore(STORE).get(ROW); q.onsuccess = () => res(q.result ?? null); q.onerror = () => res(null) } catch { res(null) } })
}
async function idbSet(v: { key: string; value: string } | null) {
  const db = await idb(); if (!db) return
  await new Promise<void>((res) => { try { const tx = db.transaction(STORE, 'readwrite'); if (v) tx.objectStore(STORE).put(v, ROW); else tx.objectStore(STORE).delete(ROW); tx.oncomplete = () => res(); tx.onerror = () => res() } catch { res() } })
}

/** Copy the owner's saved session to IndexedDB (called whenever localStorage saves it). */
export function backupOwnerSession(key: string, value: string) {
  if (!/^sb-.*-auth-token$/.test(key)) return
  if (!isOwner(emailOf(decode(value)))) return
  rawDel(OUT_KEY)
  void idbSet({ key, value })
}

export const ownerSignedOutHere = () => rawGet(OUT_KEY) === '1'

/** Put the owner's session back into localStorage when it is missing and the owner did not sign out. */
export async function restoreOwnerSession(): Promise<boolean> {
  if (ownerSignedOutHere()) return false
  const k = tokenKey()
  if (k && decode(rawGet(k))) return false
  const b = await idbGet()
  if (!b || !isOwner(emailOf(decode(b.value)))) return false
  rawSet(b.key, b.value)
  return true
}

/** The owner tapped Sign out: forget the device copies so it stays signed out until the next sign-in. */
export async function ownerExplicitSignOut(email: string | undefined) {
  if (!isOwner(email)) return
  rawSet(OUT_KEY, '1')
  rawDel(PW_KEY)
  await idbSet(null)
}

const pack = (s: string) => btoa(String.fromCharCode(...new TextEncoder().encode(s)))
const unpack = (s: string) => new TextDecoder().decode(Uint8Array.from(atob(s), (c) => c.charCodeAt(0)))

/** Remember the owner's password on this device after a successful owner sign-in / password set. */
export function rememberOwnerPassword(email: string, password: string) {
  if (!isOwner(email) || !password) return
  rawSet(PW_KEY, pack(JSON.stringify({ e: email.trim().toLowerCase(), p: password })))
  rawDel(OUT_KEY)
}
function savedOwnerPassword(): { e: string; p: string } | null {
  try { const v = rawGet(PW_KEY); return v ? JSON.parse(unpack(v)) : null } catch { return null }
}

type Client = { auth: {
  getSession: () => Promise<{ data: { session: unknown } }>
  setSession: (s: { access_token: string; refresh_token: string }) => Promise<{ data: { session: unknown }; error: unknown }>
  signInWithPassword: (c: { email: string; password: string }) => Promise<{ data: { session: unknown }; error: unknown }>
} }

/** Logged out on this phone and not by choice → sign the owner back in with the password saved on this device. */
export async function reloginOwner(sb: Client): Promise<boolean> {
  if (ownerSignedOutHere()) return false
  const saved = savedOwnerPassword()
  if (!saved || !isOwner(saved.e)) return false
  try {
    const { data } = await sb.auth.getSession()
    if (data.session) return false
    const r = await sb.auth.signInWithPassword({ email: saved.e, password: saved.p })
    if (r.error) { rawDel(PW_KEY); return false } // password changed elsewhere: forget it
    return Boolean(r.data.session)
  } catch { return false }
}

export const isOwnerEmail = isOwner

/** Watch localStorage so every save of the owner's session is copied to IndexedDB. */
export function watchOwnerSessionWrites() {
  if (typeof Storage === 'undefined') return
  const proto = Storage.prototype
  const set = proto.setItem, del = proto.removeItem
  proto.setItem = function (k: string, v: string) {
    const r = set.call(this, k, v)
    try { if (this === localStorage) backupOwnerSession(k, v) } catch { /* ignore */ }
    return r
  }
  void del
}

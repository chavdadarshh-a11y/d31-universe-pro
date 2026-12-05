/**
 * Pure daily-limit logic (no store, no React) so it can be unit-tested.
 * Counters live in localStorage under `d31-use:<scope>:<YYYY-MM-DD>` (scope = account id or "guest"), reset at local midnight.
 * The caps themselves come from config/limits.ts.
 */
import { LIMITS, type LimitKey } from '../config/limits.ts'
import type { PlanId } from '../types.ts'

export type ItemKey = 'clips' | 'pdfs' | 'photos'
export type Day = Partial<Record<LimitKey, number>> & { ids?: Partial<Record<ItemKey, string[]>> }

export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const storeKey = (scope: string, d = new Date()) => `d31-use:${scope}:${dayKey(d)}`

export function readDay(scope: string, d = new Date()): Day {
  try { return JSON.parse(localStorage.getItem(storeKey(scope, d)) || '{}') as Day } catch { return {} }
}
function writeDay(scope: string, v: Day, d = new Date()) {
  try { localStorage.setItem(storeKey(scope, d), JSON.stringify(v)) } catch { /* ignore */ }
}

export const capFor = (key: LimitKey, plan: PlanId): number | null => LIMITS[plan][key]
export const usedOn = (scope: string, key: LimitKey, d = new Date()) => readDay(scope, d)[key] ?? 0
export function leftOn(scope: string, key: LimitKey, plan: PlanId, d = new Date()): number | null {
  const cap = capFor(key, plan)
  return cap === null ? null : Math.max(0, cap - usedOn(scope, key, d))
}
/** Use one unit; false (and nothing used) when today's limit is already reached. */
export function useOne(scope: string, key: LimitKey, plan: PlanId, d = new Date()): boolean {
  const left = leftOn(scope, key, plan, d)
  if (left !== null && left <= 0) return false
  const v = { ...readDay(scope, d) }
  v[key] = (v[key] ?? 0) + 1
  writeDay(scope, v, d)
  return true
}
/** Clips / PDFs: reopening the same item the same day doesn't use another slot. */
export function openItem(scope: string, key: ItemKey, id: string, plan: PlanId, d = new Date()): boolean {
  const v = readDay(scope, d)
  const ids = v.ids?.[key] ?? []
  if (ids.includes(id)) return true
  const cap = capFor(key, plan)
  if (cap !== null && ids.length >= cap) return false
  writeDay(scope, { ...v, [key]: ids.length + 1, ids: { ...v.ids, [key]: [...ids, id] } }, d)
  return true
}
export function canOpen(scope: string, key: ItemKey, id: string, plan: PlanId, d = new Date()): boolean {
  const ids = readDay(scope, d).ids?.[key] ?? []
  const cap = capFor(key, plan)
  return ids.includes(id) || cap === null || ids.length < cap
}

/** Program week the user is on (1-based): one week = `daysPerWeek` finished workouts of that program. */
export function programWeek(p: { id: string; daysPerWeek: number }, sessions: { programId?: string }[]): number {
  return Math.floor(sessions.filter((x) => x.programId === p.id).length / Math.max(1, p.daysPerWeek)) + 1
}
export function programWeekLocked(p: { id: string; daysPerWeek: number }, sessions: { programId?: string }[], plan: PlanId): boolean {
  const cap = LIMITS[plan].programWeeks
  return cap !== null && programWeek(p, sessions) > cap
}

/** Mirror a server answer (use_limit / usage_today) into the device cache so "N left" labels match the server. */
export function setUsed(scope: string, key: LimitKey, used: number, items?: string[], d = new Date()) {
  const v = { ...readDay(scope, d) }
  v[key] = used
  if (items && key !== 'scans' && key !== 'coach') v.ids = { ...v.ids, [key]: items }
  writeDay(scope, v, d)
}

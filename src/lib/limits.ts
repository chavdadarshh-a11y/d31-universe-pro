/**
 * Daily usage counters for the limits in config/limits.ts.
 * Counted per account (or "guest") per local day. The tier itself (trial / paid / grant) comes from the
 * server via membership → effectivePlan(); the counters are kept on this device.
 */
import { useSyncExternalStore } from 'react'
import { useApp, effectivePlan } from '../store/app'
import { LIMITS, NEXT_TIER, type LimitKey, type TierLimits } from '../config/limits'
import type { PlanId } from '../types'

const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const storeKey = () => `d31-use:${useApp.getState().user?.id ?? 'guest'}:${dayKey()}`

type Day = Partial<Record<LimitKey, number>> & { ids?: Partial<Record<'clips' | 'pdfs', string[]>> }
const listeners = new Set<() => void>()
let cache: { k: string; v: Day } | null = null

function read(): Day {
  const k = storeKey()
  if (cache?.k === k) return cache.v
  let v: Day = {}
  try { v = JSON.parse(localStorage.getItem(k) || '{}') as Day } catch { v = {} }
  cache = { k, v }
  return v
}
function write(v: Day) {
  const k = storeKey()
  cache = { k, v }
  try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* ignore */ }
  listeners.forEach((l) => l())
}

export const currentPlan = (): PlanId => effectivePlan(useApp.getState().membership)
export const limitsFor = (plan: PlanId): TierLimits => LIMITS[plan]

/** Daily cap for a counter on this plan (null = no cap). */
export function capOf(key: LimitKey, plan: PlanId = currentPlan()): number | null {
  return LIMITS[plan][key]
}
export const usedToday = (key: LimitKey) => read()[key] ?? 0

/** Left today (null = no cap). */
export function leftToday(key: LimitKey, plan: PlanId = currentPlan()): number | null {
  const cap = capOf(key, plan)
  return cap === null ? null : Math.max(0, cap - usedToday(key))
}

/** Use one unit. Returns false (and uses nothing) when today's limit is already reached. */
export function tryUse(key: LimitKey, plan: PlanId = currentPlan()): boolean {
  const left = leftToday(key, plan)
  if (left !== null && left <= 0) return false
  const v = { ...read() }
  v[key] = (v[key] ?? 0) + 1
  write(v)
  return true
}

/** Clips / PDFs: the same item reopened the same day doesn't use another slot. */
export function tryOpenItem(key: 'clips' | 'pdfs', id: string, plan: PlanId = currentPlan()): boolean {
  const v = read()
  const ids = v.ids?.[key] ?? []
  if (ids.includes(id)) return true
  const cap = capOf(key, plan)
  if (cap !== null && ids.length >= cap) return false
  write({ ...v, [key]: ids.length + 1, ids: { ...v.ids, [key]: [...ids, id] } })
  return true
}
export const openedToday = (key: 'clips' | 'pdfs', id: string) => !!read().ids?.[key]?.includes(id)
/** Would opening this item be allowed right now (without using a slot)? */
export function canOpenItem(key: 'clips' | 'pdfs', id: string, plan: PlanId = currentPlan()): boolean {
  const ids = read().ids?.[key] ?? []
  const cap = capOf(key, plan)
  return ids.includes(id) || cap === null || ids.length < cap
}

export const nextTier = (plan: PlanId = currentPlan()) => NEXT_TIER[plan]

/** Re-render when a counter changes (and when the plan/account changes). */
export function useLimit(key: LimitKey) {
  const plan = useApp((s) => effectivePlan(s.membership))
  useApp((s) => s.user?.id)
  const used = useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l) }, () => usedToday(key))
  const cap = capOf(key, plan)
  return { plan, cap, used, left: cap === null ? null : Math.max(0, cap - used), next: NEXT_TIER[plan] }
}

/** test helper */
export function _resetLimits() { cache = null }

/** Program week the user is on (1-based): one week = `daysPerWeek` finished workouts of that program. */
export function programWeek(p: { id: string; daysPerWeek: number }, sessions: { programId?: string }[]): number {
  const done = sessions.filter((x) => x.programId === p.id).length
  return Math.floor(done / Math.max(1, p.daysPerWeek)) + 1
}
/** True when this tier's program-week limit (config/limits.ts → programWeeks) blocks the next workout. */
export function programWeekLocked(p: { id: string; daysPerWeek: number }, sessions: { programId?: string }[], plan: PlanId = currentPlan()): boolean {
  const cap = LIMITS[plan].programWeeks
  return cap !== null && programWeek(p, sessions) > cap
}

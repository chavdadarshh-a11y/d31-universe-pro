/**
 * Daily usage limits (config/limits.ts).
 * • Signed-in (Supabase) users: counted ON THE SERVER — use_limit() checks the real tier and increments atomically
 *   (migration 0016). The answer is mirrored into the device cache only for the "N left" labels.
 * • Guests (and a signed-in user whose request fails, e.g. offline): device-local counters (limitCore.ts).
 * QA: caps are lifted only inside an automated browser (navigator.webdriver) that also sets localStorage
 * `d31-limits-bypass` = "1". Real phones never have webdriver set.
 */
import { useEffect, useSyncExternalStore } from 'react'
import { useApp, effectivePlan } from '../store/app'
import { LIMITS, NEXT_TIER, type LimitKey, type TierLimits } from '../config/limits'
import * as core from './limitCore'
import { supabase } from './supabase'
import type { PlanId } from '../types'

const listeners = new Set<() => void>()
const scope = () => useApp.getState().user?.id ?? 'guest'
const bump = () => listeners.forEach((l) => l())
const bypass = () => { try { return typeof navigator !== 'undefined' && navigator.webdriver === true && localStorage.getItem('d31-limits-bypass') === '1' } catch { return false } }
const onServer = () => !!supabase && useApp.getState().user?.provider === 'supabase'

export const currentPlan = (): PlanId => effectivePlan(useApp.getState().membership)
export const limitsFor = (plan: PlanId): TierLimits => LIMITS[plan]

export function capOf(key: LimitKey, plan: PlanId = currentPlan()): number | null { return bypass() ? null : core.capFor(key, plan) }
export const usedToday = (key: LimitKey) => core.usedOn(scope(), key)
export function leftToday(key: LimitKey, plan: PlanId = currentPlan()): number | null { return bypass() ? null : core.leftOn(scope(), key, plan) }

type ServerAnswer = { ok: boolean; used: number; reason?: string }
async function askServer(key: LimitKey, item?: string): Promise<ServerAnswer | null> {
  if (!onServer()) return null
  try {
    const { data, error } = await supabase!.rpc('use_limit', { p_key: key, p_item: item ?? null })
    const r = data as ServerAnswer | null
    if (error || !r || (r.reason && r.reason !== 'limit')) return null
    return r
  } catch { return null }
}

/** True when one more use of a daily counter is allowed today — checks only, nothing is spent (spend it after the action succeeds). */
export function canSpend(key: LimitKey, plan: PlanId = currentPlan()): boolean {
  const left = leftToday(key, plan)
  return left === null || left > 0
}
/** Spend one unit of a daily counter. Resolves false (nothing spent) when today's limit is reached. */
export async function spend(key: LimitKey, plan: PlanId = currentPlan()): Promise<boolean> {
  if (bypass()) return true
  const r = await askServer(key)
  if (r) { core.setUsed(scope(), key, r.used); bump(); return r.ok }
  const ok = core.useOne(scope(), key, plan); bump(); return ok
}
/** Open a clip / PDF / photo. Reopening the same item the same day is free. */
export async function spendItem(key: core.ItemKey, id: string, plan: PlanId = currentPlan()): Promise<boolean> {
  if (bypass()) return true
  const r = await askServer(key, id) // signed-in: the server decides (its list of today's items is the truth, not the device cache)
  if (!r && core.readDay(scope()).ids?.[key]?.includes(id)) return true
  if (r) { const v = core.readDay(scope()); core.setUsed(scope(), key, r.used, r.ok ? [...new Set([...(v.ids?.[key] ?? []), id])] : v.ids?.[key]); bump(); return r.ok }
  const ok = core.openItem(scope(), key, id, plan); bump(); return ok
}
export const canOpenItem = (key: core.ItemKey, id: string, plan: PlanId = currentPlan()) => bypass() || core.canOpen(scope(), key, id, plan)
export const nextTier = (plan: PlanId = currentPlan()) => NEXT_TIER[plan]

/** Pull today's server counts into the device cache (signed-in users). */
let synced = ''
export async function syncUsage() {
  if (!onServer()) return
  const k = `${scope()}:${core.dayKey()}`
  if (synced === k) return
  synced = k
  try {
    const { data, error } = await supabase!.rpc('usage_today')
    if (error || !data) return
    for (const [key, v] of Object.entries(data as Record<string, { used: number; items: string[] }>)) core.setUsed(scope(), key as LimitKey, v.used, v.items)
    bump()
  } catch { /* offline: keep the cache */ }
}

/** Re-render when a counter changes (and when the plan/account changes). */
export function useLimit(key: LimitKey) {
  const plan = useApp((s) => effectivePlan(s.membership))
  const uid = useApp((s) => s.user?.id)
  useEffect(() => { void syncUsage() }, [uid])
  const used = useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l) } }, () => usedToday(key))
  const cap = capOf(key, plan)
  return { plan, cap, used, left: cap === null ? null : Math.max(0, cap - used), next: NEXT_TIER[plan] }
}

export const programWeek = core.programWeek
/** True when this tier's program-week limit (config/limits.ts → programWeeks) blocks the next workout. */
export const programWeekLocked = (p: { id: string; daysPerWeek: number }, sessions: { programId?: string }[], plan: PlanId = currentPlan()) =>
  !bypass() && core.programWeekLocked(p, sessions, plan)

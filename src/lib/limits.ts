/**
 * Daily usage counters for the limits in config/limits.ts (React/store wrapper around limitCore.ts).
 * Counted per account (or "guest") per local day. The tier itself (trial / paid / grant) comes from the
 * server via membership → effectivePlan(); the counters are kept on this device.
 * QA/testing: the caps are lifted only inside an automated browser (navigator.webdriver) that also sets localStorage `d31-limits-bypass` = "1".
 * Real phones never have webdriver set, so real users always get their caps. QA leaves the flag off when it tests the caps themselves.
 */
import { useSyncExternalStore } from 'react'
import { useApp, effectivePlan } from '../store/app'
import { LIMITS, NEXT_TIER, type LimitKey, type TierLimits } from '../config/limits'
import * as core from './limitCore'
import type { PlanId } from '../types'

const listeners = new Set<() => void>()
const scope = () => useApp.getState().user?.id ?? 'guest'
const bump = () => listeners.forEach((l) => l())
/** Test hook only (see header). */
const bypass = () => { try { return typeof navigator !== 'undefined' && navigator.webdriver === true && localStorage.getItem('d31-limits-bypass') === '1' } catch { return false } }

export const currentPlan = (): PlanId => effectivePlan(useApp.getState().membership)
export const limitsFor = (plan: PlanId): TierLimits => LIMITS[plan]

/** Daily cap for a counter on this plan (null = no cap). */
export function capOf(key: LimitKey, plan: PlanId = currentPlan()): number | null { return bypass() ? null : core.capFor(key, plan) }
export const usedToday = (key: LimitKey) => core.usedOn(scope(), key)
export function leftToday(key: LimitKey, plan: PlanId = currentPlan()): number | null {
  if (bypass()) return null
  return core.leftOn(scope(), key, plan)
}
export function tryUse(key: LimitKey, plan: PlanId = currentPlan()): boolean {
  if (bypass()) return true
  const ok = core.useOne(scope(), key, plan); bump(); return ok
}
export function tryOpenItem(key: 'clips' | 'pdfs', id: string, plan: PlanId = currentPlan()): boolean {
  if (bypass()) return true
  const ok = core.openItem(scope(), key, id, plan); bump(); return ok
}
export const canOpenItem = (key: 'clips' | 'pdfs', id: string, plan: PlanId = currentPlan()) => bypass() || core.canOpen(scope(), key, id, plan)
export const nextTier = (plan: PlanId = currentPlan()) => NEXT_TIER[plan]

/** Re-render when a counter changes (and when the plan/account changes). */
export function useLimit(key: LimitKey) {
  const plan = useApp((s) => effectivePlan(s.membership))
  useApp((s) => s.user?.id)
  const used = useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l) } }, () => usedToday(key))
  const cap = capOf(key, plan)
  return { plan, cap, used, left: cap === null ? null : Math.max(0, cap - used), next: NEXT_TIER[plan] }
}

export const programWeek = core.programWeek
/** True when this tier's program-week limit (config/limits.ts → programWeeks) blocks the next workout. */
export const programWeekLocked = (p: { id: string; daysPerWeek: number }, sessions: { programId?: string }[], plan: PlanId = currentPlan()) =>
  !bypass() && core.programWeekLocked(p, sessions, plan)

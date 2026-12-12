// Auto-Deload guardrail (pure): a suggestion only, never forced. L3+, 4 hard weeks (RPE 8+), or low readiness + many sessions.
import type { CheckIn, DeloadState, WorkoutSession } from '../types'

const DAY = 86400000
export const DELOAD_DAYS = 7
export const DELOAD_FACTOR = 0.6

export function deloadActive(st: DeloadState | undefined, now = new Date()): boolean {
  return !!st?.acceptedAt && now.getTime() - Date.parse(st.acceptedAt) < DELOAD_DAYS * DAY
}

function hardSession(s: WorkoutSession): boolean {
  const r = s.exercises.flatMap((e) => e.sets.filter((x) => x.done && (x.type ?? 'working') !== 'warmup' && typeof x.rpe === 'number').map((x) => x.rpe as number))
  return r.length >= 3 && r.reduce((a, b) => a + b, 0) / r.length >= 8
}

export function deloadDue(level: number, sessions: WorkoutSession[], checkins: CheckIn[], st: DeloadState | undefined, now = new Date()): boolean {
  const t = now.getTime()
  if (level < 3 || deloadActive(st, now)) return false
  if (st?.skippedAt && t - Date.parse(st.skippedAt) < 14 * DAY) return false
  if (st?.acceptedAt && t - Date.parse(st.acceptedAt) < 42 * DAY) return false
  let hardWeeks = 0
  for (let w = 0; w < 4; w++) {
    const n = sessions.filter((s) => { const x = Date.parse(s.startedAt); return x <= t - w * 7 * DAY && x > t - (w + 1) * 7 * DAY && hardSession(s) }).length
    if (n >= 2) hardWeeks++
  }
  if (hardWeeks >= 4) return true
  const recent = sessions.filter((s) => Date.parse(s.startedAt) > t - 28 * DAY).length
  const last3 = [...checkins].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3)
  return recent >= 10 && last3.length === 3 && last3.reduce((a, c) => a + c.score, 0) / 3 < 50
}

export const deloadSets = (n: number) => Math.max(1, Math.round(n * DELOAD_FACTOR))

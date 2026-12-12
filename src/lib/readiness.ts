// Muscle Readiness (pure): 72 h of logged working sets per muscle (primary 1, secondary 0.5) + the user's soreness taps.
// A training guide, not medical advice.
import type { MuscleId, Soreness, WorkoutSession } from '../types'

export type Band = 'ready' | 'easy' | 'rest'
const H72 = 72 * 3600000

export function muscleLoad(sessions: WorkoutSession[], musclesOf: (exId: string) => { primary: MuscleId[]; secondary: MuscleId[] }, now = new Date()): Partial<Record<MuscleId, number>> {
  const out: Partial<Record<MuscleId, number>> = {}
  const t = now.getTime()
  for (const s of sessions) {
    if (t - Date.parse(s.startedAt) > H72) continue
    for (const e of s.exercises) {
      const n = e.sets.filter((x) => x.done && (x.type ?? 'working') !== 'warmup').length
      if (!n) continue
      const m = musclesOf(e.exId)
      for (const id of m.primary) out[id] = (out[id] ?? 0) + n
      for (const id of m.secondary) if (!m.primary.includes(id)) out[id] = (out[id] ?? 0) + n * 0.5
    }
  }
  return out
}

export function activeSoreness(sore: Soreness | undefined, now = new Date()): Partial<Record<MuscleId, number>> {
  const out: Partial<Record<MuscleId, number>> = {}
  for (const [k, v] of Object.entries(sore ?? {})) if (v && v.v > 0 && now.getTime() - Date.parse(v.at) < H72) out[k as MuscleId] = v.v
  return out
}

export function bandOf(load: number, sore = 0): Band {
  if (sore >= 2 || load >= 12) return 'rest'
  if (sore >= 1 || load >= 6) return 'easy'
  return 'ready'
}
export const BAND_COLOR: Record<Band, string> = { ready: '#34d399', easy: '#facc15', rest: '#f87171' }

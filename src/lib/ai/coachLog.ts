/** Pure helpers for the AI coach prompt (no browser / Supabase imports, so npm test can run them). */
import type { Profile, WorkoutSession } from '../../types'

/** Compact, real log text for the prompt: newest first, at most `max` sessions. Nothing is invented. */
export function buildLogSummary(sessions: WorkoutSession[], name: (exId: string) => string, max = 8): string {
  return [...sessions]
    .sort((a, b) => b.startedAt.localeCompare(a.startedAt))
    .slice(0, max)
    .map((s) => {
      const ex = s.exercises
        .map((e) => {
          const done = e.sets.filter((x) => x.done !== false)
          if (!done.length) return ''
          const sets = done.map((x) => (x.secs ? `${x.secs}s` : `${x.reps}${x.kg ? `×${x.kg}kg` : ''}`)).join(', ')
          return `${name(e.exId)}: ${sets}`
        })
        .filter(Boolean)
        .join('; ')
      return ex ? `${s.startedAt.slice(0, 10)} · ${s.name}${s.durationSec ? ` · ${Math.round(s.durationSec / 60)} min` : ''} — ${ex}` : ''
    })
    .filter(Boolean)
    .join('\n')
}

export function profileLine(p: Profile): string {
  const goal = Array.isArray(p.goal) ? p.goal.join('/') : String(p.goal ?? '')
  const eq = Array.isArray(p.equipment) ? p.equipment.join('/') : String(p.equipment ?? '')
  return [goal && `goal ${goal}`, p.level && `level ${p.level}`, eq && `equipment ${eq}`, p.age && `age ${p.age}`, p.sex && `${p.sex}`].filter(Boolean).join(', ')
}


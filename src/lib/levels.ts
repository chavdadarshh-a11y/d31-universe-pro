// Pure level logic (no store / DOM) so npm test can run it with plain Node.
import type { CheckIn, Pillar, WorkoutSession } from '../types'
import { GATES, MAX_LEVEL, PILLARS, QUIZ, QUIZ_CAP, type Gate } from '../data/levels.ts'
import { meets } from './training.ts'

export type LevelCtx = { sessions: WorkoutSession[]; doneDays: string[]; checkins: CheckIn[]; runs: { distanceM: number; startedAt: string }[]; weightKg?: number; now?: Date }
export type GateProgress = { gate: Gate; value: number; max: number; pass: boolean }

const DAY = 86400000
const isWork = (s: { type?: string }) => (s.type ?? 'working') !== 'warmup'

/** Quiz answers (option index 0–3 = L1–L4, -1 = skipped) → provisional pillar levels, capped at L4. */
export function scoreQuiz(answers: number[]): Record<Pillar, number> {
  const out = Object.fromEntries(PILLARS.map((p) => [p, 1])) as Record<Pillar, number>
  QUIZ.forEach((q, i) => { const a = answers[i]; if (typeof a === 'number' && a >= 0) out[q.pillar] = Math.max(1, Math.min(QUIZ_CAP, a + 1)) })
  return out
}

/** Overall = average of the 6 pillars, but never more than 2 above the weakest pillar. */
export function overallLevel(levels: Record<Pillar, number>): number {
  const v = PILLARS.map((p) => levels[p])
  const avg = Math.round(v.reduce((a, b) => a + b, 0) / v.length)
  return Math.max(1, Math.min(MAX_LEVEL, avg, Math.min(...v) + 2))
}

function trainingDays(ctx: LevelCtx, from: number, to: number): number {
  const days = new Set<string>()
  for (const s of ctx.sessions) { const t = Date.parse(s.startedAt); if (t >= from && t <= to) days.add(s.startedAt.slice(0, 10)) }
  for (const d of ctx.doneDays) { const t = Date.parse(d + 'T12:00:00'); if (t >= from && t <= to) days.add(d) }
  return days.size
}

export function gateProgress(gate: Gate, ctx: LevelCtx): GateProgress {
  const now = (ctx.now ?? new Date()).getTime()
  const done = (exId: string) => ctx.sessions.flatMap((s) => s.exercises.filter((e) => e.exId === exId).flatMap((e) => e.sets.filter((x) => x.done && isWork(x))))
  const ids = gate.exIds ?? []
  let value = 0
  let pass = false
  switch (gate.kind) {
    case 'reps':
      value = Math.max(0, ...ids.flatMap((id) => done(id).map((x) => x.reps)))
      pass = ids.some((id) => meets(id, { kind: 'reps', reps: gate.target, sets: gate.sets ?? 1 }, ctx.sessions))
      break
    case 'hold':
      value = Math.max(0, ...ids.flatMap((id) => done(id).map((x) => x.secs ?? 0)))
      pass = ids.some((id) => meets(id, { kind: 'hold', secs: gate.target, sets: gate.sets ?? 1 }, ctx.sessions))
      break
    case 'bw': {
      const bw = ctx.weightKg ?? 0
      const kg = Math.max(0, ...ids.flatMap((id) => done(id).filter((x) => x.reps >= (gate.minReps ?? 1)).map((x) => x.kg)))
      value = bw > 0 ? (kg / bw) * 100 : 0
      pass = bw > 0 && kg > 0 && kg / bw >= gate.target
      return { gate, value, max: Math.round(gate.target * 100), pass }
    }
    case 'run':
      value = Math.max(0, ...ctx.runs.map((r) => r.distanceM / 1000))
      pass = value >= gate.target
      break
    case 'workouts':
      value = trainingDays(ctx, now - (gate.weeks ?? 4) * 7 * DAY, now)
      pass = value >= gate.target
      break
    case 'consistency': {
      const w = gate.weeks ?? 8
      value = Math.min(100, (trainingDays(ctx, now - w * 7 * DAY, now) / (3 * w)) * 100)
      pass = value >= gate.target
      break
    }
    case 'checkins':
      value = ctx.checkins.length
      pass = value >= gate.target
      break
  }
  return { gate, value: Math.min(value, gate.target * 10), max: gate.target, pass }
}

export const gatesFor = (pillar: Pillar, from: number) => GATES.filter((g) => g.pillar === pillar && g.from === from)

/** Pillar level: quiz start (or L1), then every fully passed next-level gate set lifts it (L5–L6 only this way). */
export function pillarLevels(quiz: Record<Pillar, number> | null, ctx: LevelCtx): Record<Pillar, number> {
  const out = {} as Record<Pillar, number>
  for (const p of PILLARS) {
    let l = quiz?.[p] ?? 1
    while (l < MAX_LEVEL) { const gs = gatesFor(p, l); if (!gs.length || !gs.every((g) => gateProgress(g, ctx).pass)) break; l++ }
    out[p] = l
  }
  return out
}

/** The next gates of one pillar (its current level → +1). */
export function pillarNext(p: Pillar, level: number, ctx: LevelCtx): GateProgress[] {
  return level >= MAX_LEVEL ? [] : gatesFor(p, level).map((g) => gateProgress(g, ctx))
}

/** The 2 gates to show on Today: open gates of the weakest pillars, closest to done first. */
export function nextGates(levels: Record<Pillar, number>, ctx: LevelCtx, n = 2): GateProgress[] {
  const min = Math.min(...PILLARS.map((p) => levels[p]))
  const list = PILLARS.filter((p) => levels[p] === min).flatMap((p) => pillarNext(p, levels[p], ctx)).filter((x) => !x.pass)
  return list.sort((a, b) => b.value / Math.max(1, b.max) - a.value / Math.max(1, a.max)).slice(0, n)
}

/** First gate (from the athlete's current pillar level) that this exercise counts toward. */
export function gateForExercise(exId: string, levels: Record<Pillar, number>): Gate | undefined {
  const hits = GATES.filter((g) => g.exIds?.includes(exId))
  return hits.find((g) => g.from === levels[g.pillar]) ?? hits.find((g) => g.from >= levels[g.pillar]) ?? undefined
}

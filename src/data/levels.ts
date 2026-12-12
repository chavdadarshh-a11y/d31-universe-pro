/**
 * D31 Hybrid Athlete levels (t268u blueprint): L1–L6 across 6 pillars. The pillar is its own field — the exercise
 * layer (D31Layer: RANGE / CONTROL / FORCE / EXPRESSION / IDENTITY) is NOT renamed. Benchmarks are coaching guides,
 * not guarantees. Gates are checked only against the athlete's own logs — no data means "not passed".
 */
import type { Category, D31Layer, Pillar } from '../types'

export const PILLARS: Pillar[] = ['muscles', 'powerlifting', 'calisthenics', 'mobility', 'conditioning', 'personality']
export const PILLAR_COLOR: Record<Pillar, string> = { muscles: '#f7c548', powerlifting: '#f472d0', calisthenics: '#22d3ee', mobility: '#a3e635', conditioning: '#fb923c', personality: '#a78bfa' }
export const LAYERS: D31Layer[] = ['RANGE', 'CONTROL', 'FORCE', 'EXPRESSION', 'IDENTITY']
export const MAX_LEVEL = 6
/** The 60-sec quiz never gives more than this; L5–L6 are earned through gates / Test Day. */
export const QUIZ_CAP = 4

export type GateKind = 'reps' | 'hold' | 'bw' | 'run' | 'workouts' | 'consistency' | 'checkins'
export type Gate = {
  id: string
  pillar: Pillar
  /** transition from → from + 1 */
  from: 1 | 2 | 3 | 4 | 5
  kind: GateKind
  /** exercises that count (reps / hold / bw) */
  exIds?: string[]
  /** reps, seconds, ×BW ratio, km, workouts, % consistency or check-ins */
  target: number
  sets?: number
  /** bw: minimum reps of the qualifying set */
  minReps?: number
  /** consistency / workouts window in weeks */
  weeks?: number
}

const g = (pillar: Pillar, from: Gate['from'], kind: GateKind, target: number, x: Partial<Gate> = {}): Gate => ({ id: `${pillar}-${from}-${kind}-${(x.exIds ?? [''])[0]}`, pillar, from, kind, target, ...x })

export const GATES: Gate[] = [
  // Muscles / Bodybuilding
  g('muscles', 1, 'workouts', 12, { weeks: 4 }), g('muscles', 1, 'reps', 10, { exIds: ['push-up'], sets: 3 }),
  g('muscles', 2, 'reps', 10, { exIds: ['goblet-squat'], sets: 3 }), g('muscles', 2, 'consistency', 75, { weeks: 8 }),
  g('muscles', 3, 'reps', 10, { exIds: ['dips'], sets: 3 }), g('muscles', 3, 'consistency', 80, { weeks: 12 }),
  g('muscles', 4, 'reps', 12, { exIds: ['pull-up'], sets: 3 }), g('muscles', 4, 'bw', 1.25, { exIds: ['bench-press'], minReps: 1 }),
  g('muscles', 5, 'bw', 1.5, { exIds: ['bench-press'], minReps: 1 }), g('muscles', 5, 'consistency', 90, { weeks: 12 }),
  // Powerlifting
  g('powerlifting', 1, 'reps', 10, { exIds: ['romanian-deadlift'], sets: 3 }), g('powerlifting', 1, 'reps', 15, { exIds: ['bodyweight-squat', 'goblet-squat'], sets: 3 }),
  g('powerlifting', 2, 'bw', 0.6, { exIds: ['bench-press'], minReps: 5 }), g('powerlifting', 2, 'bw', 1.0, { exIds: ['deadlift'], minReps: 5 }),
  g('powerlifting', 3, 'bw', 1.25, { exIds: ['back-squat'], minReps: 1 }), g('powerlifting', 3, 'bw', 1.5, { exIds: ['deadlift'], minReps: 1 }),
  g('powerlifting', 4, 'bw', 1.75, { exIds: ['back-squat'], minReps: 1 }), g('powerlifting', 4, 'bw', 2.0, { exIds: ['deadlift'], minReps: 1 }),
  g('powerlifting', 5, 'bw', 2.0, { exIds: ['back-squat'], minReps: 1 }), g('powerlifting', 5, 'bw', 2.5, { exIds: ['deadlift'], minReps: 1 }),
  // Calisthenics + Balance
  g('calisthenics', 1, 'reps', 15, { exIds: ['push-up'], sets: 3 }), g('calisthenics', 1, 'hold', 30, { exIds: ['dead-hang'], sets: 1 }),
  g('calisthenics', 2, 'reps', 3, { exIds: ['pull-up'], sets: 1 }), g('calisthenics', 2, 'reps', 12, { exIds: ['push-up'], sets: 3 }),
  g('calisthenics', 3, 'reps', 8, { exIds: ['pull-up'], sets: 1 }), g('calisthenics', 3, 'reps', 10, { exIds: ['dips'], sets: 1 }),
  g('calisthenics', 4, 'hold', 15, { exIds: ['l-sit'], sets: 1 }), g('calisthenics', 4, 'hold', 10, { exIds: ['freestanding-handstand'], sets: 1 }),
  g('calisthenics', 5, 'reps', 1, { exIds: ['muscle-up'], sets: 1 }), g('calisthenics', 5, 'hold', 12, { exIds: ['adv-tuck-front-lever'], sets: 1 }),
  // Mobility / Joint Health
  g('mobility', 1, 'hold', 30, { exIds: ['deep-squat-hold'], sets: 1 }), g('mobility', 1, 'hold', 30, { exIds: ['couch-stretch'], sets: 1 }),
  g('mobility', 2, 'hold', 60, { exIds: ['deep-squat-hold'], sets: 1 }), g('mobility', 2, 'hold', 60, { exIds: ['couch-stretch'], sets: 1 }),
  g('mobility', 3, 'hold', 120, { exIds: ['deep-squat-hold'], sets: 1 }), g('mobility', 3, 'hold', 30, { exIds: ['front-split'], sets: 1 }),
  g('mobility', 4, 'hold', 30, { exIds: ['middle-split'], sets: 1 }), g('mobility', 4, 'hold', 60, { exIds: ['front-split'], sets: 1 }),
  g('mobility', 5, 'hold', 60, { exIds: ['middle-split'], sets: 1 }), g('mobility', 5, 'reps', 5, { exIds: ['pistol-squat'], sets: 3 }),
  // Conditioning
  g('conditioning', 1, 'run', 1), g('conditioning', 1, 'hold', 60, { exIds: ['jump-rope'], sets: 1 }),
  g('conditioning', 2, 'run', 2), g('conditioning', 2, 'reps', 10, { exIds: ['burpee'], sets: 3 }),
  g('conditioning', 3, 'run', 5), g('conditioning', 3, 'reps', 15, { exIds: ['burpee'], sets: 3 }),
  g('conditioning', 4, 'run', 10), g('conditioning', 4, 'hold', 300, { exIds: ['jump-rope'], sets: 1 }),
  g('conditioning', 5, 'run', 21), g('conditioning', 5, 'hold', 60, { exIds: ['battle-ropes'], sets: 3 }),
  // Personality / Presence
  g('personality', 1, 'workouts', 12, { weeks: 4 }), g('personality', 1, 'checkins', 7),
  g('personality', 2, 'consistency', 75, { weeks: 8 }), g('personality', 2, 'checkins', 14),
  g('personality', 3, 'consistency', 80, { weeks: 12 }), g('personality', 3, 'checkins', 30),
  g('personality', 4, 'consistency', 80, { weeks: 26 }), g('personality', 4, 'checkins', 60),
  g('personality', 5, 'consistency', 80, { weeks: 52 }), g('personality', 5, 'hold', 5, { exIds: ['full-human-flag'], sets: 1 }),
]

/** Find Your Level quiz: 6 one-tap questions, each option index = level (L1…L4). */
export const QUIZ: { id: 'push' | 'squat' | 'months' | 'run' | 'lift' | 'days'; pillar: Pillar }[] = [
  { id: 'push', pillar: 'calisthenics' },
  { id: 'squat', pillar: 'mobility' },
  { id: 'months', pillar: 'muscles' },
  { id: 'run', pillar: 'conditioning' },
  { id: 'lift', pillar: 'powerlifting' },
  { id: 'days', pillar: 'personality' },
]

const SBD = new Set(['back-squat', 'front-squat', 'bench-press', 'deadlift', 'overhead-press'])
const IDENTITY = new Set(['full-front-lever', 'full-human-flag'])
/** Which pillar an exercise trains (separate from its layer). */
export function pillarOf(e: { id: string; category: Category; layer: D31Layer }): Pillar {
  if (IDENTITY.has(e.id) || e.layer === 'IDENTITY') return 'personality'
  if (SBD.has(e.id)) return 'powerlifting'
  if (e.category === 'mobility' || e.layer === 'RANGE') return 'mobility'
  if (e.category === 'cardio') return 'conditioning'
  if (e.category === 'calisthenics') return 'calisthenics'
  return 'muscles'
}

/** Program level → athlete level range shown on program cards. */
export const PROGRAM_FIT: Record<'beginner' | 'intermediate' | 'advanced', [number, number]> = { beginner: [1, 2], intermediate: [2, 4], advanced: [4, 6] }

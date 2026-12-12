// Unit tests: D31 levels (quiz, gates, overall), deload guardrail, muscle readiness (run: npm test).
import { scoreQuiz, overallLevel, pillarLevels, gateProgress, nextGates, gateForExercise } from '../src/lib/levels.ts'
import { GATES, PILLARS, QUIZ, pillarOf } from '../src/data/levels.ts'
import { deloadDue, deloadActive, deloadSets } from '../src/lib/deload.ts'
import { muscleLoad, bandOf, activeSoreness } from '../src/lib/readiness.ts'
import { readFileSync } from 'node:fs'

let failed = 0
const ok = (c: boolean, m: string) => { console.log(`${c ? '✓' : '✗'} ${m}`); if (!c) failed++ }
const ids = new Set([...readFileSync(new URL('../src/data/exercises.ts', import.meta.url), 'utf8').matchAll(/id: '([^']+)'/g)].map((m) => m[1]))
ok(GATES.every((g) => (g.exIds ?? []).every((id) => ids.has(id))), 'every gate uses real library exercise ids')
ok(PILLARS.every((p) => [1, 2, 3, 4, 5].every((f) => GATES.some((g) => g.pillar === p && g.from === f))), 'every pillar has gates for L1→L2 … L5→L6')
ok(QUIZ.length === 6, 'quiz has 6 questions')
const top = scoreQuiz([3, 3, 3, 3, 3, 3])
ok(PILLARS.every((p) => top[p] === 4), 'quiz caps at L4 (L5–L6 only through gates)')
ok(PILLARS.every((p) => scoreQuiz([])[p] === 1), 'no answers → L1 everywhere')
ok(scoreQuiz([0, -1, 2, 1, -1, 3]).calisthenics === 1 && scoreQuiz([0, -1, 2, 1, -1, 3]).muscles === 3, 'answers map to the right pillar')
ok(overallLevel({ muscles: 4, powerlifting: 4, calisthenics: 4, mobility: 1, conditioning: 4, personality: 4 }) === 3, 'overall never > weakest + 2')
const ctx = { sessions: [], doneDays: [], checkins: [], runs: [] }
ok(GATES.every((g) => !gateProgress(g, ctx).pass), 'no data → no gate passed (no fake progress)')
const sess = (exId: string, sets: { reps: number; kg: number; secs?: number; rpe?: number }[], d = new Date()) => ({ id: exId + d.toISOString(), name: 'x', startedAt: d.toISOString(), durationSec: 600, volumeKg: 0, source: 'player' as const, exercises: [{ exId, sets: sets.map((s) => ({ ...s, done: true, type: 'working' as const })) }] })
const pu = { ...ctx, sessions: [sess('push-up', [{ reps: 15, kg: 0 }, { reps: 15, kg: 0 }, { reps: 15, kg: 0 }]), sess('dead-hang', [{ reps: 0, kg: 0, secs: 30 }])] }
ok(pillarLevels(null, pu).calisthenics === 2, 'passing both L1→L2 calisthenics gates lifts the pillar to L2')
ok(gateProgress(GATES.find((g) => g.kind === 'bw' && g.from === 2 && g.pillar === 'powerlifting')!, { ...ctx, weightKg: 70, sessions: [sess('bench-press', [{ reps: 5, kg: 42 }])] }).pass, 'bench 0.6× BW × 5 passes at 42 kg / 70 kg')
ok(nextGates(scoreQuiz([]), ctx).length === 2, 'Today shows 2 next gates')
ok(gateForExercise('deep-squat-hold', scoreQuiz([-1, 1]))?.from === 2, 'deep squat hold counts toward the Mobility L2→L3 gate for an L2')
ok(pillarOf({ id: 'deadlift', category: 'strength', layer: 'FORCE' }) === 'powerlifting' && pillarOf({ id: 'full-human-flag', category: 'calisthenics', layer: 'IDENTITY' }) === 'personality', 'pillar is separate from layer')
// deload
const now = new Date(2026, 11, 12, 12)
const hard: ReturnType<typeof sess>[] = []
for (let w = 0; w < 4; w++) for (let k = 0; k < 2; k++) hard.push(sess('back-squat', [{ reps: 5, kg: 100, rpe: 9 }, { reps: 5, kg: 100, rpe: 9 }, { reps: 5, kg: 100, rpe: 8.5 }], new Date(now.getTime() - (w * 7 + k * 2 + 1) * 86400000)))
ok(deloadDue(3, hard, [], undefined, now), '4 hard weeks at L3 → deload suggested')
ok(!deloadDue(2, hard, [], undefined, now), 'never below L3')
ok(!deloadDue(3, hard, [], { skippedAt: new Date(now.getTime() - 86400000).toISOString() }, now), 'Skip hides it for 14 days')
ok(deloadActive({ acceptedAt: new Date(now.getTime() - 86400000).toISOString() }, now) && deloadSets(5) === 3 && deloadSets(1) === 1, 'Accept → deload week, sets −40%')
// readiness
const load = muscleLoad([sess('back-squat', Array.from({ length: 12 }, () => ({ reps: 5, kg: 60 })), now)], () => ({ primary: ['quads'], secondary: ['glutes'] }), now)
ok(load.quads === 12 && load.glutes === 6 && bandOf(load.quads!) === 'rest' && bandOf(load.glutes!) === 'easy' && bandOf(0) === 'ready', '72 h load: primary 1, secondary 0.5 → red / yellow / green')
ok(muscleLoad([sess('back-squat', [{ reps: 5, kg: 60 }], new Date(now.getTime() - 80 * 3600000))], () => ({ primary: ['quads'], secondary: [] }), now).quads === undefined, 'sets older than 72 h do not count')
ok(activeSoreness({ chest: { v: 2, at: now.toISOString() } }, now).chest === 2 && bandOf(0, 2) === 'rest', 'soreness tap turns the muscle red')
console.log(failed ? `${failed} FAILED` : 'levels: all passed')
if (failed) process.exit(1)

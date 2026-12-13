// Integrity tests: Aura Signature Workouts pack (#/train/aura) — zero duplicates, every move resolves, EN/HI/GU complete. Pure, no network.
import fs from 'node:fs'
import { AURA, MOVES_BY_ID } from '../src/data/auraWorkouts.ts'
import { en62, hi62, gu62 } from '../src/i18n/strings62.ts'

let failed = 0
const ok = (c: boolean, m: string) => { console.log(`${c ? '✓' : '✗'} ${m}`); if (!c) failed++ }
const read = (p: string) => fs.readFileSync(new URL(p, import.meta.url), 'utf8')
const dups = (a: string[]) => [...new Set(a.filter((x, i) => a.indexOf(x) !== i))]

// exercises.ts parsed the same way scripts/gen-seed.mjs does (no store import needed)
const exSrc = read('../src/data/exercises.ts')
const body = exSrc.slice(exSrc.indexOf('= [') + 2, exSrc.lastIndexOf(']\n\nexport const EX_BY_ID') + 1)
type Ex = { id: string; name: string; nameHi: string; nameGu: string; category: string; equipment: string[]; level: number; layer: string; tracking: string; primary: string[]; secondary: string[]; summary: string; steps: string[]; cues: string[]; mistakes: string[]; benefits: string[]; tr?: Record<'hi' | 'gu', { summary: string; steps: string[]; cues: string[]; mistakes: string[]; benefits: string[] }> }
const EXERCISES = Function(`return ${body}`)() as Ex[]
const ids = EXERCISES.map((e) => e.id)
const EX = Object.fromEntries(EXERCISES.map((e) => [e.id, e]))
const norm = (s: string) => s.toLowerCase().replace(/\(.*?\)/g, '').replace(/[^a-z0-9]/g, '')

ok(dups(ids).length === 0, `zero duplicate exercise ids across exercises.ts (${ids.length} exercises)${dups(ids).length ? ' dup: ' + dups(ids) : ''}`)
const full0 = EXERCISES.map((e) => e.name.toLowerCase().replace(/[^a-z0-9]/g, ''))
ok(dups(full0).length === 0, 'zero duplicate exercise names across exercises.ts' + (dups(full0).length ? ' dup: ' + dups(full0) : ''))
const names = EXERCISES.map((e) => norm(e.name)) // base name without (variant) — used for the alias check of new moves
ok(dups(EXERCISES.map((e) => e.nameHi)).length === 0 && dups(EXERCISES.map((e) => e.nameGu)).length === 0, 'zero duplicate HI / GU exercise names')

const moveIds = AURA.moves.map((m) => m.id)
ok(AURA.moves.length === 46 && dups(moveIds).length === 0, `pack has 46 unique moves (${AURA.moves.length})`)
const reused = AURA.moves.filter((m) => !m.isNew), added = AURA.moves.filter((m) => m.isNew)
ok(reused.length === 31 && added.length === 15, `31 reused + 15 new moves (${reused.length} + ${added.length})`)
ok(reused.every((m) => EX[m.id] && m.appName === EX[m.id].name), 'every reused move id exists in exercises.ts with the same app name')
const NEW = ['explosive-push-up', 'jefferson-curl', 'kettlebell-swing', 'v-up', 'x-band-pull-apart', 'y-raise', 'zercher-squat', 'jump-squat', 'broad-jump', 'box-breath-reset', 'ankle-rocker', 'band-pass-through', 'hip-90-90', 'open-book', 'posing-flow']
ok(added.map((m) => m.id).sort().join() === [...NEW].sort().join(), 'the 15 new moves are exactly the audited list')
ok(NEW.every((id) => ids.filter((x) => x === id).length === 1), 'each new move added to exercises.ts exactly once')
ok(added.every((m) => names.filter((n) => n === norm(m.en.name)).length === 1), 'no new move duplicates an existing exercise under another id (name check)')
ok(added.every((m) => { const e = EX[m.id]; return e.tracking === m.tracking && e.layer === m.layer && e.category === m.category }), 'new exercises match the pack tracking / layer / category')
const full = (x?: { summary: string; steps: string[]; cues: string[]; mistakes: string[]; benefits: string[] }) => !!x && !!x.summary && x.steps.length >= 3 && x.cues.length >= 3 && x.mistakes.length >= 3 && x.benefits.length >= 3
ok(NEW.every((id) => { const e = EX[id]; return e.nameHi && e.nameGu && e.nameHi !== e.name && e.nameGu !== e.name && full(e) && full(e.tr?.hi) && full(e.tr?.gu) && e.primary.length > 0 }), 'new exercises have EN / HI / GU names, summary, steps, cues, mistakes, benefits + muscles')
ok(NEW.every((id) => { const e = EX[id]; return e.tr!.hi.steps.length === e.steps.length && e.tr!.gu.steps.length === e.steps.length }), 'HI / GU steps line up with EN steps')

// every id referenced by the 6 formats + Spell Your Name resolves
const refs: string[] = []
for (const f of AURA.formats) {
  f.blocks?.forEach((b) => b.steps.forEach((s) => refs.push(s.exId)))
  f.letters?.forEach((l) => refs.push(l.exId))
  f.tiers?.forEach((t) => t.stations.forEach((s) => refs.push(s.exId)))
}
ok(AURA.formats.length === 6 && dups(AURA.formats.map((f) => f.id)).length === 0, '6 Aura formats with unique ids')
ok(refs.length > 0 && refs.every((id) => EX[id] && MOVES_BY_ID[id]), `every exercise referenced by the 6 formats resolves in exercises.ts (${refs.length} refs, ${new Set(refs).size} unique)`)
const alpha = AURA.formats.find((f) => f.id === 'aura-alphabet')!
ok(alpha.letters!.map((l) => l.letter).join('') === 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' && new Set(alpha.letters!.map((l) => l.exId)).size === 26, 'Spell Your Name: A–Z each map to a distinct real exercise')
const LV = ['beginner', 'intermediate', 'advanced'] as const
const rxs = AURA.formats.flatMap((f) => [...(f.blocks?.flatMap((b) => b.steps.map((s) => s.rx)) ?? []), ...(f.letters?.map((l) => l.rx) ?? []), ...(f.tiers?.flatMap((t) => t.stations.map((s) => s.rx)) ?? [])])
ok(rxs.every((r) => LV.every((l) => r[l] && r[l].sets > 0 && (r[l].reps != null || r[l].secs != null || r[l].target))), 'every step has Beginner / Intermediate / Advanced prescriptions')
ok(AURA.formats.find((f) => f.id === 'ascension-tiers')!.tiers!.every((t) => dups(t.stations.map((s) => s.exId)).length === 0), 'mastery ladder: no duplicate station in a tier')

// EN / HI / GU completeness of pack text
const tri = (o: Record<string, string> | undefined) => !!o && ['en', 'hi', 'gu'].every((k) => typeof o[k] === 'string' && o[k].trim().length > 0)
const texts: Record<string, string>[] = []
for (const f of AURA.formats) {
  texts.push(f.name, f.aura, f.tagline, f.summary, ...f.rules)
  f.blocks?.forEach((b) => texts.push(b.title)); f.letters?.forEach((l) => texts.push(l.unit))
  f.tiers?.forEach((t) => texts.push(t.name, t.colorName, t.gate))
}
for (const m of AURA.moves) { texts.push({ en: m.en.name, hi: m.hi.name, gu: m.gu.name }); LV.forEach((l) => texts.push(m.levels[l].variant)) }
const L = AURA.labels
texts.push(...Object.values(L.level), ...Object.values(L.levelDesc), ...Object.values(L.pillar), ...Object.values(L.role), L.notation, L.safety)
ok(texts.every(tri), `all ${texts.length} Aura pack texts complete in EN / HI / GU`)
const roles = new Set(AURA.formats.flatMap((f) => f.blocks?.flatMap((b) => b.steps.map((s) => s.role)) ?? []))
ok([...roles].every((r) => L.role[r]), 'every step role has a localized label')

// i18n: strings62 complete + no key collides with any existing key
const k62 = Object.keys(en62)
ok(k62.every((k) => k in hi62 && k in gu62) && Object.keys(hi62).length === k62.length && Object.keys(gu62).length === k62.length, `strings62: ${k62.length} Aura UI keys in EN / HI / GU`)
ok(k62.every((k) => (hi62 as Record<string, string>)[k] !== (en62 as Record<string, string>)[k] && (gu62 as Record<string, string>)[k] !== (en62 as Record<string, string>)[k]), 'Aura HI / GU UI strings are translated')
const strSrc = read('../src/i18n/strings.ts')
const en0 = strSrc.slice(strSrc.indexOf('const en0 = {'), strSrc.indexOf('\n}', strSrc.indexOf('const en0 = {')))
const keyRe = /(?:^|[{,\s])([A-Za-z_][\w]*)\s*:\s*['"`]/gm
const keysOf = (src: string) => [...src.matchAll(keyRe)].map((m) => m[1])
const allKeys: string[] = [...keysOf(en0)]
const files = fs.readdirSync(new URL('../src/i18n/', import.meta.url)).filter((f) => /^strings\d+\.ts$/.test(f))
for (const f of files) {
  const mod = await import(`../src/i18n/${f}`) as Record<string, Record<string, string>>
  for (const [name, obj] of Object.entries(mod)) if (/^en\d+$/.test(name)) allKeys.push(...Object.keys(obj))
}
const d = dups(allKeys)
ok(k62.every((k) => allKeys.filter((x) => x === k).length === 1), 'no Aura i18n key collides with an existing key')
ok(strSrc.includes('...en62 }') && strSrc.includes('...hi62 }') && strSrc.includes('...gu62 }'), 'strings62 merged into EN / HI / GU dictionaries')
console.log(`  (i18n scan: ${allKeys.length} EN keys across en0 + ${files.length} files; pre-existing overrides: ${d.filter((k) => !k62.includes(k)).length})`)

// programs + routes: no collisions
const progSrc = read('../src/data/programs.ts')
const progIds = [...progSrc.matchAll(/^\s{2,4}id: '([^']+)'/gm)].map((m) => m[1])
ok(progIds.length > 0 && dups(progIds).length === 0, `zero duplicate program ids (${progIds.length})`)
ok(AURA.formats.every((f) => !progIds.includes(f.id)), 'Aura format ids do not collide with program ids')
const app = read('../src/App.tsx')
ok((app.match(/a === 'aura'/g) ?? []).length === 1 && !/a === 'aura'/.test(app.replace(/case 'train':[\s\S]*?break/, '')), '#/train/aura route registered once, inside the Train router')
const trainSubs = [...(app.match(/case 'train':[\s\S]*?break/)?.[0] ?? '').matchAll(/a === '([a-z]+)'/g)].map((m) => m[1])
ok(dups(trainSubs).length === 0, 'no colliding #/train/* sub-routes (' + trainSubs.join(', ') + ')')
const train = read('../src/screens/Train.tsx')
ok(train.includes("navigate('/train/aura')") && (train.match(/data-testid="train-aura"/g) ?? []).length === 1, 'Train has exactly one Aura entry card')
const home = read('../src/screens/Home.tsx')
ok(!/aura/i.test(home), 'Home screen untouched by the Aura pack')

if (failed) { console.log(`aura: ${failed} FAILED`); process.exit(1) }
console.log('aura: all passed')

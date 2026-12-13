// Split-day workout search (t309u): "leg day" / "push day" / "pull day" … EN / HI / GU / Hinglish, level-matched. Pure, no network.
import fs from 'node:fs'
import { SPLITS, SPLIT_LEVELS, SPLIT_TXT, SPLIT_SHORT, LEVEL_NAME, PROGRAMS_SPLIT, SPLIT_BY_ID, dayLabel, matchSplit, resolveLevel, findSplitWorkout, levelFromL, splitItems, totalSets, type SplitId, type ProgramId } from '../src/lib/splitWorkouts.ts'

let failed = 0, passed = 0
const ok = (c: boolean, m: string) => { console.log((c ? '✓ ' : '✗ ') + m); if (c) passed++; else failed++ }
const exSrc = fs.readFileSync(new URL('../src/data/exercises.ts', import.meta.url), 'utf8')
const body = exSrc.slice(exSrc.indexOf('= [') + 2, exSrc.lastIndexOf(']\n\nexport const EX_BY_ID') + 1)
const EXERCISES = Function('return ' + body)() as { id: string; tracking: string; equipment: string[] }[]
const EX = new Map(EXERCISES.map((e) => [e.id, e]))

ok(SPLITS.length === 21 && new Set(SPLITS.map((s) => s.id)).size === 21, '21 unique split days (' + SPLITS.map((s) => s.id).join(', ') + ')')
// every id exists, no duplicate inside a workout, timed exercises get seconds, rep exercises get reps
let bad: string[] = []
for (const s of SPLITS) for (const l of SPLIT_LEVELS) {
  const rows = s.levels[l]
  if (rows.length < 4) bad.push(s.id + '/' + l + ' has only ' + rows.length)
  const ids = rows.map((r) => r.exId)
  if (new Set(ids).size !== ids.length) bad.push(s.id + '/' + l + ' duplicate exercise')
  for (const r of rows) {
    const e = EX.get(r.exId)
    if (!e) { bad.push(s.id + '/' + l + ' unknown id ' + r.exId); continue }
    if (e.tracking === 'time' && r.secs == null) bad.push(r.exId + ' is timed but has reps')
    if (e.tracking === 'reps' && r.reps == null) bad.push(r.exId + ' counts reps but has secs')
    if (!(r.sets > 0 && r.rest >= 0 && r.rpe >= 3 && r.rpe <= 10 && r.tempo)) bad.push(s.id + '/' + l + ' bad rx ' + r.exId)
  }
}
ok(bad.length === 0, 'every exercise id in all ' + SPLITS.length * 4 + ' workouts exists in exercises.ts, 0 duplicates, dose matches tracking' + (bad.length ? ' — ' + bad.join('; ') : ''))
ok(!/exercises\.ts/.test(fs.readFileSync(new URL('../src/lib/splitWorkouts.ts', import.meta.url), 'utf8').replace(/src\/data\/exercises\.ts/g, '')) && EXERCISES.length === 98, 'no new exercises added (library still 98)')

// genuinely distinct levels
const sig = (s: typeof SPLITS[number], l: typeof SPLIT_LEVELS[number]) => s.levels[l].map((r) => r.exId + ':' + r.sets + 'x' + (r.reps ?? r.secs + 's') + '@' + r.rpe).join('|')
ok(SPLITS.every((s) => new Set(SPLIT_LEVELS.map((l) => sig(s, l))).size === 4), 'Beginner / Intermediate / Advanced / Ultra are 4 different programs for every split')
ok(SPLITS.every((s) => { const b = new Set(s.levels.beginner.map((r) => r.exId)), u = new Set(s.levels.ultra.map((r) => r.exId)); return [...u].filter((x) => !b.has(x)).length >= 2 }), 'Ultra uses at least 2 different (harder) exercises than Beginner in every split')
const avgRpe = (s: typeof SPLITS[number], l: typeof SPLIT_LEVELS[number]) => s.levels[l].reduce((t, r) => t + r.rpe, 0) / s.levels[l].length
ok(SPLITS.every((s) => avgRpe(s, 'beginner') < avgRpe(s, 'intermediate') && avgRpe(s, 'intermediate') < avgRpe(s, 'advanced') && avgRpe(s, 'advanced') < avgRpe(s, 'ultra')), 'average RPE rises Beginner < Intermediate < Advanced < Ultra in every split')
ok(SPLITS.every((s) => totalSets(s.levels.beginner) < totalSets(s.levels.ultra)), 'Ultra volume (total sets) > Beginner volume in every split')
const legsU = SPLITS.find((s) => s.id === 'legs')!.levels
ok(legsU.beginner[0].exId === 'goblet-squat' && legsU.ultra[0].exId === 'back-squat' && legsU.ultra[0].reps === 3, 'Leg Day: Beginner opens with Goblet Squat, Ultra with heavy Back Squat triples')

// query matching
const Q: [string, SplitId, string?][] = [
  ['leg day', 'legs'], ['Leg Day', 'legs'], ['legs', 'legs'], ['legday', 'legs'], ['lower body', 'lower'], ['leg d', 'legs'], ['लेग डे', 'legs'], ['लेक दे', 'legs'], ['पैर', 'legs'], ['પગ', 'legs'], ['લેગ ડે', 'legs'], ['pair ka workout', 'legs'],
  ['push day', 'push'], ['push', 'push'], ['पुश डे', 'push'], ['पूछ दे', 'push'], ['પુશ ડે', 'push'],
  ['pull day', 'pull'], ['pull', 'pull'], ['पुल दे', 'pull'], ['પુલ ડે', 'pull'],
  ['chest day', 'chest'], ['छाती', 'chest'], ['back day', 'back'], ['पीठ', 'back'], ['shoulder day', 'shoulders'], ['कंधे', 'shoulders'], ['ખભા', 'shoulders'], ['arm day', 'arms'], ['biceps', 'arms'],
  ['upper body', 'upper'], ['अपर बॉडी', 'upper'], ['full body', 'full'], ['full body workout', 'full'], ['फुल बॉडी', 'full'], ['core', 'core'], ['abs day', 'core'], ['पेट', 'core'],
  ['mobility', 'mobility'], ['recovery day', 'mobility'], ['मोबिलिटी', 'mobility'], ['calisthenics', 'skills'], ['skills day', 'skills'], ['કેલિસ્થેનિક્સ', 'skills'],
  ['beginner leg day', 'legs', 'beginner'], ['ultra leg day', 'legs', 'ultra'], ['advanced push day', 'push', 'advanced'], ['intermediate pull day', 'pull', 'intermediate'], ['leg day ultra', 'legs', 'ultra'],
  ['अल्ट्रा लेग डे', 'legs', 'ultra'], ['બિગિનર લેગ ડે', 'legs', 'beginner'], ['l6 push day', 'push', 'ultra'], ['shoulderr day', 'shoulders'], ['mobilty', 'mobility'],
]
Q.push(
  ['chest triceps', 'chestTri'], ['chest and triceps', 'chestTri'], ['chest tricep', 'chestTri'], ['chest & triceps', 'chestTri'], ['chest tri', 'chestTri'], ['चेस्ट ट्राइसेप्स', 'chestTri'],
  ['back biceps', 'backBi'], ['back and biceps', 'backBi'], ['back bicep', 'backBi'], ['back & biceps', 'backBi'], ['back bi', 'backBi'], ['बैक बाइसेप्स', 'backBi'],
  ['shoulders legs', 'shoulderLegs'], ['shoulder legs', 'shoulderLegs'], ['legs and shoulders', 'shoulderLegs'], ['shoulder and legs', 'shoulderLegs'],
  ['chest back', 'chestBack'], ['chest and back', 'chestBack'], ['chest & back', 'chestBack'], ['shoulders arms', 'shoulderArms'], ['shoulder arms', 'shoulderArms'], ['shoulders and arms', 'shoulderArms'],
  ['glute day', 'lower'], ['glutes', 'lower'], ['hamstrings', 'lower'], ['booty', 'lower'], ['v taper', 'vtaper'], ['vtaper', 'vtaper'], ['v-taper', 'vtaper'], ['aesthetic workout', 'vtaper'],
  ['home workout', 'home'], ['no equipment', 'home'], ['bodyweight', 'home'], ['ghar pe workout', 'home'], ['घर पर वर्कआउट', 'home'], ['ઘરે વર્કઆઉટ', 'home'],
  ['fat loss', 'fatloss'], ['weight loss', 'fatloss'], ['hiit', 'fatloss'], ['conditioning', 'fatloss'], ['cardio workout', 'fatloss'], ['ultra hiit', 'fatloss', 'ultra'],
)
const miss = Q.filter(([q, id, lv]) => { const m = matchSplit(q); return !m || m.program || m.split !== id || (lv ? m.level !== lv : m.level !== undefined) })
ok(miss.length === 0, Q.length + ' EN / HI / GU / Hinglish / typo split queries resolve to the right split + level' + (miss.length ? ' — miss: ' + miss.map((x) => x[0]).join(', ') : ''))
const NOT = ['push up', 'push-up', 'pull-up', 'back squat', 'bench press', 'squat', 'squats', 'pushup', 'pullup', 'barbell row', 'hip thrust', 'arnold press', 'dumbbell bench press', 'single leg rdl', 'jump rope', 'chest fly', '3', 'day', 'deadlift', 'legend', 'warm', 'पूछ', 'lower back', 'face pull', 'leg press machine', '']
const fp = NOT.filter((q) => matchSplit(q) !== null)
ok(fp.length === 0, 'exercise searches (push-up, pull-up, back squat, …) do NOT trigger a split card' + (fp.length ? ' — false: ' + fp.join(', ') : ''))

// multi-day programs (t311u)
const PDAYS: Record<ProgramId, SplitId[]> = { ppl: ['push', 'pull', 'legs'], twoPart: ['chestTri', 'backBi', 'shoulderLegs'], bro: ['chest', 'back', 'shoulders', 'arms', 'legs'], upperLower: ['upper', 'lower'], arnold: ['chestBack', 'shoulderArms', 'legs'], hybrid: ['push', 'pull', 'legs', 'upper', 'lower'] }
ok(PROGRAMS_SPLIT.length === 6 && PROGRAMS_SPLIT.every((p) => PDAYS[p.id].join() === p.days.join()), '6 programs with the exact day order (PPL 3 · 2-Part 3 · Bro 5 · Upper/Lower 2 · Arnold 3 · Hybrid 5)')
ok(PROGRAMS_SPLIT.every((p) => p.days.every((d) => SPLIT_BY_ID[d] && SPLIT_LEVELS.every((l) => SPLIT_BY_ID[d].levels[l].length >= 4))), 'every program day resolves to a full workout at all 4 levels (no copied lists)')
const PQ: [string, ProgramId, string?][] = [
  ['push pull legs', 'ppl'], ['push pull leg', 'ppl'], ['ppl', 'ppl'], ['ppl split', 'ppl'], ['3 day split', 'ppl'], ['6 day ppl', 'ppl'], ['पुश पुल लेग्स', 'ppl'], ['पूछ पुल लेग', 'ppl'], ['PPL workout', 'ppl'],
  ['one day two part', 'twoPart'], ['one day too part', 'twoPart'], ['1 day 2 part', 'twoPart'], ['two part', 'twoPart'], ['2 part', 'twoPart'], ['2 body part', 'twoPart'], ['double body part', 'twoPart'], ['double part', 'twoPart'], ['ek din do part', 'twoPart'], ['एक दिन दो पार्ट', 'twoPart'], ['એક દિવસ બે પાર્ટ', 'twoPart'],
  ['one day one part', 'bro'], ['1 day 1 part', 'bro'], ['one part', 'bro'], ['single body part', 'bro'], ['bro split', 'bro'], ['5 day split', 'bro'], ['ek din ek part', 'bro'], ['एक दिन एक पार्ट', 'bro'],
  ['upper lower', 'upperLower'], ['upper/lower', 'upperLower'], ['upper and lower', 'upperLower'], ['4 day split', 'upperLower'], ['upper lower split', 'upperLower'],
  ['arnold split', 'arnold'], ['arnold', 'arnold'],
  ['ppl upper lower', 'hybrid'], ['5 day hybrid', 'hybrid'], ['hybrid split', 'hybrid'], ['hybrid athlete', 'hybrid'], ['powerbuilding', 'hybrid'], ['phul', 'hybrid'], ['phat', 'hybrid'],
  ['ultra ppl', 'ppl', 'ultra'], ['beginner one day two part', 'twoPart', 'beginner'], ['advanced bro split', 'bro', 'advanced'], ['intermediate upper lower', 'upperLower', 'intermediate'],
]
const pmiss = PQ.filter(([q, id, lv]) => { const m = matchSplit(q); return !m || m.program !== id || m.split !== PDAYS[id][0] || (lv ? m.level !== lv : m.level !== undefined) })
ok(pmiss.length === 0, PQ.length + ' program queries (EN / HI / GU / Hinglish / numbers) open the right program on Day 1 + level' + (pmiss.length ? ' — miss: ' + pmiss.map((x) => x[0]).join(', ') : ''))
const pr = findSplitWorkout('ultra ppl', { quizTaken: true, overall: 1 })
ok(!!pr?.program && pr.program.id === 'ppl' && pr.level === 'ultra' && pr.source === 'query', '"ultra ppl" → PPL program at Ultra even for a Beginner profile')
ok(findSplitWorkout('bro split', { quizTaken: true, overall: 6 })?.level === 'ultra', '"bro split" for a saved L6 user → Ultra')
// day switching = the program day's own workout
const day3 = SPLIT_BY_ID[PROGRAMS_SPLIT[0].days[2]].levels.ultra
ok(day3[0].exId === 'back-squat' && PROGRAMS_SPLIT[0].days[2] === 'legs', 'PPL Day 3 → Legs (Ultra starts with Back Squat)')
ok(dayLabel(2, 'backBi', 'en') === 'Day 2 · Back + Biceps' && dayLabel(1, 'push', 'hi') === 'दिन 1 · पुश' && dayLabel(5, 'legs', 'gu') === 'દિવસ 5 · લેગ્સ', 'Day pill labels EN / HI / GU')
ok(Object.values(SPLIT_SHORT).every((v) => v.en && v.hi && v.gu) && PROGRAMS_SPLIT.every((p) => ['en', 'hi', 'gu'].every((l) => (p.name as any)[l] && (p.sub as any)[l])), 'all program names, subtitles and day labels exist in EN / HI / GU')
ok(SPLIT_BY_ID.home.levels.beginner.concat(SPLIT_BY_ID.home.levels.intermediate, SPLIT_BY_ID.home.levels.advanced, SPLIT_BY_ID.home.levels.ultra).every((r) => EX.get(r.exId)?.equipment.includes('none')), 'Home workout uses only no-equipment exercises at every level')
ok(SPLIT_BY_ID.fatloss.levels.ultra.every((r) => r.rest <= 45), 'Fat-loss HIIT keeps rests ≤ 45 s at Ultra')

// level resolution
ok([1, 2, 3, 4, 5, 6].map(levelFromL).join() === 'beginner,beginner,intermediate,advanced,advanced,ultra', 'L1–L2 Beginner, L3 Intermediate, L4–L5 Advanced, L6 Ultra')
ok(resolveLevel({}).level === 'beginner' && resolveLevel({}).source === 'default', 'no saved level → Beginner')
ok(resolveLevel({ quizTaken: false, overall: 1, profileLevel: 'intermediate' }).level === 'intermediate', 'no quiz → profile level used')
ok(resolveLevel({ quizTaken: true, overall: 6, profileLevel: 'beginner' }).level === 'ultra' && resolveLevel({ quizTaken: true, overall: 6 }).source === 'd31', 'saved D31 level L6 → Ultra (beats profile)')
ok(resolveLevel({ quizTaken: true, overall: 2, profileLevel: 'advanced' }).level === 'beginner', 'saved D31 level L2 → Beginner')
const bUser = { quizTaken: true, overall: 1 }, uUser = { quizTaken: true, overall: 6 }
ok(findSplitWorkout('leg day', bUser)?.level === 'beginner' && findSplitWorkout('leg day', uUser)?.level === 'ultra', '"leg day": Beginner user → Beginner Leg Day, Ultra user → Ultra Leg Day')
ok(findSplitWorkout('ultra leg day', bUser)?.level === 'ultra' && findSplitWorkout('ultra leg day', bUser)?.source === 'query', '"ultra leg day" overrides a Beginner profile')
ok(findSplitWorkout('beginner push day', uUser)?.level === 'beginner', '"beginner push day" overrides an Ultra profile')
for (const q of ['leg day', 'push day', 'pull day', 'chest day', 'back day', 'upper body', 'full body', 'लेक दे', 'પુશ ડે', 'pair day']) {
  const r = findSplitWorkout(q, bUser)
  ok(!!r && r.rx.length >= 4, '"' + q + '" → ' + (r ? r.split.name.en + ' · ' + r.level + ' (' + r.rx.length + ' exercises)' : 'NOTHING'))
}

// player items + copy
const items = splitItems(SPLITS[0].levels.ultra, 'hi')
ok(items.length === SPLITS[0].levels.ultra.length && items.every((i) => i.exId && i.sets > 0 && (i.reps != null || i.secs != null) && /^RPE \d+/.test(i.note ?? '')), 'splitItems → valid logger rows (sets, reps/secs, rest, RPE note)')
const L = ['en', 'hi', 'gu'] as const
ok(SPLITS.every((s) => L.every((l) => s.name[l] && s.focus[l])) && Object.values(SPLIT_TXT).every((v) => L.every((l) => v[l])) && Object.values(LEVEL_NAME).every((v) => L.every((l) => v[l])), 'all split names, level names and card copy exist in EN / HI / GU')
ok(SPLITS.every((s) => s.name.hi !== s.name.en && s.name.gu !== s.name.en), 'HI / GU split names are translated (not English copies)')

console.log('\n' + passed + ' passed, ' + failed + ' failed')
if (failed) process.exit(1)

// Photo auto-detect audit (t321u–t336u): Back vs Front lever (head left + right, occluded face/feet), tuck levers, planche vs
// push-up, handstand vs overhead press, human flag vs side plank, squat vs deadlift/RDL, pull-up vs dip, bench, boxing guard,
// bridge, L-sit, splits — on REAL MediaPipe landmarks from Darshan's photos (scripts/fixtures/pose-real.json, photo + mirrored)
// and on synthetic geometry. Also checks the Back Lever muscles / focus / technique (never the Front Lever lats map).
import { rolldown } from 'rolldown'
import fs from 'node:fs'
const bundle = await rolldown({ input: new URL('./form-detect-entry.ts', import.meta.url).pathname, platform: 'node', logLevel: 'silent' })
const { output } = await bundle.generate({ format: 'esm', codeSplitting: false })
const m = await import('data:text/javascript;base64,' + Buffer.from(output[0].code).toString('base64'))
let failed = 0, passed = 0
const ok = (c, msg) => { if (c) passed++; else { failed++; console.log('✗ ' + msg) } }
const fmt = (g) => g.map((x) => x.id + (x.sure ? '!' : '')).join(', ')
const W = 1000, H = 1000
// ---------- synthetic poses ----------
function mk(q, hide = []) {
  const lm = []
  const pt = (name, side) => { const v = q[name + side] ?? q[name]; return v }
  const idx = { nose: [0], eyeL: [1, 2, 3], eyeR: [4, 5, 6], earL: [7], earR: [8], mouthL: [9], mouthR: [10] }
  for (let i = 0; i < 33; i++) lm.push(null)
  const set = (i, xy, vis = 0.99) => { lm[i] = { x: xy[0] / W, y: xy[1] / H, visibility: vis, presence: 0.99, z: 0 } }
  const nose = q.nose, earL = q.earL ?? q.ear, earR = q.earR ?? q.ear
  set(0, nose); for (const i of [1, 2, 3]) set(i, [(nose[0] + earL[0]) / 2, (nose[1] + earL[1]) / 2]); for (const i of [4, 5, 6]) set(i, [(nose[0] + earR[0]) / 2, (nose[1] + earR[1]) / 2])
  set(7, earL); set(8, earR); set(9, nose); set(10, nose)
  const L = { sh: 11, el: 13, wr: 15, pinky: 17, index: 19, thumb: 21, hip: 23, knee: 25, ank: 27, heel: 29, toe: 31 }
  for (const [s, off] of [['L', 0], ['R', 1]]) for (const [k, i] of Object.entries(L)) {
    const src = { pinky: 'wr', index: 'wr', thumb: 'wr' }[k] ?? k
    set(i + off, pt(src, s))
  }
  for (const i of hide) lm[i] = { ...lm[i], visibility: 0.1 }
  return lm
}
const mirror = (q) => Object.fromEntries(Object.entries(q).map(([k, v]) => [k, [W - v[0], v[1]]]))
const guess = (lm) => m.guessExercise(m.buildPose(lm, W, H))
const BL = { nose: [700, 518], ear: [680, 494], sh: [600, 500], el: [560, 430], wr: [520, 360], hip: [420, 505], knee: [280, 505], ank: [150, 505], heel: [140, 490], toe: [118, 522] }
const FL = { ...BL, nose: [700, 482], ear: [680, 506], wr: [560, 360], el: [580, 430], heel: [140, 520], toe: [118, 488] }
const FACE = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], FEET = [29, 30, 31, 32]
for (const [nm, q] of [['head right', BL], ['head left', mirror(BL)]]) {
  const g = guess(mk(q)); ok(g[0]?.id === 'back-lever' && g[0].sure, 'Back lever ' + nm + ' → Back Lever (got ' + fmt(g) + ')')
  ok(g.some((x) => x.id === 'full-front-lever'), 'Back lever ' + nm + ': Front Lever offered as the quick switch')
  const gf = guess(mk(q, FEET)); ok(gf[0]?.id === 'back-lever', 'Back lever ' + nm + ', feet hidden → face alone says Back Lever (got ' + fmt(gf) + ')')
  const ge = guess(mk(q, [7, 8])); ok(ge[0]?.id === 'back-lever', 'Back lever ' + nm + ', ears hidden → toes say Back Lever (got ' + fmt(ge) + ')')
  const gn = guess(mk(q, [...FACE, ...FEET])); ok(gn.length >= 2 && !gn[0].sure && gn.some((x) => x.id === 'back-lever') && gn.some((x) => x.id === 'full-front-lever'), 'Back lever ' + nm + ', face+feet hidden → honest: not sure, both levers offered (got ' + fmt(gn) + ')')
}
for (const [nm, q] of [['head right', FL], ['head left', mirror(FL)]]) {
  const g = guess(mk(q)); ok(g[0]?.id === 'full-front-lever' && g[0].sure, 'Front lever ' + nm + ' → Full Front Lever (got ' + fmt(g) + ')')
  ok(g.some((x) => x.id === 'back-lever'), 'Front lever ' + nm + ': Back Lever offered as the quick switch')
}
// conflicting face vs feet → not sure
{ const g = guess(mk({ ...BL, heel: FL.heel, toe: FL.toe })); ok(!g[0]?.sure, 'face says prone, feet say supine → not sure (got ' + fmt(g) + ')') }
const tuckBL = { ...BL, knee: [340, 505], ank: [362, 590], heel: [380, 585], toe: [360, 612] }
const tuckFL = { ...FL, knee: [470, 390], ank: [380, 420], heel: [370, 432], toe: [350, 405] }
{ const g = guess(mk(tuckBL)); ok(g[0]?.id === 'tuck-back-lever', 'Tuck back lever → Tuck Back Lever (got ' + fmt(g) + ')') }
{ const g = guess(mk(mirror(tuckBL))); ok(g[0]?.id === 'tuck-back-lever', 'Tuck back lever head left → Tuck Back Lever (got ' + fmt(g) + ')') }
{ const g = guess(mk(tuckFL)); ok(g[0]?.id === 'tuck-front-lever', 'Tuck front lever → Tuck Front Lever (got ' + fmt(g) + ')') }
// planche vs push-up
const PL = { nose: [700, 515], ear: [680, 495], sh: [600, 500], el: [560, 570], wr: [520, 640], hip: [420, 500], knee: [280, 500], ank: [150, 500], heel: [140, 486], toe: [120, 515] }
const PU = { nose: [690, 470], ear: [670, 450], sh: [600, 450], el: [600, 545], wr: [600, 640], hip: [420, 500], knee: [280, 545], ank: [150, 600], heel: [160, 590], toe: [140, 640] }
for (const [nm, q] of [['', PL], [' (mirrored)', mirror(PL)]]) { const g = guess(mk(q)); ok(g[0]?.id === 'full-planche' && g[0].sure, 'Planche' + nm + ' → Full Planche (got ' + fmt(g) + ')') }
for (const [nm, q] of [['', PU], [' (mirrored)', mirror(PU)]]) { const g = guess(mk(q)); ok(g[0]?.id === 'push-up' && g[0].sure, 'Push-up' + nm + ' → Push-Up, not planche (got ' + fmt(g) + ')') }
{ const g = guess(mk({ ...PL, knee: [490, 580], ank: [400, 570], heel: [390, 556], toe: [380, 585] })); ok(g[0]?.id === 'tuck-planche', 'Tuck planche → Tuck Planche (got ' + fmt(g) + ')') }
// handstand vs overhead press
const HS = { nose: [510, 800], ear: [500, 790], wr: [500, 900], el: [500, 820], sh: [500, 740], hip: [500, 560], knee: [500, 400], ank: [500, 250], heel: [490, 240], toe: [510, 230] }
{ const g = guess(mk(HS)); ok(g[0]?.id === 'freestanding-handstand' && g[0].sure, 'Handstand → Freestanding Handstand (got ' + fmt(g) + ')') }
const OHP = { nose: [500, 200], earL: [480, 205], earR: [520, 205], shL: [440, 280], shR: [560, 280], elL: [430, 180], elR: [570, 180], wrL: [450, 90], wrR: [550, 90], hipL: [460, 520], hipR: [540, 520], kneeL: [460, 700], kneeR: [540, 700], ankL: [460, 880], ankR: [540, 880], heelL: [460, 890], heelR: [540, 890], toeL: [460, 900], toeR: [540, 900] }
{ const g = guess(mk(OHP)); ok(g.length && !g.some((x) => /handstand|headstand/.test(x.id)), 'Standing arms overhead is never called a handstand (got ' + fmt(g) + ')') }
// human flag vs side plank
const FLAG = { nose: [330, 400], ear: [340, 410], wrL: [300, 300], wrR: [300, 520], elL: [330, 340], elR: [330, 480], sh: [380, 420], hip: [560, 430], knee: [700, 430], ank: [850, 430], heel: [860, 420], toe: [870, 440] }
const SP = { nose: [360, 600], ear: [370, 610], wrL: [400, 500], wrR: [400, 800], elL: [400, 570], elR: [400, 730], sh: [400, 650], hip: [620, 720], knee: [740, 760], ank: [850, 800], heel: [860, 795], toe: [870, 800] }
{ const g = guess(mk(FLAG)); ok(/flag/.test(g[0]?.id ?? '') && g[0].sure, 'Human flag → Human Flag (got ' + fmt(g) + ')') }
{ const g = guess(mk(SP)); ok(g[0]?.id === 'side-plank', 'Side plank (hand + feet on the floor) → Side Plank, not a flag (got ' + fmt(g) + ')') }
// squat vs RDL vs deadlift lockout
const SQ = { nose: [500, 340], ear: [480, 345], sh: [470, 420], el: [440, 500], wr: [470, 430], hip: [500, 600], knee: [620, 610], ank: [580, 780], heel: [560, 785], toe: [620, 790] }
{ const g = guess(mk(SQ)); ok(g[0]?.id === 'back-squat' && g[0].sure, 'Side-view squat → Back Squat (got ' + fmt(g) + ')') }
const RDL = { nose: [720, 470], ear: [700, 450], sh: [650, 450], el: [650, 550], wr: [650, 650], hip: [450, 450], knee: [460, 620], ank: [460, 800], heel: [440, 805], toe: [500, 810] }
{ const g = guess(mk(RDL)); ok(['romanian-deadlift', 'barbell-row', 'deadlift'].includes(g[0]?.id) && !g.some((x) => /squat|lever|planche|push-up/.test(x.id)), 'Hinge → RDL / row / deadlift only (got ' + fmt(g) + ')') }
{ const g = guess(mk({ ...RDL, el: [600, 560], wr: [560, 480] })); ok(g[0]?.id === 'barbell-row' && g[0].sure, 'Hinge with the elbows pulled → Barbell Row (got ' + fmt(g) + ')') }
// pull-up vs dip
const PULL = { nose: [500, 230], earL: [480, 235], earR: [520, 235], shL: [460, 280], shR: [540, 280], elL: [420, 200], elR: [580, 200], wrL: [450, 100], wrR: [550, 100], hipL: [470, 520], hipR: [530, 520], kneeL: [470, 700], kneeR: [530, 700], ankL: [470, 880], ankR: [530, 880], heelL: [470, 890], heelR: [530, 890], toeL: [470, 900], toeR: [530, 900] }
{ const g = guess(mk(PULL)); ok(g[0]?.id === 'pull-up' && !g.some((x) => x.id === 'dips'), 'Hang → Pull-Up (got ' + fmt(g) + ')') }
const DIP = { nose: [540, 330], ear: [520, 335], sh: [500, 400], el: [440, 520], wr: [520, 500], hip: [500, 620], knee: [560, 720], ank: [480, 800], heel: [470, 790], toe: [470, 810] }
{ const g = guess(mk(DIP)); ok(g[0]?.id === 'dips' && !g.some((x) => x.id === 'pull-up'), 'Dip bottom → Dips (got ' + fmt(g) + ')') }
// bench press
const BENCH = { nose: [330, 485], ear: [350, 506], sh: [400, 500], el: [400, 400], wr: [400, 300], hip: [600, 505], knee: [750, 500], ank: [760, 650], heel: [750, 655], toe: [790, 650] }
for (const [nm, q] of [['', BENCH], [' (mirrored)', mirror(BENCH)]]) { const g = guess(mk(q)); ok(g[0]?.id === 'bench-press' && !g[0].id.includes('lever'), 'Bench press' + nm + ' → Bench Press, not a lever (got ' + fmt(g) + ')') }
// boxing guard / unknown never forced into a lift
const GUARD = { ...OHP, elL: [430, 400], elR: [570, 400], wrL: [470, 250], wrR: [530, 250], nose: [500, 230] }
{ const g = guess(mk(GUARD)); ok(/^boxing/.test(g[0]?.id ?? '') && !g[0].sure, 'Boxing guard → boxing options, not sure (got ' + fmt(g) + ')') }
// mobility: bridge, L-sit
const BR = { nose: [280, 700], ear: [300, 690], wr: [300, 800], el: [310, 720], sh: [330, 640], hip: [550, 450], knee: [700, 560], ank: [720, 800], heel: [700, 805], toe: [760, 805] }
{ const g = guess(mk(BR)); ok(g[0]?.id === 'bridge', 'Bridge / wheel → Bridge, never a handstand (got ' + fmt(g) + ')') }
const LS = { nose: [540, 230], ear: [510, 240], sh: [500, 300], el: [490, 420], wr: [480, 530], hip: [500, 520], knee: [650, 520], ank: [800, 520], heel: [800, 535], toe: [830, 510] }
{ const g = guess(mk(LS)); ok(g[0]?.id === 'l-sit' && g[0].sure, 'L-sit → L-Sit (got ' + fmt(g) + ')') }
// ---------- real photos (MediaPipe on Darshan's photos, each also mirrored) ----------
const fx = JSON.parse(fs.readFileSync(new URL('./fixtures/pose-real.json', import.meta.url), 'utf8'))
const real = (k) => { const f = fx[k]; const lm = f.lm.map(([x, y, visibility, presence, z]) => ({ x, y, visibility, presence, z })); return m.guessExercise(m.buildPose(lm, f.w, f.h)) }
const expect = [
  [/back-lever/, (g) => g[0]?.id === 'back-lever' && g[0].sure && g.some((x) => x.id === 'full-front-lever'), 'Back Lever (sure) + Front Lever switch'],
  [/shoot-067/, (g) => g[0]?.id === 'full-human-flag' && g[0].sure, 'Full Human Flag'],
  [/clip-human-flag/, (g) => /flag/.test(g[0]?.id ?? ''), 'flag family'],
  [/shoot-06[89]|shoot-07[01]/, (g) => g[0]?.id === 'freestanding-handstand' && g[0].sure, 'Freestanding Handstand'],
  [/shoot-08[16]/, (g) => g[0]?.id === 'handstand-push-up' && !g[0].sure, 'Handstand Push-Up (asks)'],
  [/clip-headstand/, (g) => g.slice(0, 2).some((x) => x.id === 'headstand'), 'Headstand in the top 2'],
  [/shoot-034|shoot-072/, (g) => g[0]?.id === 'middle-split' && g[0].sure, 'Middle Split'],
  [/shoot-055|shoot-096|nordic/, (g) => g[0]?.id === 'nordic-curl', 'Nordic Curl (never push-up)'],
  [/shoot-065|shoot-066|shoot-098|clip-back-squat/, (g) => g[0]?.id === 'back-squat', 'Back Squat'],
  [/shoot-079|sl-rdl/, (g) => g[0]?.id === 'single-leg-rdl' && g[0].sure, 'Single-Leg RDL'],
  [/shoot-056/, (g) => ['single-leg-rdl', 'romanian-deadlift'].includes(g[0]?.id), 'B-stance RDL → single-leg / RDL'],
  [/shoot-090/, (g) => g[0]?.id === 'lat-pulldown' && g[0].sure, 'Lat Pulldown (not a split)'],
  [/shoot-057|shoot-064|clip-deadlift/, (g) => g[0]?.id === 'deadlift' && !g[0].sure, 'Deadlift lockout (asks, never dips)'],
  [/clip-barbell-row/, (g) => !g[0]?.sure && g.some((x) => x.id === 'barbell-row'), 'row vs RDL → asks'],
  [/clip-hip-thrust/, (g) => g[0]?.id === 'hip-thrust', 'Hip Thrust'],
  [/pull-up/, (g) => g[0]?.id === 'pull-up', 'Pull-Up'],
  [/clip-overhead-press/, (g) => g[0]?.id === 'overhead-press', 'Overhead Press'],
  [/clip-lat-pulldown/, (g) => g[0]?.id === 'lat-pulldown', 'Lat Pulldown'],
]
// a SURE call on a real photo must be one of these ids for that photo's movement (no confident wrong label)
const allowed = { 'back-lever': ['back-lever'], 'human-flag-progression': ['full-human-flag', 'human-flag-progression'], 'freestanding-handstand': ['freestanding-handstand'], 'handstand-push-up': ['handstand-push-up', 'freestanding-handstand'], 'front-squat': ['front-squat'], 'bulgarian-split-squat': ['bulgarian-split-squat'], 'romanian-deadlift': ['romanian-deadlift', 'single-leg-rdl'], 'b-stance-rdl': ['single-leg-rdl', 'romanian-deadlift'], 'deadlift': [], 'back-squat': ['back-squat'], 'dips': ['dips'], 'lat-pulldown': ['lat-pulldown'], 'middle-split': ['middle-split'], 'nordic-negative': ['nordic-curl'], 'nordic-curl': ['nordic-curl'], 'single-leg-rdl-loaded': ['single-leg-rdl'], 'single-leg-rdl': ['single-leg-rdl'], 'barbell-row': ['barbell-row'], 'headstand': ['headstand'], 'hip-thrust': ['hip-thrust'], 'overhead-press': ['overhead-press'], 'pull-up': ['pull-up'], 'hanging-knee-raise': ['hanging-knee-raise'], 'seated-cable-row': ['seated-cable-row'] }
let realN = 0
for (const k of Object.keys(fx)) {
  const g = real(k), label = k.split('|')[1].replace('~flip', '')
  realN++
  for (const [re, fn, what] of expect) if (re.test(k)) ok(fn(g), 'real ' + k + ' → ' + what + ' (got ' + fmt(g) + ')')
  if (g[0]?.sure) ok((allowed[label] ?? []).includes(g[0].id), 'real ' + k + ': confident label must be right (got ' + fmt(g) + ')')
  ok(JSON.stringify(real(k)) === JSON.stringify(g), 'real ' + k + ': same landmarks → same answer')
}
// ---------- Back Lever data: muscles, focus, technique, names (EN/HI/GU) ----------
const bl = m.exerciseSetup('back-lever'), fl = m.exerciseSetup('full-front-lever')
ok(bl.profileId === 'back_lever' && bl.mode === 'technique', 'back-lever uses its own back_lever profile (got ' + bl.profileId + ')')
ok(/chest/i.test(bl.profile.focus.en) && !/lats/i.test(bl.profile.focus.en) && bl.profile.focus.hi && bl.profile.focus.gu, 'Back Lever focus = front delts · chest · biceps (not Lats): ' + bl.profile.focus.en)
ok(/lats/i.test(fl.profile.focus.en), 'Front Lever focus keeps Lats')
const rb = m.rolesFor('back-lever'), rf = m.rolesFor('full-front-lever')
ok(rb.delt_ant === 'primary' && rb.pec_major === 'primary' && rb.biceps === 'primary' && rb.lats !== 'primary', 'Back Lever muscles: front delts, pecs, biceps primary; lats not primary')
ok(rb.glute_max && rb.erectors, 'Back Lever: glutes + erectors hold the prone line')
ok(rf.lats === 'primary' && rf.rectus_abdominis === 'primary', 'Front Lever muscles: lats + abs primary')
ok(m.musclesFor('back-lever').primary.includes('chest') && !m.musclesFor('back-lever').primary.includes('lats'), 'Back Lever coarse map (overlay focus line): chest/shoulders/biceps, not lats')
for (const id of ['tuck-back-lever', 'tuck-planche', 'straddle-planche', 'full-planche', 'bridge', 'pancake-stretch']) {
  const e = m.analysisEx(id); ok(e && e.name && e.nameHi && e.nameGu && /[\u0900-\u097F]/.test(e.nameHi) && /[\u0A80-\u0AFF]/.test(e.nameGu), id + ': EN/HI/GU names')
}
for (const id of ['back-lever', 'tuck-back-lever', 'full-planche']) for (const t of m.exerciseSetup(id).profile.technique ?? []) ok(t.label.en && t.label.hi && t.label.gu, id + ': technique label in 3 languages')
const r2 = m.rolesFor('human-flag-progression'); ok(r2.obliques === 'primary' && r2.lats === 'primary', 'Human Flag: obliques + lats primary')
const r3 = m.rolesFor('middle-split'); ok(r3.adductors === 'primary' && r3.hamstrings === 'primary', 'Middle split: adductors + hamstrings primary')
// D31 NotebookLM palette: primary red · secondary orange · stabiliser electric blue (shape fill + label text)
const rgb = (c) => c.startsWith('#') ? [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) : c.match(/[\d.]+/g).slice(0, 3).map(Number)
for (const k of ['fill', 'text']) {
  const [pr, pg, pb] = rgb(m.ROLE_COLOR.primary[k]), [sr, sg, sb] = rgb(m.ROLE_COLOR.secondary[k]), [br, bg, bb] = rgb(m.ROLE_COLOR.stabilizer[k])
  ok(pr > 220 && pg < 100 && pb < 100, 'primary ' + k + ' is red')
  ok(sr > 220 && sg > 110 && sg < 180 && sb < 80, 'secondary ' + k + ' is orange')
  ok(bb > 220 && bg > 140 && br < 90, 'stabilizer ' + k + ' is electric blue')
}
const rbl = m.rolesFor('back-lever'); ok(rbl.delt_ant === 'primary' && rbl.biceps === 'primary' && rbl.pec_major === 'primary' && rbl.glute_max === 'secondary' && rbl.hamstrings === 'secondary' && rbl.erectors === 'secondary' && rbl.rectus_abdominis === 'stabilizer', 'Back Lever roles: delt/pec/biceps primary, glutes/hamstrings/erectors secondary, abs stabiliser')
const rms = m.rolesFor('middle-split'); ok(rms.adductors === 'primary' && rms.hamstrings === 'primary', 'Middle Split roles: adductors + hamstrings primary')
console.log('form-detect: ' + passed + ' passed, ' + failed + ' failed (' + realN + ' real photo landmark sets)')
process.exit(failed ? 1 : 0)

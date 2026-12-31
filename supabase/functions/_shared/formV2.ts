/**
 * Visual Movement Analysis v2 — pure core shared by the Edge Functions (analyze-form, render-anatomy) and the app.
 * No Deno / npm / DOM imports, so the browser bundle and the Node tests can import it too (same pattern as pricing.json).
 * Nothing here quotes an accuracy percentage. Muscle "load" is an ESTIMATE of relative emphasis, never a measurement.
 */
import pricing from './pricing.json' with { type: 'json' }

export const VISION_MODEL_DEFAULT = 'gemini-3.5-flash-lite'
export const IMAGE_MODEL_DEFAULT = 'gemini-3.1-flash-image'
/** tried in order when the configured image model id is not available (404 / unsupported) */
export const IMAGE_MODEL_FALLBACKS = ['gemini-3.1-flash-image', 'gemini-nano-banana-2.1', 'gemini-3.1-flash-image-preview', 'gemini-2.5-flash-image']
export const VISION_MODEL_FALLBACKS = ['gemini-3.5-flash-lite', 'gemini-2.5-flash']
export const MAX_IMAGE_BYTES = 4 * 1024 * 1024
export const LANGS3 = ['en', 'hi', 'gu'] as const

/** AI anatomy posters per month (PROPOSAL — Darshan confirms; lives in pricing.json → anatomyPosters). */
const posters = (pricing as unknown as { anatomyPosters: Record<string, number> }).anatomyPosters
export const PLAN_POSTERS: Record<string, number> = { ...posters, premium: posters.platinum, coaching: posters.platinum }

/** The app's own 29 fine-muscle ids (src/data/analysis/anatomy.json → names). scripts/test-form-v2.ts keeps them in sync. */
export const MUSCLE_IDS = ['pec_major', 'delt_ant', 'delt_lat', 'delt_post', 'biceps', 'brachialis', 'triceps', 'forearm_flexors', 'forearm_extensors', 'lats', 'traps_upper', 'traps_mid', 'rhomboids', 'teres_major', 'infraspinatus', 'serratus', 'rectus_abdominis', 'obliques', 'erectors', 'glute_max', 'glute_med', 'rectus_femoris', 'vastus_lateralis', 'vastus_medialis', 'hamstrings', 'adductors', 'gastrocnemius', 'soleus', 'tibialis'] as const
export type MuscleIdV2 = (typeof MUSCLE_IDS)[number]
const IDSET = new Set<string>(MUSCLE_IDS)

export type L3 = { en: string; hi: string; gu: string }
export type MuscleLoad = { id: MuscleIdV2; load: number }
export type RoleV2 = 'primary' | 'secondary' | 'stabilizer'
export type FormV2Analysis = {
  person_visible: boolean
  exercise: { name: L3; id_guess: string; confidence: 'low' | 'medium' | 'high'; visibility_note: L3 }
  view: 'front' | 'back' | 'side' | 'three_quarter' | 'unclear'
  phase: string
  muscles: Record<RoleV2, MuscleLoad[]>
  form: { status: 'good' | 'needs_fix' | 'warning'; appreciation: L3[]; warnings: { severity: 'minor' | 'major'; issue: L3; fix: L3 }[] }
  movement_path_cue: L3
  coaching_summary: L3
  estimate_note: L3
  /** Visual Exercise Coach (Gem-style card + composite). Optional: older saved analyses do not have them. */
  movement_phase_label?: L3
  mechanics?: L3
  okay?: L3[]
  next_step?: L3[]
  verdict?: L3
  /** short UPPERCASE English cue for the image callout, e.g. KEEP HIPS SQUARE & SOFT KNEE */
  form_cue_short?: string
  /** where a label leader line should point, per visible muscle — x / y normalised 0–1000 of the photo */
  label_points?: { id: MuscleIdV2; x: number; y: number }[]
  /** the athlete's head box (0–1000) so labels never cover the face */
  head_box?: { x0: number; y0: number; x1: number; y1: number }
  /** Optional multi-section biomechanics breakdown (backward-compatible; older clients ignore it). */
  breakdown?: BiomechanicsBreakdown
}
export type BiomechanicsBreakdown = {
  summary: L3
  anchor_point: L3
  force_vector: L3
  stability_cue: L3
  programming: { strength: L3; hypertrophy: L3; endurance: L3 }
  progression: { easier: L3; harder: L3 }
}

const L3_SCHEMA = { type: 'OBJECT', properties: { en: { type: 'STRING' }, hi: { type: 'STRING' }, gu: { type: 'STRING' } }, required: ['en', 'hi', 'gu'] }
const MUSCLE_ITEM = { type: 'OBJECT', properties: { id: { type: 'STRING', enum: [...MUSCLE_IDS] }, load: { type: 'INTEGER' } }, required: ['id', 'load'] }

export const ANALYSIS_SCHEMA = {
  type: 'OBJECT',
  properties: {
    person_visible: { type: 'BOOLEAN' },
    exercise: {
      type: 'OBJECT',
      properties: { name: L3_SCHEMA, id_guess: { type: 'STRING' }, confidence: { type: 'STRING', enum: ['low', 'medium', 'high'] }, visibility_note: L3_SCHEMA },
      required: ['name', 'confidence', 'visibility_note'],
    },
    view: { type: 'STRING', enum: ['front', 'back', 'side', 'three_quarter', 'unclear'] },
    phase: { type: 'STRING', enum: ['start', 'mid', 'peak', 'lockout', 'hold', 'unclear'] },
    muscles: {
      type: 'OBJECT',
      properties: { primary: { type: 'ARRAY', items: MUSCLE_ITEM }, secondary: { type: 'ARRAY', items: MUSCLE_ITEM }, stabilizer: { type: 'ARRAY', items: MUSCLE_ITEM } },
      required: ['primary', 'secondary', 'stabilizer'],
    },
    form: {
      type: 'OBJECT',
      properties: {
        status: { type: 'STRING', enum: ['good', 'needs_fix', 'warning'] },
        appreciation: { type: 'ARRAY', items: L3_SCHEMA },
        warnings: { type: 'ARRAY', items: { type: 'OBJECT', properties: { severity: { type: 'STRING', enum: ['minor', 'major'] }, issue: L3_SCHEMA, fix: L3_SCHEMA }, required: ['severity', 'issue', 'fix'] } },
      },
      required: ['status', 'appreciation', 'warnings'],
    },
    movement_path_cue: L3_SCHEMA,
    coaching_summary: L3_SCHEMA,
    movement_phase_label: L3_SCHEMA,
    mechanics: L3_SCHEMA,
    okay: { type: 'ARRAY', items: L3_SCHEMA },
    next_step: { type: 'ARRAY', items: L3_SCHEMA },
    verdict: L3_SCHEMA,
    form_cue_short: { type: 'STRING' },
    label_points: { type: 'ARRAY', items: { type: 'OBJECT', properties: { id: { type: 'STRING', enum: [...MUSCLE_IDS] }, x: { type: 'INTEGER' }, y: { type: 'INTEGER' } }, required: ['id', 'x', 'y'] } },
    head_box: { type: 'OBJECT', properties: { x0: { type: 'INTEGER' }, y0: { type: 'INTEGER' }, x1: { type: 'INTEGER' }, y1: { type: 'INTEGER' } }, required: ['x0', 'y0', 'x1', 'y1'] },
    breakdown: {
      type: 'OBJECT',
      properties: {
        summary: L3_SCHEMA,
        anchor_point: L3_SCHEMA,
        force_vector: L3_SCHEMA,
        stability_cue: L3_SCHEMA,
        programming: { type: 'OBJECT', properties: { strength: L3_SCHEMA, hypertrophy: L3_SCHEMA, endurance: L3_SCHEMA }, required: ['strength', 'hypertrophy', 'endurance'] },
        progression: { type: 'OBJECT', properties: { easier: L3_SCHEMA, harder: L3_SCHEMA }, required: ['easier', 'harder'] },
      },
    },
  },
  required: ['person_visible', 'exercise', 'view', 'muscles', 'form', 'movement_path_cue', 'coaching_summary', 'movement_phase_label', 'mechanics', 'okay', 'next_step', 'verdict', 'form_cue_short', 'label_points', 'head_box'],
}

export function buildAnalyzePrompt(o: { angles?: Record<string, number>; lang: string; exerciseHint?: string; view?: string }): string {
  const angles = o.angles ?? {}
  const angleLine = Object.keys(angles).length ? Object.entries(angles).map(([k, v]) => k + ' ' + Math.round(v) + '°').join('; ') : 'none reliably visible'
  return [
    'You are the D31 Movement Analyst for D31.UNIVERSE (built by Darshan Chavda). Analyse ONE photo of a person exercising. Direct, sharp, kind, professional biomechanics. No flattery, no medical diagnosis.',
    '',
    'GROUND RULES',
    '1. Use ONLY what is visible in the photo plus these 2-D joint angles measured in the browser: ' + angleLine + '. Never invent other numbers. When you mention an angle, use plain words (e.g. hip angle, torso lean), never the raw key names. A 2-D photo cannot show depth/rotation, so say so in visibility_note when it matters.',
    "2. If no person is clearly visible, set person_visible=false, exercise.confidence='low', and leave muscles and warnings empty.",
    '3. NEVER write an accuracy or confidence percentage anywhere. Confidence is only low / medium / high.',
    '4. muscles: pick ids ONLY from the allowed enum. primary = the main movers (red), secondary = assisting movers (yellow), stabilizer = muscles that hold position (green). Each muscle has load 0-100 = ESTIMATED relative emphasis for THIS rep/position (not a measurement). Typical sizes: primary 65-100, secondary 35-70, stabilizer 10-45. Max 6 primary, 6 secondary, 6 stabilizer. A muscle appears in one role only.',
    "5. form.status: 'good' = technique sound (give 2-4 specific appreciation points, no warnings); 'needs_fix' = small corrections (1-3 warnings, severity minor); 'warning' = a risky pattern is visible (at least one severity major with a precise fix). Every warning needs: what is wrong, where (body part + angle if measured), and ONE exact fix cue.",
    "6. Appreciation must be honest and specific (e.g. 'Neutral spine through the lift'), not generic praise.",
    "7. movement_path_cue = one short line describing the path of the bar/limb (e.g. 'bar stays over mid-foot, vertical path').",
    '8. coaching_summary = 2 short sentences: verdict + next step.',
    '9. Every L3 text object needs en, hi and gu. Hindi in Devanagari (gym terms may stay in English), Gujarati in Gujarati script. Short, plain sentences an everyday gym-goer understands. Keep each string under 160 characters.',
    "10. movement_phase_label = 2-4 word name of the exact phase shown (e.g. 'Peak Hip Hinge', 'Bottom of Squat', 'End-Range Side Stretch').",
    '11. mechanics = 1-2 concise sentences: what the joints and muscles are doing biomechanically in this frame (e.g. hip hinge on the standing leg, hamstrings lengthening under load, spine neutral).',
    "12. okay = 1-3 points that are decent but worth refining (the 🟡 OKAY list). Do not repeat warnings or appreciation. Empty only if truly nothing.",
    '13. next_step = 2-3 short actionable cues for the next set/session. verdict = ONE punchy D31 VERDICT line (overall rating of this rep + the single most important thing).',
    "14. form_cue_short = ONE English cue in UPPERCASE, 3-7 words, letters, spaces and & only (e.g. 'KEEP HIPS SQUARE & SOFT KNEE'). It is printed on the photo, so make it the most useful cue.",
    '15. label_points = for every muscle you listed that is VISIBLE in this photo, the point on the CENTRE of that muscle on the body surface where a label line should touch it. x and y are integers 0-1000 (x from the left edge, y from the top edge of the image). Be precise: the point must sit on that muscle of the athlete, not on the background or equipment. Omit muscles that are hidden.',
    "16. head_box = the athlete's head bounding box, integers 0-1000 (x0,y0 top-left; x1,y1 bottom-right). If not visible, use 0,0,0,0.",
    '17. breakdown (optional biomechanics poster data, EN/HI/GU): summary = 1 crisp biomechanics headline; anchor_point = grip/stance/base of support mechanics; force_vector = exact drive direction (e.g. drive elbows toward hips); stability_cue = core/pelvis/spine tension cue to stop energy leaks; programming = sets x reps for strength (1-5 reps), hypertrophy (8-12 reps), endurance (15+ reps); progression = easier scaling and harder variation.',
    o.exerciseHint ? '17. The user says the exercise is: ' + String(o.exerciseHint).slice(0, 80) + ' (verify against the photo; if it clearly differs, trust the photo).' : '',
    o.view ? 'Camera view estimate from the app: ' + String(o.view).slice(0, 20) + '.' : '',
    "Preferred display language is '" + o.lang + "' but fill all three.",
  ].filter(Boolean).join('\n')
}

// strip anything that looks like a quoted accuracy / confidence percentage
const NO_PCT = /\b\d{1,3}\s?%\s*(accura\w*|confiden\w*|sure|certain\w*)|(accura\w*|confiden\w*)\s*(of|:|is|=)?\s*\d{1,3}\s?%/gi
export const stripPct = (s: unknown) => String(s ?? '').replace(NO_PCT, '').replace(/\s{2,}/g, ' ').trim()
type AnyObj = Record<string, unknown>
const obj = (v: unknown): AnyObj => (v && typeof v === 'object' ? (v as AnyObj) : {})
export function cleanL3(v: unknown): L3 {
  const o = obj(v)
  const en = String(o.en ?? '').slice(0, 400)
  return { en: stripPct(en), hi: stripPct(String(o.hi ?? en).slice(0, 600)), gu: stripPct(String(o.gu ?? en).slice(0, 600)) }
}

export const ESTIMATE_NOTE: L3 = {
  en: 'Muscle load is an AI estimate of relative emphasis from the visible position, not a measurement.',
  hi: 'मसल लोड फोटो में दिखती पोज़िशन से AI का अनुमान है, माप नहीं।',
  gu: 'મસલ લોડ ફોટોમાં દેખાતી પોઝિશન પરથી AI નો અંદાજ છે, માપ નથી.',
}

export function sanitizeAnalysis(rawIn: unknown): FormV2Analysis {
  const raw = obj(rawIn)
  const person_visible = raw.person_visible !== false
  const ex = obj(raw.exercise)
  const conf = ex.confidence === 'medium' || ex.confidence === 'high' ? ex.confidence : 'low'
  const views = ['front', 'back', 'side', 'three_quarter', 'unclear'] as const
  const view = (views as readonly string[]).includes(String(raw.view)) ? (raw.view as FormV2Analysis['view']) : 'unclear'
  const seen = new Set<string>()
  const role = (arr: unknown): MuscleLoad[] => (Array.isArray(arr) ? arr : [])
    .map(obj)
    .filter((m) => IDSET.has(String(m.id)) && !seen.has(String(m.id)) && !!seen.add(String(m.id)))
    .slice(0, 6)
    .map((m) => ({ id: String(m.id) as MuscleIdV2, load: Math.max(0, Math.min(100, Math.round(Number(m.load) || 0))) }))
  const mu = obj(raw.muscles)
  const muscles = person_visible ? { primary: role(mu.primary), secondary: role(mu.secondary), stabilizer: role(mu.stabilizer) } : { primary: [], secondary: [], stabilizer: [] }
  const f = obj(raw.form)
  const warnings = (Array.isArray(f.warnings) ? f.warnings : []).slice(0, 4).map(obj).map((w) => ({ severity: (w.severity === 'major' ? 'major' : 'minor') as 'major' | 'minor', issue: cleanL3(w.issue), fix: cleanL3(w.fix) }))
  const appreciation = (Array.isArray(f.appreciation) ? f.appreciation : []).slice(0, 4).map(cleanL3)
  let status: FormV2Analysis['form']['status'] = f.status === 'good' || f.status === 'needs_fix' || f.status === 'warning' ? f.status : warnings.length ? 'needs_fix' : 'good'
  // keep status consistent with the evidence the model returned
  if (warnings.some((w) => w.severity === 'major')) status = 'warning'
  else if (warnings.length && status === 'good') status = 'needs_fix'
  else if (!warnings.length && status !== 'good') status = 'good'
  return {
    person_visible,
    exercise: { name: cleanL3(ex.name), id_guess: String(ex.id_guess ?? '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 60), confidence: conf as 'low' | 'medium' | 'high', visibility_note: cleanL3(ex.visibility_note) },
    view,
    phase: String(raw.phase ?? 'unclear').slice(0, 20),
    muscles,
    form: { status, appreciation, warnings },
    movement_path_cue: cleanL3(raw.movement_path_cue),
    coaching_summary: cleanL3(raw.coaching_summary),
    estimate_note: ESTIMATE_NOTE,
    ...visualExtras(raw, muscles, person_visible),
  }
}

const clampK = (v: unknown) => Math.max(0, Math.min(1000, Math.round(Number(v) || 0)))
/** Gem-style extras — only present when the model returned them, so older analyses stay valid. */
function visualExtras(raw: AnyObj, muscles: Record<RoleV2, MuscleLoad[]>, person_visible: boolean): Partial<FormV2Analysis> {
  const out: Partial<FormV2Analysis> = {}
  const l3If = (v: unknown) => { const c = cleanL3(v); return c.en ? c : undefined }
  const list = (v: unknown, n: number) => (Array.isArray(v) ? v : []).slice(0, n).map(cleanL3).filter((x) => x.en)
  const mp = l3If(raw.movement_phase_label); if (mp) out.movement_phase_label = mp
  const me = l3If(raw.mechanics); if (me) out.mechanics = me
  if (Array.isArray(raw.okay)) out.okay = list(raw.okay, 3)
  if (Array.isArray(raw.next_step)) out.next_step = list(raw.next_step, 3)
  const vd = l3If(raw.verdict); if (vd) out.verdict = vd
  const cue = String(raw.form_cue_short ?? '').toUpperCase().replace(/[^A-Z0-9 &'-]/g, ' ').replace(/\s{2,}/g, ' ').trim().slice(0, 48)
  if (cue) out.form_cue_short = cue
  if (person_visible && Array.isArray(raw.label_points)) {
    const listed = new Set<string>([...muscles.primary, ...muscles.secondary, ...muscles.stabilizer].map((m) => m.id))
    const seenP = new Set<string>()
    out.label_points = raw.label_points.map(obj)
      .filter((p) => listed.has(String(p.id)) && !seenP.has(String(p.id)) && !!seenP.add(String(p.id)))
      .slice(0, 18)
      .map((p) => ({ id: String(p.id) as MuscleIdV2, x: clampK(p.x), y: clampK(p.y) }))
      .filter((p) => p.x > 0 || p.y > 0)
  }
  const hb = obj(raw.head_box)
  if (raw.head_box && clampK(hb.x1) > clampK(hb.x0) && clampK(hb.y1) > clampK(hb.y0)) out.head_box = { x0: clampK(hb.x0), y0: clampK(hb.y0), x1: clampK(hb.x1), y1: clampK(hb.y1) }
  if (raw.breakdown && typeof raw.breakdown === 'object') {
    const bd = obj(raw.breakdown)
    const pr = obj(bd.programming)
    const pg = obj(bd.progression)
    const hasAny = l3If(bd.summary) || l3If(bd.anchor_point) || l3If(bd.force_vector) || l3If(bd.stability_cue) || l3If(pr.strength) || l3If(pg.easier)
    if (hasAny) {
      out.breakdown = {
        summary: cleanL3(bd.summary),
        anchor_point: cleanL3(bd.anchor_point),
        force_vector: cleanL3(bd.force_vector),
        stability_cue: cleanL3(bd.stability_cue),
        programming: { strength: cleanL3(pr.strength), hypertrophy: cleanL3(pr.hypertrophy), endurance: cleanL3(pr.endurance) },
        progression: { easier: cleanL3(pg.easier), harder: cleanL3(pg.harder) },
      }
    }
  }
  return out
}

/** English muscle names come from the app's anatomy.json (fineName) and are sent with the ids; the server only keeps
 *  plain letters, so no second name table lives here. Unknown/missing name → readable id. */
export const safeMuscleName = (id: string, name?: unknown) => {
  const n = String(name ?? '').replace(/[^A-Za-z &-]/g, '').replace(/\s{2,}/g, ' ').trim().slice(0, 40)
  return n || id.replace(/_/g, ' ')
}

export type RenderMuscle = { id: string; load?: number; name?: string }
export function buildAnatomyPrompt(o: { exerciseName?: string; view?: string; muscles: Partial<Record<RoleV2, RenderMuscle[]>> }): string {
  const list = (arr?: RenderMuscle[]) => (arr ?? []).filter((m) => IDSET.has(m.id)).map((m) => safeMuscleName(m.id, m.name)).join(', ') || 'none'
  return [
    'Edit this exact photo. It must stay the SAME photograph of the SAME real person: identical face, facial features, skin tone, hair, beard, body shape, pose, camera angle, lighting, clothes, shoes, equipment and gym background. Do not move, resize, crop, zoom, mirror, re-pose or beautify anything. Keep the original framing and aspect ratio. Only add the muscle illustration described below.',
    '',
    "TASK: D31.UNIVERSE Visual Exercise Coach muscle-activation render, like a premium sports-science anatomy poster. Paint ultra-clean, photorealistic anatomical muscle illustration directly onto the athlete's real body, precisely fitted to their anatomy in this pose, as if the skin were semi-transparent and the working muscle beneath glows through. Exercise: " + (o.exerciseName || 'the exercise shown') + '. Camera view: ' + (o.view || 'as photographed') + '.',
    '',
    'COLOUR CODE (use exactly these three colours, nothing else):',
    '- vivid RED striated muscle = PRIMARY movers: ' + list(o.muscles.primary) + '.',
    '- bright YELLOW / amber striated muscle = SECONDARY muscles: ' + list(o.muscles.secondary) + '.',
    '- GREEN striated muscle = STABILIZERS: ' + list(o.muscles.stabilizer) + '.',
    "Each muscle: true anatomical outline at its real position and size on THIS body (origin to insertion), fine fibre striations following the real fibre direction, subtle 3-D shading and a soft inner glow, crisp clean edges, about 75% opacity so the body shape stays readable. Paint only muscles that are actually visible from this camera angle; skip any listed muscle that is hidden. Leg muscles only where the leg skin is visible (never over pants or tights); glutes may be shown through shorts; torso muscles may be shown through a tight sleeveless top as a translucent tint. Everything that is not a listed muscle stays exactly as in the original photo.",
    '',
    "STRICT DON'TS: NO text, NO letters, NO numbers, NO labels, NO arrows, NO lines, NO boxes, NO logos, NO watermark, NO UI or HUD elements, NO borders or frames (the app adds every label separately). Do not change or cover the face. Do not add people or objects. No gore, blood, open wounds or skinned look: a clean, tasteful glowing anatomy overlay.",
  ].join('\n')
}

export const stripDataUrl = (b64: unknown) => String(b64 ?? '').replace(/^data:[^;]+;base64,/, '').replace(/\s/g, '')
export const approxBytes = (b64: string) => Math.floor((b64.length * 3) / 4)

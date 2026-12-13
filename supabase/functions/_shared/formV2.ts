/**
 * Visual Movement Analysis v2 — pure core shared by the Edge Functions (analyze-form, render-anatomy) and the app.
 * No Deno / npm / DOM imports, so the browser bundle and the Node tests can import it too (same pattern as pricing.json).
 * Nothing here quotes an accuracy percentage. Muscle "load" is an ESTIMATE of relative emphasis, never a measurement.
 */
import pricing from './pricing.json' with { type: 'json' }

export const VISION_MODEL_DEFAULT = 'gemini-3.5-flash-lite'
export const IMAGE_MODEL_DEFAULT = 'gemini-3.1-flash-lite-image'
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
  },
  required: ['person_visible', 'exercise', 'view', 'muscles', 'form', 'movement_path_cue', 'coaching_summary'],
}

export function buildAnalyzePrompt(o: { angles?: Record<string, number>; lang: string; exerciseHint?: string; view?: string }): string {
  const angles = o.angles ?? {}
  const angleLine = Object.keys(angles).length ? Object.entries(angles).map(([k, v]) => k + ' ' + Math.round(v) + '°').join('; ') : 'none reliably visible'
  return [
    'You are the D31 Movement Analyst for D31.UNIVERSE (built by Darshan Chavda). Analyse ONE photo of a person exercising. Direct, sharp, kind, professional biomechanics. No flattery, no medical diagnosis.',
    '',
    'GROUND RULES',
    '1. Use ONLY what is visible in the photo plus these 2-D joint angles measured in the browser: ' + angleLine + '. Never invent other numbers. A 2-D photo cannot show depth/rotation, so say so in visibility_note when it matters.',
    "2. If no person is clearly visible, set person_visible=false, exercise.confidence='low', and leave muscles and warnings empty.",
    '3. NEVER write an accuracy or confidence percentage anywhere. Confidence is only low / medium / high.',
    '4. muscles: pick ids ONLY from the allowed enum. primary = the main movers (red), secondary = assisting movers (yellow), stabilizer = muscles that hold position (green). Each muscle has load 0-100 = ESTIMATED relative emphasis for THIS rep/position (not a measurement). Typical sizes: primary 65-100, secondary 35-70, stabilizer 10-45. Max 6 primary, 6 secondary, 6 stabilizer. A muscle appears in one role only.',
    "5. form.status: 'good' = technique sound (give 2-4 specific appreciation points, no warnings); 'needs_fix' = small corrections (1-3 warnings, severity minor); 'warning' = a risky pattern is visible (at least one severity major with a precise fix). Every warning needs: what is wrong, where (body part + angle if measured), and ONE exact fix cue.",
    "6. Appreciation must be honest and specific (e.g. 'Neutral spine through the lift'), not generic praise.",
    "7. movement_path_cue = one short line describing the path of the bar/limb (e.g. 'bar stays over mid-foot, vertical path').",
    '8. coaching_summary = 2 short sentences: verdict + next step.',
    '9. Every L3 text object needs en, hi and gu. Hindi in Devanagari (gym terms may stay in English), Gujarati in Gujarati script. Short, plain sentences an everyday gym-goer understands. Keep each string under 160 characters.',
    o.exerciseHint ? '10. The user says the exercise is: ' + String(o.exerciseHint).slice(0, 80) + ' (verify against the photo; if it clearly differs, trust the photo).' : '',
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
  }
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
    'Edit this photo. Keep it the SAME photograph of the SAME real person: identical face, skin tone, hair, body shape, pose, camera angle, clothes, equipment and gym background. Do not move, resize, crop, mirror or re-pose anything. Keep the original framing and aspect ratio.',
    '',
    "TASK: make a premium biomechanics 'muscle activation' visual. Paint photorealistic, glowing anatomical muscle fibres directly onto the person's visible body, as if skin were semi-transparent, only on muscles that are actually visible from this camera view (" + (o.view || 'as photographed') + '). Exercise: ' + (o.exerciseName || 'the exercise shown') + '.',
    '',
    'COLOUR CODE (use exactly):',
    '- RED glowing striated fibres = PRIMARY movers: ' + list(o.muscles.primary) + '.',
    '- YELLOW glowing striated fibres = SECONDARY muscles: ' + list(o.muscles.secondary) + '.',
    '- GREEN glowing striated fibres = STABILIZERS: ' + list(o.muscles.stabilizer) + '.',
    "Fibres must follow each muscle's real anatomical direction and shape, with fine striations, soft inner glow and subtle depth. Higher emphasis = brighter and more saturated. Leave non-listed muscles as normal skin or clothing. If a listed muscle is hidden in this view, skip it. Never invent muscles on covered or invisible areas.",
    '',
    'STRICT DON\'TS: NO text, NO letters, NO numbers, NO labels, NO arrows, NO boxes, NO logos, NO watermark, NO UI or HUD elements, NO borders or frames (the app adds all text separately). Do not change the face. Do not add extra people or objects. No gore, no flayed or exposed-flesh look: it is a glowing illustrative overlay on a clothed or bare-skinned athlete, tasteful and sports-science styled.',
  ].join('\n')
}

export const stripDataUrl = (b64: unknown) => String(b64 ?? '').replace(/^data:[^;]+;base64,/, '').replace(/\s/g, '')
export const approxBytes = (b64: string) => Math.floor((b64.length * 3) / 4)

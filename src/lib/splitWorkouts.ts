/**
 * Split-day workout search (t309u): "push day" / "pull day" / "leg day" / chest / back / shoulders / arms / upper / full body /
 * core / mobility / calisthenics — EN / HI / GU / Hinglish (incl. voice-typing like "लेक दे", "पूछ दे") — answered with ONE
 * complete, level-matched workout (Beginner · Intermediate · Advanced · Ultra).
 * Pure (no store / DOM) so npm test runs it with plain Node. Every exId is an existing id in src/data/exercises.ts.
 * Every number is a SUGGESTION — the logger lets the user change sets, reps and load.
 */
import type { Lang, PlanItem } from '../types'

export type SplitLevel = 'beginner' | 'intermediate' | 'advanced' | 'ultra'
export const SPLIT_LEVELS: SplitLevel[] = ['beginner', 'intermediate', 'advanced', 'ultra']
export type SplitId = 'push' | 'pull' | 'legs' | 'chest' | 'back' | 'shoulders' | 'arms' | 'upper' | 'full' | 'core' | 'mobility' | 'skills'
  | 'chestTri' | 'backBi' | 'shoulderLegs' | 'chestBack' | 'shoulderArms' | 'lower' | 'vtaper' | 'home' | 'fatloss'
  | 'anterior' | 'posterior' | 'bicepTricep'
export type ProgramId = 'ppl' | 'twoPart' | 'bro' | 'upperLower' | 'arnold' | 'hybrid' | 'anteriorPosterior' | 'pushPull'
type L10n = Record<Lang, string>

/** One prescription line: exId, sets, reps (number) or hold ('30s'), rest seconds, RPE, tempo (ecc-pause-con). */
export type SplitRx = { exId: string; sets: number; reps?: number; secs?: number; rest: number; rpe: number; tempo: string; perSide?: boolean }
type Row = [exId: string, sets: number, dose: number | string, rest: number, rpe?: number, tempo?: string]

const LV_DEFAULT: Record<SplitLevel, { rpe: number; tempo: string }> = {
  beginner: { rpe: 6, tempo: '3-1-1' },
  intermediate: { rpe: 7, tempo: '3-0-1' },
  advanced: { rpe: 8, tempo: '2-0-1' },
  ultra: { rpe: 9, tempo: '2-0-X' },
}
const PER_SIDE = new Set(['forward-lunge', 'bulgarian-split-squat', 'single-leg-rdl', 'b-stance-rdl', 'single-leg-rdl-loaded', 'pistol-squat', 'dumbbell-row', 'side-plank', 'worlds-greatest-stretch', 'couch-stretch', 'hip-90-90', 'open-book', 'front-split', 'ankle-rocker', 'archer-pull-up'])
const rx = (lv: SplitLevel, rows: Row[]): SplitRx[] => rows.map(([exId, sets, dose, rest, rpe, tempo]) => ({
  exId, sets, rest,
  ...(typeof dose === 'number' ? { reps: dose } : { secs: parseInt(dose, 10) }),
  rpe: rpe ?? LV_DEFAULT[lv].rpe, tempo: tempo ?? (typeof dose === 'string' ? 'hold' : LV_DEFAULT[lv].tempo),
  ...(PER_SIDE.has(exId) ? { perSide: true } : {}),
}))

export type SplitDef = { id: SplitId; name: L10n; focus: L10n; accent: string; levels: Record<SplitLevel, SplitRx[]> }
const def = (id: SplitId, name: L10n, focus: L10n, accent: string, b: Row[], i: Row[], a: Row[], u: Row[]): SplitDef =>
  ({ id, name, focus, accent, levels: { beginner: rx('beginner', b), intermediate: rx('intermediate', i), advanced: rx('advanced', a), ultra: rx('ultra', u) } })

export const SPLITS: SplitDef[] = [
  def('push', { en: 'Push Day', hi: 'पुश डे', gu: 'પુશ ડે' }, { en: 'Chest · Shoulders · Triceps', hi: 'छाती · कंधे · ट्राइसेप्स', gu: 'છાતી · ખભા · ટ્રાઇસેપ્સ' }, '#22d3ee',
    [['push-up', 3, 8, 75], ['dumbbell-bench-press', 3, 10, 90], ['pec-deck', 3, 12, 60], ['lateral-raise', 3, 12, 60], ['triceps-pushdown', 2, 12, 60]],
    [['bench-press', 4, 8, 120], ['overhead-press', 3, 8, 120], ['dumbbell-bench-press', 3, 10, 90], ['dips', 3, 8, 90], ['lateral-raise', 3, 15, 60], ['triceps-pushdown', 3, 12, 60]],
    [['bench-press', 5, 5, 180], ['overhead-press', 4, 6, 150], ['dips', 4, 10, 90], ['pike-push-up', 3, 10, 90], ['lateral-raise', 4, 15, 45], ['skull-crusher', 3, 10, 75]],
    [['bench-press', 6, 3, 210, 9, '2-1-X'], ['handstand-push-up', 4, 6, 150], ['overhead-press', 4, 5, 150], ['explosive-push-up', 4, 6, 90, 8, 'X'], ['dips', 4, 12, 90], ['lateral-raise', 4, 20, 30, 10, '1-0-1'], ['skull-crusher', 4, 10, 75]]),
  def('pull', { en: 'Pull Day', hi: 'पुल डे', gu: 'પુલ ડે' }, { en: 'Back · Rear delts · Biceps', hi: 'पीठ · रियर डेल्ट · बाइसेप्स', gu: 'પીઠ · રિયર ડેલ્ટ · બાઇસેપ્સ' }, '#a78bfa',
    [['lat-pulldown', 3, 10, 90], ['seated-cable-row', 3, 10, 90], ['negative-pull-up', 3, 3, 90, 6, '5-0-0'], ['face-pull', 3, 15, 60], ['hammer-curl', 2, 12, 60], ['dead-hang', 2, '20s', 60]],
    [['pull-up', 4, 6, 120], ['barbell-row', 4, 8, 120], ['lat-pulldown', 3, 10, 90], ['face-pull', 3, 15, 60], ['barbell-curl', 3, 10, 60], ['hammer-curl', 2, 12, 60]],
    [['weighted-pull-up', 5, 5, 180], ['barbell-row', 4, 6, 150], ['chin-up', 3, 8, 90], ['seated-cable-row', 3, 10, 90], ['face-pull', 3, 15, 60], ['preacher-curl', 3, 10, 75]],
    [['muscle-up', 5, 3, 150, 8, 'X'], ['weighted-pull-up', 5, 3, 210], ['archer-pull-up', 4, 5, 150], ['front-lever-raise', 4, 5, 120], ['barbell-row', 4, 6, 120], ['face-pull', 3, 20, 45], ['preacher-curl', 3, 10, 60]]),
  def('legs', { en: 'Leg Day', hi: 'लेग डे', gu: 'લેગ ડે' }, { en: 'Quads · Glutes · Hamstrings · Calves', hi: 'क्वाड्स · ग्लूट्स · हैमस्ट्रिंग · काफ़', gu: 'ક્વૉડ્સ · ગ્લૂટ્સ · હૅમસ્ટ્રિંગ · કાફ' }, '#f7c548',
    [['goblet-squat', 3, 10, 90], ['hip-thrust', 3, 12, 90], ['forward-lunge', 3, 8, 75], ['b-stance-rdl', 3, 10, 75], ['calf-raise', 3, 15, 60], ['plank', 2, '30s', 60]],
    [['back-squat', 4, 8, 150], ['romanian-deadlift', 4, 8, 120], ['bulgarian-split-squat', 3, 10, 90], ['hip-thrust', 3, 10, 90], ['nordic-negative', 3, 4, 90, 7, '5-0-0'], ['calf-raise', 4, 12, 60]],
    [['back-squat', 5, 5, 180], ['deadlift', 3, 5, 210], ['front-squat', 3, 6, 150], ['bulgarian-split-squat', 3, 8, 90], ['nordic-negative', 3, 5, 90, 8, '5-0-0'], ['calf-raise', 4, 15, 60, 8, '2-2-1']],
    [['back-squat', 6, 3, 240, 9, '2-1-X'], ['jump-squat', 4, 5, 90, 8, 'X'], ['front-squat', 4, 5, 180], ['romanian-deadlift', 3, 6, 150], ['pistol-squat', 4, 5, 90], ['nordic-curl', 4, 4, 120], ['calf-raise', 4, 20, 45, 10, '2-2-1']]),
  def('chest', { en: 'Chest Day', hi: 'चेस्ट डे', gu: 'ચેસ્ટ ડે' }, { en: 'Chest · Front delts · Triceps', hi: 'छाती · फ्रंट डेल्ट · ट्राइसेप्स', gu: 'છાતી · ફ્રન્ટ ડેલ્ટ · ટ્રાઇસેપ્સ' }, '#22d3ee',
    [['push-up', 3, 8, 75], ['dumbbell-bench-press', 3, 10, 90], ['pec-deck', 3, 12, 60], ['triceps-pushdown', 2, 12, 60]],
    [['bench-press', 4, 8, 120], ['dumbbell-bench-press', 3, 10, 90], ['dips', 3, 8, 90], ['pec-deck', 3, 12, 60], ['push-up', 2, 15, 60]],
    [['bench-press', 5, 5, 180], ['dumbbell-bench-press', 4, 8, 120], ['dips', 4, 10, 90], ['explosive-push-up', 3, 6, 90, 8, 'X'], ['pec-deck', 3, 15, 45]],
    [['bench-press', 6, 3, 210, 9, '2-1-X'], ['explosive-push-up', 4, 6, 90, 8, 'X'], ['dumbbell-bench-press', 4, 8, 120], ['dips', 4, 12, 90], ['pec-deck', 3, 20, 30, 10, '2-1-1'], ['push-up', 2, 25, 60, 10, '1-0-1']]),
  def('back', { en: 'Back Day', hi: 'बैक डे', gu: 'બૅક ડે' }, { en: 'Lats · Upper back · Lower back', hi: 'लैट्स · ऊपरी पीठ · निचली पीठ', gu: 'લૅટ્સ · ઉપલી પીઠ · નીચલી પીઠ' }, '#a78bfa',
    [['lat-pulldown', 3, 10, 90], ['seated-cable-row', 3, 10, 90], ['dumbbell-row', 3, 10, 75], ['face-pull', 3, 15, 60], ['dead-hang', 2, '20s', 60]],
    [['pull-up', 4, 6, 120], ['barbell-row', 4, 8, 120], ['dumbbell-row', 3, 10, 90], ['lat-pulldown', 3, 12, 75], ['face-pull', 3, 15, 60]],
    [['deadlift', 4, 4, 210], ['weighted-pull-up', 4, 6, 180], ['barbell-row', 4, 8, 120], ['seated-cable-row', 3, 10, 90], ['face-pull', 3, 15, 60]],
    [['deadlift', 5, 3, 240, 9, '2-1-X'], ['weighted-pull-up', 5, 3, 210], ['adv-tuck-front-lever', 5, '10s', 120], ['archer-pull-up', 3, 5, 150], ['barbell-row', 4, 6, 120], ['face-pull', 3, 20, 45]]),
  def('shoulders', { en: 'Shoulder Day', hi: 'शोल्डर डे', gu: 'શોલ્ડર ડે' }, { en: 'Front · Side · Rear delts', hi: 'फ्रंट · साइड · रियर डेल्ट', gu: 'ફ્રન્ટ · સાઇડ · રિયર ડેલ્ટ' }, '#f472d0',
    [['overhead-press', 3, 10, 90], ['lateral-raise', 3, 12, 60], ['face-pull', 3, 15, 60], ['y-raise', 2, 12, 60], ['band-pass-through', 2, 12, 45]],
    [['overhead-press', 4, 8, 120], ['pike-push-up', 3, 8, 90], ['lateral-raise', 4, 15, 60], ['face-pull', 3, 15, 60], ['y-raise', 3, 12, 60]],
    [['overhead-press', 5, 5, 180], ['chest-to-wall-handstand', 4, '30s', 90], ['pike-push-up', 3, 12, 90], ['lateral-raise', 4, 15, 45], ['face-pull', 3, 20, 45]],
    [['handstand-push-up', 5, 5, 180], ['overhead-press', 5, 3, 210, 9, '2-1-X'], ['freestanding-handstand', 6, '20s', 90], ['lateral-raise', 5, 20, 30, 10, '1-0-1'], ['face-pull', 3, 20, 45]]),
  def('arms', { en: 'Arm Day', hi: 'आर्म डे', gu: 'આર્મ ડે' }, { en: 'Biceps · Triceps · Forearms', hi: 'बाइसेप्स · ट्राइसेप्स · फोरआर्म', gu: 'બાઇસેપ્સ · ટ્રાઇસેપ્સ · ફોરઆર્મ' }, '#f472d0',
    [['barbell-curl', 3, 10, 75], ['triceps-pushdown', 3, 12, 60], ['hammer-curl', 2, 12, 60], ['push-up', 2, 10, 60]],
    [['chin-up', 3, 8, 90], ['barbell-curl', 3, 10, 75], ['skull-crusher', 3, 10, 75], ['hammer-curl', 3, 12, 60], ['triceps-pushdown', 3, 12, 60]],
    [['chin-up', 4, 8, 90], ['dips', 4, 10, 90], ['barbell-curl', 4, 8, 75], ['skull-crusher', 4, 8, 75], ['preacher-curl', 3, 12, 60], ['triceps-pushdown', 3, 15, 45]],
    [['chin-up', 5, 6, 120, 9, '3-1-X'], ['dips', 5, 10, 90], ['preacher-curl', 4, 10, 60], ['skull-crusher', 4, 10, 60], ['hammer-curl', 3, 15, 45, 10, '2-0-1'], ['triceps-pushdown', 3, 20, 30, 10, '1-0-1']]),
  def('upper', { en: 'Upper Body Day', hi: 'अपर बॉडी डे', gu: 'અપર બોડી ડે' }, { en: 'Push + pull, whole upper body', hi: 'पुश + पुल, पूरा ऊपरी शरीर', gu: 'પુશ + પુલ, આખું ઉપલું શરીર' }, '#22d3ee',
    [['push-up', 3, 8, 75], ['lat-pulldown', 3, 10, 90], ['dumbbell-bench-press', 3, 10, 90], ['seated-cable-row', 3, 10, 90], ['lateral-raise', 2, 12, 60], ['barbell-curl', 2, 12, 60]],
    [['bench-press', 4, 8, 120], ['pull-up', 4, 6, 120], ['overhead-press', 3, 8, 120], ['barbell-row', 3, 8, 120], ['lateral-raise', 3, 15, 60], ['triceps-pushdown', 2, 12, 60]],
    [['bench-press', 5, 5, 180], ['weighted-pull-up', 4, 6, 180], ['overhead-press', 4, 6, 150], ['barbell-row', 4, 8, 120], ['dips', 3, 10, 90], ['face-pull', 3, 15, 60]],
    [['bench-press', 5, 3, 210, 9, '2-1-X'], ['weighted-pull-up', 5, 3, 210], ['handstand-push-up', 4, 5, 150], ['muscle-up', 4, 3, 150, 8, 'X'], ['barbell-row', 4, 6, 120], ['dips', 3, 12, 90]]),
  def('full', { en: 'Full Body Day', hi: 'फुल बॉडी डे', gu: 'ફુલ બોડી ડે' }, { en: 'Squat · Hinge · Push · Pull · Core', hi: 'स्क्वाट · हिंज · पुश · पुल · कोर', gu: 'સ્ક્વોટ · હિન્જ · પુશ · પુલ · કોર' }, '#a3e635',
    [['goblet-squat', 3, 10, 90], ['push-up', 3, 8, 75], ['inverted-row', 3, 8, 75], ['hip-thrust', 3, 12, 75], ['plank', 3, '30s', 60]],
    [['back-squat', 4, 6, 150], ['bench-press', 3, 8, 120], ['pull-up', 3, 6, 120], ['romanian-deadlift', 3, 8, 120], ['kettlebell-swing', 3, 12, 75], ['hanging-knee-raise', 3, 10, 60]],
    [['deadlift', 4, 4, 210], ['front-squat', 3, 6, 150], ['overhead-press', 3, 6, 150], ['weighted-pull-up', 3, 5, 150], ['dips', 3, 10, 90], ['toes-to-bar', 3, 8, 75]],
    [['deadlift', 5, 3, 240, 9, '2-1-X'], ['back-squat', 4, 4, 210], ['muscle-up', 4, 3, 150, 8, 'X'], ['handstand-push-up', 4, 5, 150], ['burpee', 3, 15, 60, 9, 'X'], ['dragon-flag', 3, 5, 90, 9, '4-0-1']]),
  def('core', { en: 'Core & Abs Day', hi: 'कोर और एब्स डे', gu: 'કોર અને એબ્સ ડે' }, { en: 'Abs · Obliques · Bracing', hi: 'एब्स · ऑब्लिक्स · ब्रेसिंग', gu: 'એબ્સ · ઓબ્લિક્સ · બ્રેસિંગ' }, '#a3e635',
    [['plank', 3, '30s', 60], ['side-plank', 2, '20s', 45], ['hanging-knee-raise', 3, 8, 60], ['box-breath-reset', 1, '60s', 30]],
    [['hollow-hold', 3, '20s', 60], ['hanging-leg-raise', 3, 8, 75], ['v-up', 3, 12, 60], ['side-plank', 3, '30s', 45], ['tuck-dragon-flag', 3, 5, 75]],
    [['hollow-hold', 4, '30s', 60], ['toes-to-bar', 4, 8, 75], ['l-sit', 4, '15s', 75], ['dragon-flag-negative', 3, 4, 90, 8, '5-0-0'], ['side-plank', 3, '45s', 45]],
    [['dragon-flag', 4, 5, 120, 9, '4-0-1'], ['l-sit', 5, '20s', 75], ['toes-to-bar', 4, 12, 75], ['vertical-flag', 4, '10s', 90], ['hollow-hold', 3, '45s', 60]]),
  def('mobility', { en: 'Mobility & Recovery Day', hi: 'मोबिलिटी और रिकवरी डे', gu: 'મોબિલિટી અને રિકવરી ડે' }, { en: 'Hips · Spine · Shoulders · Ankles', hi: 'हिप्स · रीढ़ · कंधे · टखने', gu: 'હિપ્સ · કરોડ · ખભા · ઘૂંટી' }, '#a3e635',
    [['cat-cow', 2, 8, 30, 4, 'slow'], ['worlds-greatest-stretch', 2, 5, 30, 4, 'slow'], ['deep-squat-hold', 3, '30s', 30, 4], ['couch-stretch', 2, '30s', 30, 4], ['ankle-rocker', 2, 10, 30, 4, 'slow'], ['box-breath-reset', 1, '60s', 0, 3]],
    [['open-book', 2, 8, 30, 5, 'slow'], ['hip-90-90', 3, 8, 30, 5, 'slow'], ['deep-squat-hold', 3, '45s', 30, 5], ['couch-stretch', 3, '45s', 30, 5], ['band-pass-through', 3, 10, 30, 5, 'slow'], ['jefferson-curl', 2, 8, 60, 5, '4-0-4']],
    [['jefferson-curl', 3, 8, 60, 6, '4-0-4'], ['front-split', 3, '45s', 45, 6], ['middle-split', 3, '45s', 45, 6], ['hip-90-90', 3, 10, 30, 6, 'slow'], ['band-pass-through', 3, 12, 30, 6, 'slow'], ['deep-squat-hold', 2, '60s', 30, 6]],
    [['front-split', 4, '60s', 45, 7], ['middle-split', 4, '60s', 45, 7], ['jefferson-curl', 4, 8, 60, 7, '4-0-4'], ['deep-squat-hold', 3, '90s', 30, 7], ['open-book', 3, 10, 30, 6, 'slow'], ['band-pass-through', 3, 15, 30, 6, 'slow']]),
  def('skills', { en: 'Calisthenics Skill Day', hi: 'कैलिस्थेनिक्स स्किल डे', gu: 'કેલિસ્થેનિક્સ સ્કિલ ડે' }, { en: 'Bar · Handstand · Lever · Core', hi: 'बार · हैंडस्टैंड · लीवर · कोर', gu: 'બાર · હૅન્ડસ્ટૅન્ડ · લિવર · કોર' }, '#f7c548',
    [['dead-hang', 3, '20s', 60], ['scap-pull-up', 3, 8, 60], ['inverted-row', 3, 8, 75], ['push-up', 3, 10, 75], ['negative-pull-up', 3, 3, 90, 6, '5-0-0'], ['plank', 3, '30s', 60]],
    [['pull-up', 4, 6, 120], ['dips', 4, 8, 90], ['wall-handstand', 4, '30s', 90], ['tuck-front-lever', 4, '8s', 90], ['l-sit', 4, '10s', 75], ['hollow-hold', 3, '20s', 60]],
    [['chest-to-wall-handstand', 5, '30s', 90], ['archer-pull-up', 4, 5, 150], ['adv-tuck-front-lever', 5, '10s', 120], ['handstand-push-up', 4, 5, 150], ['human-flag-progression', 4, '8s', 120], ['l-sit', 4, '20s', 75]],
    [['freestanding-handstand', 6, '20s', 90], ['muscle-up', 5, 3, 150, 8, 'X'], ['straddle-front-lever', 5, '8s', 150], ['straddle-human-flag', 4, '8s', 150], ['handstand-push-up', 4, 6, 150], ['dragon-flag', 3, 5, 120, 9, '4-0-1']]),
  // t311u: 2-part combos + trending single days (also used as the days of the multi-day programs below)
  def('chestTri', { en: 'Chest + Triceps Day', hi: 'चेस्ट + ट्राइसेप्स डे', gu: 'ચેસ્ટ + ટ્રાઇસેપ્સ ડે' }, { en: 'Chest · Triceps', hi: 'छाती · ट्राइसेप्स', gu: 'છાતી · ટ્રાઇસેપ્સ' }, '#22d3ee',
    [['push-up', 3, 8, 75], ['dumbbell-bench-press', 3, 10, 90], ['pec-deck', 3, 12, 60], ['triceps-pushdown', 3, 12, 60]],
    [['bench-press', 4, 8, 120], ['dumbbell-bench-press', 3, 10, 90], ['dips', 3, 8, 90], ['pec-deck', 3, 12, 60], ['skull-crusher', 3, 10, 75], ['triceps-pushdown', 3, 12, 60]],
    [['bench-press', 5, 5, 180], ['dumbbell-bench-press', 4, 8, 120], ['dips', 4, 10, 90], ['skull-crusher', 4, 8, 75], ['pec-deck', 3, 15, 45], ['triceps-pushdown', 3, 15, 45]],
    [['bench-press', 6, 3, 210, 9, '2-1-X'], ['explosive-push-up', 4, 6, 90, 8, 'X'], ['dips', 5, 10, 90], ['dumbbell-bench-press', 4, 8, 120], ['skull-crusher', 4, 10, 60], ['pec-deck', 3, 20, 30, 10, '2-1-1'], ['triceps-pushdown', 3, 20, 30, 10, '1-0-1']]),
  def('backBi', { en: 'Back + Biceps Day', hi: 'बैक + बाइसेप्स डे', gu: 'બૅક + બાઇસેપ્સ ડે' }, { en: 'Lats · Upper back · Biceps', hi: 'लैट्स · ऊपरी पीठ · बाइसेप्स', gu: 'લૅટ્સ · ઉપલી પીઠ · બાઇસેપ્સ' }, '#a78bfa',
    [['lat-pulldown', 3, 10, 90], ['seated-cable-row', 3, 10, 90], ['dumbbell-row', 3, 10, 75], ['barbell-curl', 3, 10, 60], ['hammer-curl', 2, 12, 60]],
    [['pull-up', 4, 6, 120], ['barbell-row', 4, 8, 120], ['lat-pulldown', 3, 10, 90], ['barbell-curl', 3, 10, 75], ['hammer-curl', 3, 12, 60], ['face-pull', 3, 15, 60]],
    [['weighted-pull-up', 5, 5, 180], ['barbell-row', 4, 6, 150], ['chin-up', 3, 8, 90], ['seated-cable-row', 3, 10, 90], ['barbell-curl', 4, 8, 75], ['preacher-curl', 3, 12, 60]],
    [['weighted-pull-up', 6, 3, 210, 9, '2-1-X'], ['archer-pull-up', 4, 5, 150], ['barbell-row', 4, 6, 120], ['chin-up', 4, 8, 90, 9, '3-1-X'], ['preacher-curl', 4, 10, 60], ['hammer-curl', 3, 15, 45, 10, '2-0-1']]),
  def('shoulderLegs', { en: 'Shoulders + Legs Day', hi: 'शोल्डर + लेग्स डे', gu: 'શોલ્ડર + લેગ્સ ડે' }, { en: 'Delts · Quads · Hamstrings · Calves', hi: 'डेल्ट · क्वाड्स · हैमस्ट्रिंग · काफ़', gu: 'ડેલ્ટ · ક્વૉડ્સ · હૅમસ્ટ્રિંગ · કાફ' }, '#f7c548',
    [['goblet-squat', 3, 10, 90], ['overhead-press', 3, 10, 90], ['forward-lunge', 3, 8, 75], ['lateral-raise', 3, 12, 60], ['calf-raise', 3, 15, 60], ['face-pull', 2, 15, 60]],
    [['back-squat', 4, 8, 150], ['overhead-press', 4, 8, 120], ['romanian-deadlift', 3, 8, 120], ['lateral-raise', 4, 15, 60], ['bulgarian-split-squat', 3, 10, 90], ['calf-raise', 3, 12, 60]],
    [['back-squat', 5, 5, 180], ['overhead-press', 5, 5, 180], ['romanian-deadlift', 4, 6, 150], ['pike-push-up', 3, 10, 90], ['lateral-raise', 4, 15, 45], ['bulgarian-split-squat', 3, 8, 90]],
    [['back-squat', 6, 3, 240, 9, '2-1-X'], ['handstand-push-up', 5, 5, 150], ['front-squat', 4, 5, 180], ['overhead-press', 4, 5, 150], ['pistol-squat', 4, 5, 90], ['lateral-raise', 4, 20, 30, 10, '1-0-1'], ['nordic-curl', 3, 4, 120]]),
  def('chestBack', { en: 'Chest + Back Day', hi: 'चेस्ट + बैक डे', gu: 'ચેસ્ટ + બૅક ડે' }, { en: 'Chest · Lats · Upper back (supersets)', hi: 'छाती · लैट्स · ऊपरी पीठ (सुपरसेट)', gu: 'છાતી · લૅટ્સ · ઉપલી પીઠ (સુપરસેટ)' }, '#22d3ee',
    [['push-up', 3, 8, 75], ['lat-pulldown', 3, 10, 90], ['dumbbell-bench-press', 3, 10, 90], ['seated-cable-row', 3, 10, 90], ['pec-deck', 2, 12, 60]],
    [['bench-press', 4, 8, 120], ['pull-up', 4, 6, 120], ['dumbbell-bench-press', 3, 10, 90], ['barbell-row', 3, 8, 120], ['pec-deck', 3, 12, 60], ['lat-pulldown', 3, 12, 75]],
    [['bench-press', 5, 5, 180], ['weighted-pull-up', 5, 5, 180], ['dumbbell-bench-press', 4, 8, 120], ['barbell-row', 4, 6, 150], ['dips', 3, 10, 90], ['seated-cable-row', 3, 10, 90]],
    [['bench-press', 6, 3, 210, 9, '2-1-X'], ['weighted-pull-up', 6, 3, 210, 9, '2-1-X'], ['dips', 4, 12, 90], ['barbell-row', 4, 6, 120], ['explosive-push-up', 4, 6, 90, 8, 'X'], ['front-lever-raise', 4, 5, 120], ['pec-deck', 3, 20, 30, 10, '2-1-1']]),
  def('shoulderArms', { en: 'Shoulders + Arms Day', hi: 'शोल्डर + आर्म्स डे', gu: 'શોલ્ડર + આર્મ્સ ડે' }, { en: 'Delts · Biceps · Triceps', hi: 'डेल्ट · बाइसेप्स · ट्राइसेप्स', gu: 'ડેલ્ટ · બાઇસેપ્સ · ટ્રાઇસેપ્સ' }, '#f472d0',
    [['overhead-press', 3, 10, 90], ['lateral-raise', 3, 12, 60], ['barbell-curl', 3, 10, 60], ['triceps-pushdown', 3, 12, 60], ['hammer-curl', 2, 12, 60]],
    [['overhead-press', 4, 8, 120], ['lateral-raise', 4, 15, 60], ['face-pull', 3, 15, 60], ['barbell-curl', 3, 10, 75], ['skull-crusher', 3, 10, 75], ['hammer-curl', 3, 12, 60]],
    [['overhead-press', 5, 5, 180], ['pike-push-up', 3, 10, 90], ['lateral-raise', 4, 15, 45], ['chin-up', 4, 8, 90], ['dips', 4, 10, 90], ['preacher-curl', 3, 12, 60]],
    [['handstand-push-up', 5, 5, 150], ['overhead-press', 4, 5, 150], ['lateral-raise', 5, 20, 30, 10, '1-0-1'], ['chin-up', 5, 6, 120, 9, '3-1-X'], ['dips', 5, 10, 90], ['preacher-curl', 4, 10, 60], ['skull-crusher', 4, 10, 60]]),
  def('lower', { en: 'Lower Body · Glutes & Hamstrings', hi: 'लोअर बॉडी · ग्लूट्स और हैमस्ट्रिंग', gu: 'લોઅર બોડી · ગ્લૂટ્સ અને હૅમસ્ટ્રિંગ' }, { en: 'Glutes · Hamstrings · Quads · Calves', hi: 'ग्लूट्स · हैमस्ट्रिंग · क्वाड्स · काफ़', gu: 'ગ્લૂટ્સ · હૅમસ્ટ્રિંગ · ક્વૉડ્સ · કાફ' }, '#f7c548',
    [['hip-thrust', 3, 12, 90], ['b-stance-rdl', 3, 10, 75], ['goblet-squat', 3, 10, 90], ['forward-lunge', 2, 10, 75], ['calf-raise', 3, 15, 60]],
    [['romanian-deadlift', 4, 8, 120], ['hip-thrust', 4, 10, 90], ['bulgarian-split-squat', 3, 10, 90], ['band-nordic', 3, 5, 90], ['kettlebell-swing', 3, 12, 75], ['calf-raise', 3, 15, 60]],
    [['deadlift', 4, 4, 210], ['hip-thrust', 4, 8, 120], ['single-leg-rdl-loaded', 3, 8, 90], ['bulgarian-split-squat', 3, 8, 90], ['nordic-negative', 3, 5, 90, 8, '5-0-0'], ['kettlebell-swing', 3, 15, 75]],
    [['deadlift', 5, 3, 240, 9, '2-1-X'], ['hip-thrust', 5, 6, 150], ['broad-jump', 4, 4, 90, 8, 'X'], ['single-leg-rdl-loaded', 4, 6, 90], ['nordic-curl', 4, 4, 120], ['zercher-squat', 4, 5, 180], ['kettlebell-swing', 3, 20, 60, 9, 'X']]),
  def('vtaper', { en: 'V-Taper Aesthetics Day', hi: 'वी-टेपर एस्थेटिक्स डे', gu: 'વી-ટેપર એસ્થેટિક્સ ડે' }, { en: 'Wide lats · Side delts · Tight waist', hi: 'चौड़े लैट्स · साइड डेल्ट · पतली कमर', gu: 'પહોળા લૅટ્સ · સાઇડ ડેલ્ટ · પાતળી કમર' }, '#a78bfa',
    [['lat-pulldown', 3, 10, 90], ['lateral-raise', 3, 12, 60], ['seated-cable-row', 3, 10, 90], ['face-pull', 3, 15, 60], ['plank', 3, '30s', 60]],
    [['pull-up', 4, 6, 120], ['lateral-raise', 4, 15, 60], ['lat-pulldown', 3, 12, 75], ['overhead-press', 3, 8, 120], ['face-pull', 3, 15, 60], ['hanging-knee-raise', 3, 10, 60]],
    [['weighted-pull-up', 5, 5, 180], ['overhead-press', 4, 6, 150], ['lateral-raise', 5, 15, 45], ['seated-cable-row', 3, 10, 90], ['face-pull', 3, 20, 45], ['hanging-leg-raise', 3, 10, 75]],
    [['weighted-pull-up', 5, 3, 210, 9, '2-1-X'], ['archer-pull-up', 4, 5, 150], ['handstand-push-up', 4, 5, 150], ['lateral-raise', 5, 20, 30, 10, '1-0-1'], ['front-lever-raise', 4, 5, 120], ['toes-to-bar', 4, 12, 75], ['face-pull', 3, 20, 45]]),
  def('home', { en: 'Home Workout · No Equipment', hi: 'होम वर्कआउट · बिना इक्विपमेंट', gu: 'હોમ વર્કઆઉટ · સાધન વગર' }, { en: 'Bodyweight only · full body', hi: 'सिर्फ़ बॉडीवेट · फुल बॉडी', gu: 'ફક્ત બોડીવેટ · ફુલ બોડી' }, '#a3e635',
    [['bodyweight-squat', 3, 12, 60], ['push-up', 3, 8, 75], ['forward-lunge', 3, 8, 60], ['hip-thrust', 3, 12, 60], ['plank', 3, '30s', 60], ['jumping-jack', 3, 30, 45]],
    [['jump-squat', 4, 10, 75], ['push-up', 4, 15, 60], ['pike-push-up', 3, 8, 90], ['single-leg-rdl', 3, 10, 75], ['v-up', 3, 12, 60], ['burpee', 3, 10, 60]],
    [['pistol-squat', 4, 5, 90], ['explosive-push-up', 4, 8, 90, 8, 'X'], ['pike-push-up', 4, 10, 90], ['nordic-negative', 3, 5, 90, 8, '5-0-0'], ['hollow-hold', 4, '30s', 60], ['burpee', 3, 15, 60]],
    [['pistol-squat', 5, 6, 90], ['handstand-push-up', 4, 6, 150], ['explosive-push-up', 4, 10, 75, 8, 'X'], ['nordic-curl', 4, 4, 120], ['broad-jump', 4, 5, 90, 8, 'X'], ['l-sit', 4, '20s', 75], ['burpee', 4, 15, 45, 9, 'X']]),
  def('fatloss', { en: 'Fat Loss HIIT · Conditioning', hi: 'फैट लॉस HIIT · कंडीशनिंग', gu: 'ફૅટ લૉસ HIIT · કન્ડિશનિંગ' }, { en: 'Intervals · Heart rate up · Short rests', hi: 'इंटरवल · हार्ट रेट ऊपर · छोटा रेस्ट', gu: 'ઇન્ટરવલ · હાર્ટ રેટ ઉપર · ટૂંકો રેસ્ટ' }, '#f472d0',
    [['jumping-jack', 3, 30, 45], ['bodyweight-squat', 3, 15, 45], ['push-up', 3, 8, 45], ['jump-rope', 3, '45s', 45], ['plank', 3, '30s', 45]],
    [['burpee', 4, 10, 45], ['kettlebell-swing', 4, 15, 45], ['jump-rope', 4, '60s', 45], ['jump-squat', 3, 12, 45], ['battle-ropes', 4, '30s', 45], ['v-up', 3, 12, 45]],
    [['burpee', 5, 12, 40], ['kettlebell-swing', 5, 20, 40], ['battle-ropes', 5, '40s', 40], ['jump-squat', 4, 15, 40], ['jump-rope', 4, '90s', 30], ['toes-to-bar', 3, 10, 45]],
    [['burpee', 6, 15, 30, 9, 'X'], ['kettlebell-swing', 5, 25, 30, 9, 'X'], ['battle-ropes', 6, '45s', 30], ['broad-jump', 5, 5, 45, 8, 'X'], ['jump-rope', 5, '120s', 20], ['explosive-push-up', 4, 10, 45, 8, 'X']]),
  // t320u: anterior / posterior chain + a dedicated Biceps + Triceps day (equal biceps and triceps sets at every level)
  def('anterior', { en: 'Anterior Day', hi: 'एंटीरियर डे', gu: 'એન્ટીરિયર ડે' }, { en: 'Quads · Chest · Front delts · Core', hi: 'क्वाड्स · छाती · फ्रंट डेल्ट · कोर', gu: 'ક્વૉડ્સ · છાતી · ફ્રન્ટ ડેલ્ટ · કોર' }, '#22d3ee',
    [['goblet-squat', 3, 10, 90], ['push-up', 3, 8, 75], ['dumbbell-bench-press', 3, 10, 90], ['forward-lunge', 3, 8, 75], ['plank', 3, '30s', 60]],
    [['back-squat', 4, 8, 150], ['bench-press', 4, 8, 120], ['overhead-press', 3, 8, 120], ['bulgarian-split-squat', 3, 10, 90], ['hanging-knee-raise', 3, 10, 60]],
    [['front-squat', 4, 6, 150], ['bench-press', 5, 5, 180], ['overhead-press', 4, 6, 150], ['bulgarian-split-squat', 3, 8, 90], ['dips', 3, 10, 90], ['hanging-leg-raise', 3, 10, 75]],
    [['back-squat', 6, 3, 240, 9, '2-1-X'], ['bench-press', 5, 3, 210, 9, '2-1-X'], ['front-squat', 4, 5, 180], ['overhead-press', 4, 5, 150], ['pistol-squat', 4, 5, 90], ['pike-push-up', 3, 12, 90], ['dragon-flag', 3, 5, 120, 9, '4-0-1']]),
  def('posterior', { en: 'Posterior Day', hi: 'पोस्टीरियर डे', gu: 'પોસ્ટીરિયર ડે' }, { en: 'Hamstrings · Glutes · Back · Rear delts', hi: 'हैमस्ट्रिंग · ग्लूट्स · पीठ · रियर डेल्ट', gu: 'હૅમસ્ટ્રિંગ · ગ્લૂટ્સ · પીઠ · રિયર ડેલ્ટ' }, '#a78bfa',
    [['hip-thrust', 3, 12, 90], ['b-stance-rdl', 3, 10, 75], ['lat-pulldown', 3, 10, 90], ['seated-cable-row', 3, 10, 90], ['face-pull', 3, 15, 60]],
    [['romanian-deadlift', 4, 8, 120], ['pull-up', 4, 6, 120], ['hip-thrust', 3, 10, 90], ['barbell-row', 3, 8, 120], ['nordic-negative', 3, 4, 90, 7, '5-0-0'], ['face-pull', 3, 15, 60]],
    [['deadlift', 4, 4, 210], ['weighted-pull-up', 4, 6, 180], ['romanian-deadlift', 3, 8, 120], ['barbell-row', 4, 6, 150], ['nordic-negative', 3, 5, 90, 8, '5-0-0'], ['face-pull', 3, 20, 45]],
    [['deadlift', 5, 3, 240, 9, '2-1-X'], ['weighted-pull-up', 5, 3, 210, 9, '2-1-X'], ['romanian-deadlift', 4, 6, 150], ['barbell-row', 4, 6, 120], ['nordic-curl', 4, 4, 120], ['face-pull', 3, 20, 45]]),
  def('bicepTricep', { en: 'Biceps + Triceps Day', hi: 'बाइसेप्स + ट्राइसेप्स डे', gu: 'બાઇસેપ્સ + ટ્રાઇસેપ્સ ડે' }, { en: 'Biceps ⇄ Triceps supersets', hi: 'बाइसेप्स ⇄ ट्राइसेप्स सुपरसेट', gu: 'બાઇસેપ્સ ⇄ ટ્રાઇસેપ્સ સુપરસેટ' }, '#f472d0',
    [['barbell-curl', 3, 10, 75], ['triceps-pushdown', 3, 12, 60], ['preacher-curl', 2, 12, 60], ['push-up', 3, 8, 60], ['hammer-curl', 2, 12, 60]],
    [['barbell-curl', 4, 10, 75], ['skull-crusher', 4, 10, 75], ['hammer-curl', 3, 12, 60], ['triceps-pushdown', 3, 12, 60], ['preacher-curl', 3, 12, 60], ['dips', 3, 8, 90]],
    [['barbell-curl', 4, 8, 75], ['skull-crusher', 4, 8, 75], ['chin-up', 4, 6, 120, 8, '3-1-1'], ['dips', 4, 8, 120], ['preacher-curl', 3, 10, 60], ['triceps-pushdown', 3, 12, 60]],
    [['barbell-curl', 5, 8, 75, 9, '3-1-X'], ['skull-crusher', 5, 8, 75, 9, '3-1-X'], ['chin-up', 4, 8, 90], ['dips', 5, 12, 90], ['preacher-curl', 3, 12, 45, 10, '2-1-1'], ['triceps-pushdown', 3, 20, 30, 10, '1-0-1'], ['hammer-curl', 2, 15, 30, 10, '2-0-1']]),
]
export const SPLIT_BY_ID: Record<SplitId, SplitDef> = Object.fromEntries(SPLITS.map((s) => [s.id, s])) as Record<SplitId, SplitDef>

export const LEVEL_NAME: Record<SplitLevel, L10n> = {
  beginner: { en: 'Beginner', hi: 'बिगिनर', gu: 'બિગિનર' },
  intermediate: { en: 'Intermediate', hi: 'इंटरमीडिएट', gu: 'ઇન્ટરમીડિએટ' },
  advanced: { en: 'Advanced', hi: 'एडवांस', gu: 'એડવાન્સ' },
  ultra: { en: 'Ultra', hi: 'अल्ट्रा', gu: 'અલ્ટ્રા' },
}
/** Card copy, EN / HI / GU (kept here so the card never shows a raw i18n key). */
export const SPLIT_TXT = {
  tag: { en: 'Split workout', hi: 'स्प्लिट वर्कआउट', gu: 'સ્પ્લિટ વર્કઆઉટ' },
  fromQuery: { en: 'Level from your search: {lv}', hi: 'आपकी सर्च से लेवल: {lv}', gu: 'તમારી સર્ચ પરથી લેવલ: {lv}' },
  fromD31: { en: 'Matched to your D31 level L{n} → {lv}', hi: 'आपके D31 लेवल L{n} के हिसाब से → {lv}', gu: 'તમારા D31 લેવલ L{n} મુજબ → {lv}' },
  fromProfile: { en: 'Matched to your profile level → {lv}', hi: 'आपकी प्रोफ़ाइल लेवल के हिसाब से → {lv}', gu: 'તમારી પ્રોફાઇલ લેવલ મુજબ → {lv}' },
  fromDefault: { en: 'Starting at {lv} — take Find Your Level for an exact match', hi: '{lv} से शुरुआत — सही मैच के लिए Find Your Level करें', gu: '{lv} થી શરૂઆત — ચોક્કસ મૅચ માટે Find Your Level કરો' },
  day: { en: 'Day {n}', hi: 'दिन {n}', gu: 'દિવસ {n}' },
  program: { en: 'Split program', hi: 'स्प्लिट प्रोग्राम', gu: 'સ્પ્લિટ પ્રોગ્રામ' },
  picked: { en: 'You picked {lv}', hi: 'आपने चुना: {lv}', gu: 'તમે પસંદ કર્યું: {lv}' },
  start: { en: 'Start workout', hi: 'वर्कआउट शुरू करें', gu: 'વર્કઆઉટ શરૂ કરો' },
  resume: { en: 'Resume current workout', hi: 'चालू वर्कआउट जारी रखें', gu: 'ચાલુ વર્કઆઉટ ચાલુ રાખો' },
  moves: { en: '{n} exercises', hi: '{n} एक्सरसाइज़', gu: '{n} એક્સરસાઇઝ' },
  sets: { en: '{n} sets', hi: '{n} सेट', gu: '{n} સેટ' },
  min: { en: '~{n} min', hi: '~{n} मिनट', gu: '~{n} મિનિટ' },
  rest: { en: 'rest', hi: 'रेस्ट', gu: 'રેસ્ટ' },
  side: { en: '/side', hi: '/साइड', gu: '/બાજુ' },
  hold: { en: 'hold', hi: 'होल्ड', gu: 'હોલ્ડ' },
  slow: { en: 'slow', hi: 'धीमे', gu: 'ધીમે' },
  note: { en: 'Suggested numbers — pick a load you can lift with clean form at the RPE shown; change anything in the logger.', hi: 'सुझाए गए नंबर — उतना वज़न लें जो दिखाए RPE पर साफ़ फ़ॉर्म से उठे; लॉगर में सब बदल सकते हैं.', gu: 'સૂચવેલા નંબર — એટલું વજન લો જે બતાવેલા RPE પર સાફ ફોર્મથી ઊપડે; લૉગરમાં બધું બદલી શકો.' },
} satisfies Record<string, L10n>
export const tr = (v: L10n, lang: Lang, vars?: Record<string, string | number>) => {
  let s = v[lang] ?? v.en
  if (vars) for (const [k, x] of Object.entries(vars)) s = s.replaceAll('{' + k + '}', String(x))
  return s
}

/** Short day labels for the Day pills. */
export const SPLIT_SHORT: Record<SplitId, L10n> = {
  push: { en: 'Push', hi: 'पुश', gu: 'પુશ' }, pull: { en: 'Pull', hi: 'पुल', gu: 'પુલ' }, legs: { en: 'Legs', hi: 'लेग्स', gu: 'લેગ્સ' },
  chest: { en: 'Chest', hi: 'चेस्ट', gu: 'ચેસ્ટ' }, back: { en: 'Back', hi: 'बैक', gu: 'બૅક' }, shoulders: { en: 'Shoulders', hi: 'शोल्डर', gu: 'શોલ્ડર' }, arms: { en: 'Arms', hi: 'आर्म्स', gu: 'આર્મ્સ' },
  upper: { en: 'Upper Body', hi: 'अपर बॉडी', gu: 'અપર બોડી' }, full: { en: 'Full Body', hi: 'फुल बॉडी', gu: 'ફુલ બોડી' }, core: { en: 'Core', hi: 'कोर', gu: 'કોર' },
  mobility: { en: 'Mobility', hi: 'मोबिलिटी', gu: 'મોબિલિટી' }, skills: { en: 'Skills', hi: 'स्किल्स', gu: 'સ્કિલ્સ' },
  chestTri: { en: 'Chest + Triceps', hi: 'चेस्ट + ट्राइसेप्स', gu: 'ચેસ્ટ + ટ્રાઇસેપ્સ' }, backBi: { en: 'Back + Biceps', hi: 'बैक + बाइसेप्स', gu: 'બૅક + બાઇસેપ્સ' },
  shoulderLegs: { en: 'Shoulders + Legs', hi: 'शोल्डर + लेग्स', gu: 'શોલ્ડર + લેગ્સ' }, chestBack: { en: 'Chest + Back', hi: 'चेस्ट + बैक', gu: 'ચેસ્ટ + બૅક' },
  shoulderArms: { en: 'Shoulders + Arms', hi: 'शोल्डर + आर्म्स', gu: 'શોલ્ડર + આર્મ્સ' }, lower: { en: 'Lower Body', hi: 'लोअर बॉडी', gu: 'લોઅર બોડી' },
  vtaper: { en: 'V-Taper', hi: 'वी-टेपर', gu: 'વી-ટેપર' }, home: { en: 'Home', hi: 'होम', gu: 'હોમ' }, fatloss: { en: 'HIIT', hi: 'HIIT', gu: 'HIIT' },
  anterior: { en: 'Anterior', hi: 'एंटीरियर', gu: 'એન્ટીરિયર' }, posterior: { en: 'Posterior', hi: 'पोस्टीरियर', gu: 'પોસ્ટીરિયર' }, bicepTricep: { en: 'Biceps + Triceps', hi: 'बाइसेप्स + ट्राइसेप्स', gu: 'બાઇસેપ્સ + ટ્રાઇસેપ્સ' },
}

/** Multi-day programs (t311u). Every day IS one of the split workouts above — zero copied exercise lists. */
export type ProgramDef = { id: ProgramId; name: L10n; sub: L10n; days: SplitId[] }
export const PROGRAMS_SPLIT: ProgramDef[] = [
  { id: 'ppl', name: { en: 'Push Pull Legs (PPL)', hi: 'पुश पुल लेग्स (PPL)', gu: 'પુશ પુલ લેગ્સ (PPL)' }, sub: { en: '3 days — run it once (3/week) or twice (6/week)', hi: '3 दिन — हफ़्ते में 1 बार (3 दिन) या 2 बार (6 दिन)', gu: '3 દિવસ — અઠવાડિયે 1 વાર (3 દિવસ) કે 2 વાર (6 દિવસ)' }, days: ['push', 'pull', 'legs'] },
  { id: 'twoPart', name: { en: 'One Day Two Part Split', hi: 'एक दिन दो पार्ट स्प्लिट', gu: 'એક દિવસ બે પાર્ટ સ્પ્લિટ' }, sub: { en: '2 body parts a day · 3 days, repeat for 6/week', hi: 'रोज़ 2 बॉडी पार्ट · 3 दिन, 6 दिन के लिए दोहराएँ', gu: 'રોજ 2 બૉડી પાર્ટ · 3 દિવસ, 6 દિવસ માટે ફરી કરો' }, days: ['chestTri', 'backBi', 'shoulderLegs'] },
  { id: 'bro', name: { en: 'One Day One Part (Bro Split)', hi: 'एक दिन एक पार्ट (ब्रो स्प्लिट)', gu: 'એક દિવસ એક પાર્ટ (બ્રો સ્પ્લિટ)' }, sub: { en: '1 body part a day · 5 days a week', hi: 'रोज़ 1 बॉडी पार्ट · हफ़्ते में 5 दिन', gu: 'રોજ 1 બૉડી પાર્ટ · અઠવાડિયે 5 દિવસ' }, days: ['chest', 'back', 'shoulders', 'arms', 'legs'] },
  { id: 'upperLower', name: { en: 'Upper / Lower Split', hi: 'अपर / लोअर स्प्लिट', gu: 'અપર / લોઅર સ્પ્લિટ' }, sub: { en: '4 days — Upper, Lower, rest, Upper, Lower', hi: '4 दिन — अपर, लोअर, रेस्ट, अपर, लोअर', gu: '4 દિવસ — અપર, લોઅર, રેસ્ટ, અપર, લોઅર' }, days: ['upper', 'lower'] },
  { id: 'arnold', name: { en: 'Arnold Split', hi: 'अर्नोल्ड स्प्लिट', gu: 'આર્નોલ્ડ સ્પ્લિટ' }, sub: { en: 'Classic 3 days × 2 = 6/week', hi: 'क्लासिक 3 दिन × 2 = हफ़्ते में 6', gu: 'ક્લાસિક 3 દિવસ × 2 = અઠવાડિયે 6' }, days: ['chestBack', 'shoulderArms', 'legs'] },
  { id: 'hybrid', name: { en: 'PPL × Upper-Lower Hybrid', hi: 'PPL × अपर-लोअर हाइब्रिड', gu: 'PPL × અપર-લોઅર હાઇબ્રિડ' }, sub: { en: '5 days — strength + size (PHUL / powerbuilding style)', hi: '5 दिन — स्ट्रेंथ + साइज़ (PHUL / पावरबिल्डिंग)', gu: '5 દિવસ — સ્ટ્રેન્થ + સાઇઝ (PHUL / પાવરબિલ્ડિંગ)' }, days: ['push', 'pull', 'legs', 'upper', 'lower'] },
  { id: 'anteriorPosterior', name: { en: 'Anterior / Posterior Split', hi: 'एंटीरियर / पोस्टीरियर स्प्लिट', gu: 'એન્ટીરિયર / પોસ્ટીરિયર સ્પ્લિટ' }, sub: { en: 'Front chain / back chain — 4 days (A, P, rest, A, P)', hi: 'आगे की चेन / पीछे की चेन — 4 दिन (A, P, रेस्ट, A, P)', gu: 'આગળની ચેન / પાછળની ચેન — 4 દિવસ (A, P, રેસ્ટ, A, P)' }, days: ['anterior', 'posterior'] },
  { id: 'pushPull', name: { en: 'Push / Pull Split', hi: 'पुश / पुल स्प्लिट', gu: 'પુશ / પુલ સ્પ્લિટ' }, sub: { en: '2 days — alternate Push and Pull, 4/week', hi: '2 दिन — पुश और पुल बारी-बारी, हफ़्ते में 4', gu: '2 દિવસ — પુશ અને પુલ વારાફરતી, અઠવાડિયે 4' }, days: ['push', 'pull'] },
]
export const PROGRAM_BY_ID_SPLIT: Record<ProgramId, ProgramDef> = Object.fromEntries(PROGRAMS_SPLIT.map((p) => [p.id, p])) as Record<ProgramId, ProgramDef>
export const dayLabel = (n: number, id: SplitId, lang: Lang) => tr(SPLIT_TXT.day, lang, { n }) + ' · ' + tr(SPLIT_SHORT[id], lang)

// ---------- query understanding ----------
const LEVEL_WORDS: Record<SplitLevel, string[]> = {
  beginner: ['beginner', 'beginners', 'begginer', 'beginer', 'biginner', 'viginner', 'vigginer', 'newbie', 'novice', 'basic', 'easy', 'starter', 'l1', 'l2', 'बिगिनर', 'बिगनर', 'विगिनर', 'शुरुआती', 'नया', 'आसान', 'બિગિનર', 'શરૂઆત', 'શરૂઆતી', 'નવા', 'સરળ'],
  intermediate: ['intermediate', 'intermidiate', 'intermediat', 'inter', 'medium', 'mid', 'l3', 'इंटरमीडिएट', 'इंटरमिडिएट', 'मध्यम', 'ઇન્ટરમીડિએટ', 'મધ્યમ'],
  advanced: ['advanced', 'advance', 'advnced', 'adv', 'pro', 'hard', 'l4', 'l5', 'एडवांस', 'एडवांस्ड', 'एडवान्स', 'एडवांस्ड', 'એડવાન્સ', 'એડવાન્સ્ડ'],
  ultra: ['ultra', 'ultraa', 'elite', 'extreme', 'beast', 'hardcore', 'l6', 'अल्ट्रा', 'एलीट', 'અલ્ટ્રા', 'એલીટ'],
}
const FILLER = new Set(['day', 'days', 'dey', 'de', 'dy', 'workout', 'workouts', 'wrkout', 'routine', 'session', 'training', 'train', 'plan', 'split', 'program', 'level', 'for', 'my', 'me', 'the', 'a', 'ka', 'ki', 'ke', 'wala', 'vala', 'wali', 'vali', 'karo', 'do', 'sath', 'saath', 'sathe', 'with', 'plus', 'and', 'n', '&', '+', 'aur', 'ane', 'today', 'aaj',
  'दिन', 'डे', 'दे', 'वर्कआउट', 'का', 'की', 'के', 'वाला', 'वाली', 'और', 'आज', 'लेवल', 'साथ', 'सात', 'ડે', 'દિવસ', 'વર્કઆઉટ', 'નો', 'ની', 'નું', 'વાળો', 'વાળું', 'અને', 'આજે', 'લેવલ', 'સાથે'])
/** Voice-typed / transliterated full phrases that are only safe WITH the "day" word ("पूछ" alone means "ask"). */
const PHRASES: Record<string, SplitId> = {
  'पूछ दे': 'push', 'पूछ डे': 'push', 'पुश दे': 'push', 'पूश दे': 'push', 'पुल दे': 'pull', 'पूल दे': 'pull', 'पूल डे': 'pull',
  'लेक दे': 'legs', 'लेक डे': 'legs', 'लेग दे': 'legs', 'लैग डे': 'legs', 'leg de': 'legs', 'lek day': 'legs', 'lek de': 'legs', 'puch day': 'push', 'push de': 'push', 'pul day': 'pull', 'pull de': 'pull',
}
/** Keyword (after filler + level words are removed, spaces dropped) → split. Remainder must EQUAL a key, so "push up" never opens Push Day. */
const KEYS: Record<SplitId, string[]> = {
  push: ['push', 'pushday', 'puch', 'pussh', 'pash', 'chestshoulderstriceps', 'chestshouldertriceps', 'ppl push', 'पुश', 'पूश', 'પુશ'],
  pull: ['pull', 'pul', 'pulll', 'backrearbiceps', 'पुल', 'पूल', 'પુલ'],
  legs: ['leg', 'legs', 'lag', 'lags', 'leggs', 'quads', 'quadsglutes', 'legsglutes', 'pair', 'pairs', 'paer', 'tang', 'tange', 'taang', 'लेग', 'लेग्स', 'लेक', 'पैर', 'पैरों', 'टांग', 'टांगें', 'टाँग', 'टाँगें', 'लेगडे', 'લેગ', 'લેગ્સ', 'પગ'],
  chest: ['chest', 'chst', 'chesst', 'pec', 'pecs', 'chhati', 'chati', 'छाती', 'चेस्ट', 'છાતી', 'ચેસ્ટ'],
  back: ['back', 'bak', 'lats', 'backlats', 'pith', 'peeth', 'पीठ', 'बैक', 'પીઠ', 'બૅક', 'બેક'],
  shoulders: ['shoulder', 'shoulders', 'sholder', 'sholders', 'shoulde', 'delts', 'delt', 'kandhe', 'kandha', 'khabha', 'कंधे', 'कंधा', 'शोल्डर', 'શોલ્ડર', 'ખભા', 'ખભો'],
  arms: ['arm', 'arms', 'biceps', 'bicep', 'triceps', 'tricep', 'baju', 'baaju', 'haath', 'hath', 'आर्म', 'आर्म्स', 'बाजू', 'બાજુ', 'હાથ', 'આર્મ', 'આર્મ્સ'],
  upper: ['upper', 'upperbody', 'uper', 'uperbody', 'upar', 'अपर', 'अपरबॉडी', 'अपरबोडी', 'ऊपरीशरीर', 'અપર', 'અપરબોડી', 'અપરબૉડી'],
  full: ['fullbody', 'full', 'fulbody', 'wholebody', 'totalbody', 'purabody', 'poorabody', 'puribody', 'poori body', 'फुलबॉडी', 'फुलबोडी', 'फ़ुलबॉडी', 'पूराशरीर', 'पूरीबॉडी', 'ફુલબોડી', 'ફુલબૉડી', 'આખુંશરીર'],
  core: ['core', 'abs', 'ab', 'coreabs', 'absandcore', 'abscore', 'sixpack', 'six pack', 'pet', 'pait', 'कोर', 'एब्स', 'पेट', 'सिक्सपैक', 'કોર', 'એબ્સ', 'પેટ', 'સિક્સપૅક'],
  mobility: ['mobility', 'mobilty', 'mobiliti', 'recovery', 'stretch', 'stretching', 'flexibility', 'yoga', 'mobilityrecovery', 'मोबिलिटी', 'रिकवरी', 'स्ट्रेच', 'स्ट्रेचिंग', 'मोबिलिटीरिकवरी', 'મોબિલિટી', 'રિકવરી', 'સ્ટ્રેચ', 'સ્ટ્રેચિંગ'],
  chestTri: ['chesttriceps', 'chesttricep', 'chesttri', 'chesttris', 'chestandtricep', 'छातीट्राइसेप्स', 'चेस्टट्राइसेप्स', 'छातीऔरट्राइसेप्स', 'છાતીટ્રાઇસેપ્સ', 'ચેસ્ટટ્રાઇસેપ્સ'],
  backBi: ['backbiceps', 'backbicep', 'backbi', 'backbis', 'पीठबाइसेप्स', 'बैकबाइसेप्स', 'પીઠબાઇસેપ્સ', 'બૅકબાઇસેપ્સ', 'બેકબાઇસેપ્સ'],
  shoulderLegs: ['shoulderslegs', 'shoulderlegs', 'shoulderleg', 'shouldersleg', 'legsshoulders', 'legshoulders', 'legshoulder', 'legsshoulder', 'शोल्डरलेग्स', 'लेग्सशोल्डर', 'शोल्डरलेग', 'શોલ્ડરલેગ્સ', 'લેગ્સશોલ્ડર'],
  chestBack: ['chestback', 'backchest', 'चेस्टबैक', 'बैकचेस्ट', 'छातीपीठ', 'पीठछाती', 'બૅકચેસ્ટ', 'બેકચેસ્ટ', 'ચેસ્ટબૅક', 'ચેસ્ટબેક', 'છાતીપીઠ'],
  shoulderArms: ['shouldersarms', 'shoulderarms', 'shoulderarm', 'shouldersarm', 'armsshoulders', 'armshoulders', 'शोल्डरआर्म्स', 'શોલ્ડરઆર્મ્સ'],
  lower: ['lower', 'lowerbody', 'glute', 'glutes', 'glutesday', 'booty', 'butt', 'hamstring', 'hamstrings', 'gluteshamstrings', 'glutehamstring', 'gluteham', 'लोअर', 'लोअरबॉडी', 'ग्लूट्स', 'हैमस्ट्रिंग', 'ग्लूट्सहैमस्ट्रिंग', 'લોઅર', 'લોઅરબોડી', 'લોઅરબૉડી', 'ગ્લૂટ્સ', 'હૅમસ્ટ્રિંગ'],
  vtaper: ['vtaper', 'vshape', 'aesthetic', 'aesthetics', 'aesthetical', 'वीटेपर', 'वीशेप', 'एस्थेटिक', 'વીટેપર', 'એસ્થેટિક'],
  home: ['home', 'athome', 'noequipment', 'noequipments', 'withoutequipment', 'bodyweight', 'bodyweightonly', 'nogym', 'ghar', 'gharpe', 'gharpar', 'gharme', 'gharmein', 'घर', 'घरपर', 'घरपे', 'घरमें', 'होम', 'बिनाइक्विपमेंट', 'ઘર', 'ઘરે', 'ઘરમાં', 'હોમ'],
  fatloss: ['fatloss', 'weightloss', 'loseweight', 'losefat', 'fatburn', 'fatburning', 'hiit', 'conditioning', 'cardio', 'metcon', 'fatkam', 'vajankam', 'वजनकम', 'वज़नकम', 'फैटलॉस', 'वेटलॉस', 'फैटबर्न', 'कार्डियो', 'ચરબીઘટાડો', 'વજનઘટાડો', 'ફૅટલૉસ', 'વેટલૉસ', 'કાર્ડિયો'],
  anterior: ['anterior', 'anteriorchain', 'interior', 'interiorchain', 'antirior', 'anteriour', 'एंटीरियर', 'इंटीरियर', 'एंटिरियर', 'एन्टीरियर', 'एंटीरियरचेन', 'इंटीरियरचेन', 'એન્ટીરિયર', 'ઇન્ટીરિયર'],
  posterior: ['posterior', 'posteriorchain', 'postirior', 'posterier', 'पोस्टीरियर', 'पोस्टिरियर', 'पोस्टेरियर', 'पोस्टीरियरचेन', 'પોસ્ટીરિયર', 'પોસ્ટિરિયર'],
  bicepTricep: ['biceptricep', 'bicepstriceps', 'bicepstricep', 'biceptriceps', 'tricepbicep', 'tricepsbiceps', 'tricepbiceps', 'tricepsbicep', 'bitri', 'bicepandtricep', 'बाइसेपट्राइसेप', 'बाइसेप्सट्राइसेप्स', 'बाइसेप्सट्राइसेप', 'ट्राइसेपबाइसेप', 'ट्राइसेप्सबाइसेप्स', 'બાઇસેપ્સટ્રાઇસેપ્સ', 'બાઇસેપટ્રાઇસેપ', 'ટ્રાઇસેપ્સબાઇસેપ્સ'],
  skills: ['calisthenics', 'calisthenic', 'calistenics', 'calesthenics', 'skill', 'skills', 'calisthenicsskill', 'calisthenicsskills', 'streetworkout', 'कैलिस्थेनिक्स', 'केलिस्थेनिक्स', 'स्किल', 'स्किल्स', 'કેલિસ્થેનિક્સ', 'કૅલિસ્થેનિક્સ', 'સ્કિલ', 'સ્કિલ્સ'],
}
/** Multi-day programs, matched on the query with only soft filler removed (so "3 day split" keeps its numbers). */
const PROGRAM_KEYS: Record<ProgramId, string[]> = {
  ppl: ['pushpulllegs', 'pushpullleg', 'pushpulllegsplit', 'ppl', 'pplsplit', '3daysplit', 'threedaysplit', '6dayppl', 'sixdayppl', '6daysplit', 'pplx2', 'पुशपुललेग्स', 'पुशपुललेग', 'पूछपुललेग', 'पूछपुललेग्स', 'पुशपुललेक', 'પુશપુલલેગ્સ', 'પુશપુલલેગ'],
  twoPart: ['onedaytwopart', 'onedaytoopart', 'onedaytopart', 'onedaytwoparts', '1day2part', '1day2parts', 'onetwopart', 'twopart', 'twoparts', '2part', '2parts', '2bodypart', '2bodyparts', 'twobodypart', 'twobodyparts', 'doublebodypart', 'doublebodyparts', 'doublepart', 'doubleparts', 'ekdindopart', 'ekdindoparts', 'एकदिनदोपार्ट', 'एकदोपार्ट', 'दोपार्ट', 'એકદિવસબેપાર્ટ', 'એકબેપાર્ટ', 'બેપાર્ટ'],
  bro: ['onedayonepart', 'onedayoneparts', '1day1part', 'oneonepart', 'onepart', 'singlebodypart', 'singlepart', 'onebodypart', 'bro', 'brosplit', '5daysplit', 'fivedaysplit', 'ekdinekpart', 'एकदिनएकपार्ट', 'एकएकपार्ट', 'ब्रोस्प्लिट', 'એકદિવસએકપાર્ટ', 'એકએકપાર્ટ', 'બ્રોસ્પ્લિટ'],
  upperLower: ['upperlower', 'upperlowersplit', 'upperandlower', '4daysplit', 'fourdaysplit', 'uperlower', 'अपरलोअर', 'અપરલોઅર'],
  arnold: ['arnold', 'arnoldsplit', 'arnoldschwarzenegger', 'arnoldworkout', 'अर्नोल्ड', 'अर्नोल्डस्प्लिट', 'આર્નોલ્ડ', 'આર્નોલ્ડસ્પ્લિટ'],
  anteriorPosterior: ['anteriorposterior', 'interiorposterior', 'anteriorposteriorsplit', 'interiorposteriorsplit', 'एंटीरियरपोस्टीरियर', 'इंटीरियरपोस्टीरियर', 'एंटीरियरपोस्टिरियर', 'इंटीरियरपोस्टिरियर', 'એન્ટીરિયરપોસ્ટીરિયર', 'ઇન્ટીરિયરપોસ્ટીરિયર'],
  pushPull: ['pushpull', 'pushpullsplit', 'pushpul', 'pushandpull', 'पुशपुल', 'पुशपुल्ल', 'पूछपुल', 'पूशपुल', 'पशपल', 'पुशपुलस्प्लिट', 'પુશપુલ'],
  hybrid: ['pplupperlower', 'pplul', 'ulppl', '5dayhybrid', 'fivedayhybrid', 'hybrid', 'hybridsplit', 'hybridathlete', 'powerbuilding', 'powerbuilder', 'phul', 'phat', 'हाइब्रिड', 'पावरबिल्डिंग', 'હાઇબ્રિડ', 'પાવરબિલ્ડિંગ'],
}
type Hit = { split: SplitId; program?: ProgramId }
const KEY_TO_SPLIT = new Map<string, Hit>()
for (const id of Object.keys(KEYS) as SplitId[]) for (const k of KEYS[id]) KEY_TO_SPLIT.set(k.replace(/\s+/g, ''), { split: id })
for (const id of Object.keys(PROGRAM_KEYS) as ProgramId[]) for (const k of PROGRAM_KEYS[id]) KEY_TO_SPLIT.set(k, { split: PROGRAMS_SPLIT.find((p) => p.id === id)!.days[0], program: id })
/** Filler that is safe to drop even before program matching (keeps "day" / "split" / numbers). */
const SOFT = new Set(['workout', 'workouts', 'routine', 'session', 'training', 'plan', 'program', 'for', 'my', 'me', 'the', 'a', 'ka', 'ki', 'ke', 'wala', 'vala', 'and', 'n', '&', '+', 'aur', 'ane', 'sath', 'saath', 'with', 'plus', 'वर्कआउट', 'का', 'की', 'के', 'और', 'साथ', 'वाला', 'વર્કઆઉટ', 'અને', 'સાથે'])
const PARTIAL_TAIL = ['day', 'workout', 'routine', 'दिन', 'वर्कआउट', 'વર્કઆઉટ', 'દિવસ'] // "leg d" while typing → still Leg Day

export const normQuery = (q: string) => q.toLowerCase().normalize('NFC').replace(/[\u200b-\u200d]/g, '').replace(/[^\p{L}\p{N}\p{M}&+]+/gu, ' ').replace(/([&+])/g, ' $1 ').replace(/\s+/g, ' ').trim()

function lev(a: string, b: string): number {
  if (Math.abs(a.length - b.length) > 1) return 2
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)])
  for (let j = 1; j <= b.length; j++) d[0][j] = j
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
  return d[a.length][b.length]
}

export type SplitMatch = { split: SplitId; level?: SplitLevel; program?: ProgramId }
/** "ultra leg day" → { split: 'legs', level: 'ultra' }; "leg day" → { split: 'legs' }; "push up" → null. */
export function matchSplit(query: string): SplitMatch | null {
  const n = normQuery(query)
  if (!n || n.length > 60) return null
  let level: SplitLevel | undefined
  const words = n.split(' ').filter((w) => {
    for (const l of SPLIT_LEVELS) if (LEVEL_WORDS[l].includes(w)) { level = level ?? l; return false }
    return true
  })
  const rest = words.join(' ')
  if (PHRASES[rest]) return { split: PHRASES[rest], level }
  const soft = words.filter((w) => !SOFT.has(w)).join('')
  const ph = KEY_TO_SPLIT.get(soft)
  if (ph?.program) return { ...ph, level }
  let core = words.filter((w) => !FILLER.has(w)).map((w) => (w.length > 5 && /^[a-z]+(day|dey|workout)$/.test(w) ? w.replace(/(day|dey|workout)$/, '') : w)) // "legday", "pushworkout"
  const tail = core[core.length - 1]
  if (core.length > 1 && tail && PARTIAL_TAIL.some((p) => p.startsWith(tail))) core = core.slice(0, -1)
  const key = core.join('')
  if (!key) return null
  const hit = KEY_TO_SPLIT.get(key)
  if (hit) return { ...hit, level }
  // one-letter typo on Latin keys of 5+ letters ("sholdr" ✗, "shoulderr" ✓, "mobilitty" ✓)
  if (/^[a-z]{5,}$/.test(key)) for (const [k, h] of KEY_TO_SPLIT) if (k.length >= 5 && /^[a-z]+$/.test(k) && lev(key, k) <= 1) return { ...h, level }
  return null
}

// ---------- level ----------
/** D31 overall level L1–L6 → split level: L1–L2 Beginner, L3 Intermediate, L4–L5 Advanced, L6 Ultra. */
export function levelFromL(n: number): SplitLevel {
  return n >= 6 ? 'ultra' : n >= 4 ? 'advanced' : n >= 3 ? 'intermediate' : 'beginner'
}
export type LevelSource = 'query' | 'd31' | 'profile' | 'default'
export type UserLevelInput = { quizTaken?: boolean; overall?: number; profileLevel?: string | null }
/** Explicit level in the search wins; then the saved D31 level (quiz taken or gates earned above L1); then the profile level; else Beginner. */
export function resolveLevel(user: UserLevelInput, queryLevel?: SplitLevel): { level: SplitLevel; source: LevelSource; l?: number } {
  if (queryLevel) return { level: queryLevel, source: 'query' }
  const o = user.overall ?? 0
  if (o >= 1 && (user.quizTaken || o > 1)) return { level: levelFromL(o), source: 'd31', l: o }
  const p = user.profileLevel
  if (p === 'beginner' || p === 'intermediate' || p === 'advanced' || p === 'ultra') return { level: p, source: 'profile' }
  return { level: 'beginner', source: 'default' }
}

// ---------- workout ----------
export type SplitResult = { split: SplitDef; level: SplitLevel; source: LevelSource; l?: number; rx: SplitRx[]; program?: ProgramDef }
export function findSplitWorkout(query: string, user: UserLevelInput): SplitResult | null {
  const m = matchSplit(query)
  if (!m) return null
  const r = resolveLevel(user, m.level)
  const split = SPLIT_BY_ID[m.split]
  return { split, level: r.level, source: r.source, l: r.l, rx: split.levels[r.level], ...(m.program ? { program: PROGRAM_BY_ID_SPLIT[m.program] } : {}) }
}

export const rxDose = (r: SplitRx, lang: Lang) => (r.secs != null ? r.secs + 's' : String(r.reps)) + (r.perSide ? tr(SPLIT_TXT.side, lang) : '')
export const tempoText = (t: string, lang: Lang) => (t === 'hold' ? tr(SPLIT_TXT.hold, lang) : t === 'slow' ? tr(SPLIT_TXT.slow, lang) : t)

/** Logger items for the existing workout player (one row per exercise — ids are unique inside every workout). */
export function splitItems(rows: SplitRx[], lang: Lang): PlanItem[] {
  return rows.map((r) => ({
    exId: r.exId, sets: r.sets, ...(r.reps != null ? { reps: r.reps } : {}), ...(r.secs != null ? { secs: r.secs } : {}), rest: r.rest,
    ...(r.perSide ? { target: rxDose(r, lang) } : {}),
    note: 'RPE ' + r.rpe + ' · ' + tempoText(r.tempo, lang),
  }))
}
export const splitTitle = (s: SplitDef, level: SplitLevel, lang: Lang) => tr(s.name, lang) + ' · ' + tr(LEVEL_NAME[level], lang)
export const totalSets = (rows: SplitRx[]) => rows.reduce((t, r) => t + r.sets, 0)

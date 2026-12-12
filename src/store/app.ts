import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type {
  ActiveWorkout, AnalysisRecord, CheckIn, CustomWorkout, DeloadState, Exercise, FoodEntry, Lang, LevelQuiz, Measurement, PlanId, Soreness,
  Profile, ProgressPhoto, WorkoutSession,
} from '../types'
import { dayKey, uid } from '../lib/util'
import { dataKey } from '../lib/accountKeys'
import { normalizePlan, passStatus } from '../lib/plans'
import { repairBody } from '../lib/units'

export type Membership = { plan: PlanId; until?: string; source: 'none' | 'razorpay' | 'launch_offer' | 'trial' | 'demo' | 'grant' }

export type AccountUser = { id: string; email: string; name?: string; avatar?: string; provider?: 'local' | 'supabase' }

export type AppState = {
  onboarded: boolean
  lang: Lang
  profile: Profile
  voice: boolean
  restDefault: number
  activeProgramId?: string
  programDay: Record<string, number>
  customWorkouts: CustomWorkout[]
  customExercises: Exercise[]
  sessions: WorkoutSession[]
  measurements: Measurement[]
  photos: ProgressPhoto[]
  foods: FoodEntry[]
  water: Record<string, number>
  checkins: CheckIn[]
  /** Days (YYYY-MM-DD) the user tapped "Workout done" on Today. Counted in the streak with logged sessions. */
  doneDays: string[]
  analyses: AnalysisRecord[]
  /** 60-sec Find Your Level quiz (absent until taken) */
  levelQuiz?: LevelQuiz
  deload?: DeloadState
  soreness?: Soreness
  active: ActiveWorkout | null
  membership: Membership
  launchClaimed: boolean
  trialUsed: boolean
  /** When this account's one free Platinum trial started (ISO). */
  trialStartedAt?: string
  /** Signed-in account (local on-device account in demo mode, Supabase user when live). */
  user: AccountUser | null
  toast: string | null

  set: (p: Partial<AppState>) => void
  setLang: (l: Lang) => void
  setProfile: (p: Partial<Profile>) => void
  completeOnboarding: () => void
  addSession: (s: WorkoutSession) => void
  deleteSession: (id: string) => void
  addMeasurement: (m: Omit<Measurement, 'id'>) => Measurement
  deleteMeasurement: (id: string) => void
  addPhoto: (p: Omit<ProgressPhoto, 'id'>) => ProgressPhoto
  deletePhoto: (id: string) => void
  addFood: (f: Omit<FoodEntry, 'id'>) => FoodEntry
  deleteFood: (id: string) => void
  addWater: (delta: number) => void
  saveCheckin: (c: CheckIn) => void
  markDone: (day?: string) => void
  unmarkDone: (day?: string) => void
  addAnalysis: (a: AnalysisRecord) => void
  saveCustom: (w: CustomWorkout) => void
  deleteCustom: (id: string) => void
  saveCustomExercise: (e: Exercise) => void
  deleteCustomExercise: (id: string) => void
  showToast: (msg: string) => void
  resetAll: () => void
}

const defaultProfile: Profile = {
  name: '', goal: 'muscle', level: 'beginner', equipment: ['none'], sex: 'male', age: 25, heightCm: 172, weightKg: 70, bodyUnset: ['age', 'heightCm', 'weightKg'], activity: 1.375,
}

export const STORE_VERSION = 6
/** A brand-new account's data (what gets written for a fresh account before it is loaded). */
export function blankPersisted(extra: Partial<AppState> = {}) {
  const { toast: _t, ...rest } = initial
  void _t
  return { state: { ...rest, ...extra }, version: STORE_VERSION }
}

const initial = {
  onboarded: false,
  lang: phoneLang(),
  profile: defaultProfile,
  voice: true,
  restDefault: 90,
  activeProgramId: undefined,
  programDay: {},
  customWorkouts: [],
  customExercises: [] as Exercise[],
  sessions: [],
  measurements: [],
  photos: [],
  foods: [],
  water: {},
  checkins: [],
  doneDays: [] as string[],
  analyses: [],
  active: null,
  membership: { plan: 'free' as PlanId, source: 'none' as const },
  launchClaimed: false,
  trialUsed: false,
  trialStartedAt: undefined as string | undefined,
  user: null,
  toast: null,
}

/** First visit: app language follows the phone (Hindi / Gujarati / else English). A saved choice always wins (persist merge). */
function phoneLang(): Lang {
  try {
    const l = (navigator.languages?.[0] || navigator.language || '').toLowerCase()
    return l.startsWith('hi') ? 'hi' : l.startsWith('gu') ? 'gu' : 'en'
  } catch { return 'en' }
}

let toastTimer: ReturnType<typeof setTimeout> | undefined

export const useApp = create<AppState>()(
  persist(
    (set, get) => ({
      ...initial,
      set: (p) => set(p),
      setLang: (lang) => {
        document.documentElement.lang = lang
        set({ lang })
      },
      setProfile: (p) => {
        const cur = get().profile
        const un = (p.bodyUnset ?? cur.bodyUnset)?.filter((k) => !(k in p)) // typing a value marks it as entered
        set({ profile: { ...cur, ...p, bodyUnset: un ?? [] } })
      },
      completeOnboarding: () => set({ onboarded: true }),
      addSession: (s) => { set({ sessions: [s, ...get().sessions] }); void import('../lib/analytics').then((m) => m.track('first_workout', {}, { once: true })) },
      deleteSession: (id) => set({ sessions: get().sessions.filter((s) => s.id !== id) }),
      addMeasurement: (m) => {
        const row = { ...m, id: uid() }
        set({ measurements: [...get().measurements, row].sort((a, b) => a.date.localeCompare(b.date)) })
        return row
      },
      deleteMeasurement: (id) => set({ measurements: get().measurements.filter((m) => m.id !== id) }),
      addPhoto: (p) => {
        const row = { ...p, id: uid() }
        set({ photos: [row, ...get().photos] })
        return row
      },
      deletePhoto: (id) => set({ photos: get().photos.filter((p) => p.id !== id) }),
      addFood: (f) => {
        const row = { ...f, id: uid() }
        set({ foods: [row, ...get().foods] })
        return row
      },
      deleteFood: (id) => set({ foods: get().foods.filter((f) => f.id !== id) }),
      addWater: (delta) => {
        const k = dayKey()
        const w = { ...get().water }
        w[k] = Math.max(0, (w[k] ?? 0) + delta)
        set({ water: w })
      },
      saveCheckin: (c) => set({ checkins: [c, ...get().checkins.filter((x) => x.date !== c.date)] }),
      markDone: (day = dayKey()) => { if (!get().doneDays.includes(day)) set({ doneDays: [...get().doneDays, day].sort() }) },
      unmarkDone: (day = dayKey()) => set({ doneDays: get().doneDays.filter((d) => d !== day) }),
      addAnalysis: (a) => set({ analyses: [a, ...get().analyses].slice(0, 30) }),
      saveCustom: (w) => set({ customWorkouts: [w, ...get().customWorkouts.filter((x) => x.id !== w.id)] }),
      deleteCustom: (id) => set({ customWorkouts: get().customWorkouts.filter((x) => x.id !== id) }),
      saveCustomExercise: (e) => set({ customExercises: [{ ...e, custom: true }, ...get().customExercises.filter((x) => x.id !== e.id)] }),
      deleteCustomExercise: (id) => set({ customExercises: get().customExercises.filter((x) => x.id !== id) }),
      showToast: (msg) => {
        if (toastTimer) clearTimeout(toastTimer)
        set({ toast: msg })
        toastTimer = setTimeout(() => set({ toast: null }), 2600)
      },
      resetAll: () => set({ ...initial, onboarded: get().onboarded, lang: get().lang, profile: get().profile, user: get().user }),
    }),
    {
      name: 'd31-pro-v1',
      version: STORE_VERSION,
      // one blob per account: the key is resolved at call time from the current session
      storage: createJSONStorage(() => ({
        getItem: () => localStorage.getItem(dataKey()),
        setItem: (_n: string, v: string) => localStorage.setItem(dataKey(), v),
        removeItem: () => localStorage.removeItem(dataKey()),
      })),
      // v1/v2 → v3: sets gain a type; custom exercises list added. Nothing is deleted.
      migrate: (persisted, version) => {
        const st = (persisted ?? {}) as Partial<AppState>
        if (version < 3) {
          st.customExercises = st.customExercises ?? []
          const fix = <T extends { exercises?: { sets: { type?: string }[] }[] }>(x: T) => {
            x.exercises?.forEach((e) => e.sets.forEach((set) => { set.type = set.type ?? 'working' }))
            return x
          }
          st.sessions = (st.sessions ?? []).map(fix)
          if (st.active) st.active.log.forEach((l) => l.sets.forEach((set) => { set.type = set.type ?? 'working' }))
        }
        // v6: body values corrupted by the old per-keystroke clamp are repaired once
        if (version < 6 && st.profile) st.profile = repairBody(st.profile, defaultProfile)
        // v5: the old fake "DEMO SAMPLE" analyses are removed
        st.analyses = (st.analyses ?? []).filter((a) => !a.demo)
        // v4: tiers are free / pro / platinum
        if (st.membership) st.membership = { ...st.membership, plan: normalizePlan(st.membership.plan as string) }
        return st as AppState
      },
      // a saved profile missing fields (older builds, partial imports) must never leave height/weight undefined
      merge: (persisted, current) => {
        const st = (persisted ?? {}) as Partial<AppState>
        return { ...current, ...st, doneDays: Array.isArray(st.doneDays) ? st.doneDays : [], profile: repairBody(st.profile ? { ...defaultProfile, bodyUnset: [], ...st.profile } : { ...defaultProfile }, defaultProfile, false) }
      },
      partialize: (s) => {
        const { toast: _t, set: _s, ...rest } = s
        void _t
        void _s
        return rest as unknown as AppState
      },
    },
  ),
)

/** Effective plan honouring expiry */
/** Tier in force now (a pass in its grace period still counts — see config/plans.ts GRACE_RULES). */
export function effectivePlan(m: Membership): PlanId {
  return passStatus(m).plan
}

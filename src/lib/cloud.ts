/**
 * Cloud sync with Supabase. Local-first: the app always writes to the local
 * store, and when a user is signed in each write is mirrored to Supabase
 * (row-level security limits every row to its owner).
 */
import { supabase } from './supabase'
import { finishEmailLink, reportInitError, watchEmailLinks } from './authLink'
import { translate } from '../i18n'
import { navigate } from './router'
import { SESSION_ENDED, SETPW_KEY, setRemember } from './accountKeys'
import { OWNER_EMAILS } from '../config/access'
import { decodeStoredSession, reloginOwner, restoreOwnerSession } from './ownerSession'
import { normalizePlan, passStatus } from './plans'
import { PLAN_RANK } from '../config/plans'
import { useApp, type Membership } from '../store/app'
import type { CheckIn, CustomWorkout, FoodEntry, Measurement, PlanId, ProgressPhoto, WorkoutSession } from '../types'

const uidOf = () => useApp.getState().user?.id

function warn(where: string, e: unknown) {
  console.warn(`[cloud] ${where}:`, e instanceof Error ? e.message : e)
}

async function upsert(table: string, row: Record<string, unknown>) {
  const userId = uidOf()
  if (!supabase || !userId) return
  const { error } = await supabase.from(table).upsert({ ...row, user_id: userId })
  if (error) warn(`upsert ${table}`, error.message)
}

async function remove(table: string, id: string) {
  if (!supabase || !uidOf()) return
  const { error } = await supabase.from(table).delete().eq('id', id)
  if (error) warn(`delete ${table}`, error.message)
}

export const cloud = {
  session: (s: WorkoutSession) =>
    upsert('workouts', {
      id: s.id, name: s.name, program_id: s.programId ?? null, day_index: s.dayIndex ?? null, started_at: s.startedAt,
      duration_sec: s.durationSec, volume_kg: s.volumeKg, exercises: s.exercises, source: s.source,
    }),
  deleteSession: (id: string) => remove('workouts', id),
  measurement: (m: Measurement) =>
    upsert('body_measurements', {
      id: m.id, date: m.date, weight_kg: m.weightKg ?? null, waist_cm: m.waistCm ?? null, chest_cm: m.chestCm ?? null,
      arm_cm: m.armCm ?? null, thigh_cm: m.thighCm ?? null, body_fat: m.bodyFat ?? null,
    }),
  deleteMeasurement: (id: string) => remove('body_measurements', id),
  food: (f: FoodEntry) =>
    upsert('nutrition_logs', { id: f.id, date: f.date, name: f.name, kcal: f.kcal, protein_g: f.protein, carbs_g: f.carbs, fat_g: f.fat }),
  deleteFood: (id: string) => remove('nutrition_logs', id),
  checkin: async (c: CheckIn) => {
    const userId = uidOf()
    if (!supabase || !userId) return
    const { error } = await supabase.from('recovery_checkins').upsert(
      { user_id: userId, date: c.date, sleep_h: c.sleepH, sleep_q: c.sleepQ, soreness: c.soreness, energy: c.energy, stress: c.stress, score: c.score },
      { onConflict: 'user_id,date' },
    )
    if (error) warn('checkin', error.message)
  },
  /** One-tap "Workout done" on Today (one row per day). */
  workoutDone: async (day: string, minutes?: number, focus?: string) => {
    const userId = uidOf()
    if (!supabase || !userId) return
    const { error } = await supabase.from('workout_done').upsert({ user_id: userId, day, minutes: minutes ?? null, focus: focus ?? null }, { onConflict: 'user_id,day' })
    if (error) warn('workout_done', error.message)
  },
  undoWorkoutDone: async (day: string) => {
    const userId = uidOf()
    if (!supabase || !userId) return
    const { error } = await supabase.from('workout_done').delete().eq('user_id', userId).eq('day', day)
    if (error) warn('workout_done delete', error.message)
  },
  /** Reminder time + best streak, so a new phone gets them after login. */
  habits: async (h: { reminder_enabled: boolean; reminder_time: string; reminder_days: number[]; best_streak: number }) => {
    const userId = uidOf()
    if (!supabase || !userId) return
    const { error } = await supabase.from('user_habits').upsert({ user_id: userId, ...h, updated_at: new Date().toISOString() }, { onConflict: 'user_id' })
    if (error) warn('user_habits', error.message)
  },
  custom: (w: CustomWorkout) => upsert('custom_workouts', { id: w.id, name: w.name, items: w.items, created_at: w.createdAt }),
  deleteCustom: (id: string) => remove('custom_workouts', id),
  profile: async () => {
    const st = useApp.getState()
    if (!supabase || !st.user) return
    const p = st.profile
    const unset = new Set<string>(p.bodyUnset ?? [])
    const { error } = await supabase.from('profiles').upsert({
      id: st.user.id, name: p.name, goal: p.goal, level: p.level, equipment: p.equipment, sex: p.sex,
      // fields the user never entered stay empty in the cloud (no 25 / 172 / 70 placeholders)
      age: unset.has('age') ? null : p.age, height_cm: unset.has('heightCm') ? null : p.heightCm, weight_kg: unset.has('weightKg') ? null : p.weightKg, activity: p.activity, lang: st.lang,
    })
    if (error) warn('profile', error.message)
  },
  photo: async (p: ProgressPhoto) => {
    const userId = uidOf()
    if (!supabase || !userId) return
    try {
      const blob = await (await fetch(p.dataUrl)).blob()
      const path = `${userId}/${p.id}.jpg`
      const up = await supabase.storage.from('progress-photos').upload(path, blob, { contentType: 'image/jpeg', upsert: true })
      if (up.error) throw up.error
      await upsert('progress_photos', { id: p.id, path, taken_at: p.date, note: p.note ?? null })
    } catch (e) {
      warn('photo', e)
    }
  },
  deletePhoto: async (id: string) => {
    const userId = uidOf()
    if (!supabase || !userId) return
    await supabase.storage.from('progress-photos').remove([`${userId}/${id}.jpg`])
    await remove('progress_photos', id)
  },
}

/** Pull the signed-in user's rows and merge into the local store (cloud wins on id clash). */
export async function pullAll() {
  const st = useApp.getState()
  if (!supabase || !st.user) return
  try {
    const [w, m, f, c, cw, wd] = await Promise.all([
      supabase.from('workouts').select('*').order('started_at', { ascending: false }).limit(500),
      supabase.from('body_measurements').select('*').order('date'),
      supabase.from('nutrition_logs').select('*').order('date', { ascending: false }).limit(500),
      supabase.from('recovery_checkins').select('*').order('date', { ascending: false }).limit(60),
      supabase.from('custom_workouts').select('*'),
      supabase.from('workout_done').select('day').order('day', { ascending: false }).limit(400),
    ])
    const merge = <T extends { id: string }>(local: T[], remote: T[]) => {
      const map = new Map(local.map((x) => [x.id, x]))
      for (const r of remote) map.set(r.id, r)
      return [...map.values()]
    }
    const sessions: WorkoutSession[] = (w.data ?? []).map((r) => ({
      id: r.id, name: r.name, programId: r.program_id ?? undefined, dayIndex: r.day_index ?? undefined, startedAt: r.started_at,
      durationSec: r.duration_sec, volumeKg: Number(r.volume_kg), exercises: r.exercises ?? [], source: r.source ?? 'player',
    }))
    const measurements: Measurement[] = (m.data ?? []).map((r) => ({
      id: r.id, date: r.date, weightKg: r.weight_kg ?? undefined, waistCm: r.waist_cm ?? undefined, chestCm: r.chest_cm ?? undefined,
      armCm: r.arm_cm ?? undefined, thighCm: r.thigh_cm ?? undefined, bodyFat: r.body_fat ?? undefined,
    }))
    const foods: FoodEntry[] = (f.data ?? []).map((r) => ({
      id: r.id, date: r.date, name: r.name, kcal: r.kcal, protein: Number(r.protein_g), carbs: Number(r.carbs_g), fat: Number(r.fat_g),
    }))
    const checkins: CheckIn[] = (c.data ?? []).map((r) => ({
      date: r.date, sleepH: Number(r.sleep_h), sleepQ: r.sleep_q, soreness: r.soreness, energy: r.energy, stress: r.stress, score: r.score,
    }))
    const customs: CustomWorkout[] = (cw.data ?? []).map((r) => ({ id: r.id, name: r.name, items: r.items, createdAt: r.created_at }))
    const cur = useApp.getState()
    const checkMap = new Map(cur.checkins.map((x) => [x.date, x]))
    for (const r of checkins) checkMap.set(r.date, r)
    useApp.setState({
      sessions: merge(cur.sessions, sessions).sort((a, b) => b.startedAt.localeCompare(a.startedAt)),
      measurements: merge(cur.measurements, measurements).sort((a, b) => a.date.localeCompare(b.date)),
      foods: merge(cur.foods, foods),
      checkins: [...checkMap.values()].sort((a, b) => b.date.localeCompare(a.date)),
      customWorkouts: merge(cur.customWorkouts, customs),
      doneDays: [...new Set([...(cur.doneDays ?? []), ...((wd.data ?? []) as { day: string }[]).map((r) => String(r.day).slice(0, 10))])].sort(),
    })
    const remoteDays = new Set(((wd.data ?? []) as { day: string }[]).map((r) => String(r.day).slice(0, 10)))
    if (!wd.error) for (const d of cur.doneDays ?? []) if (!remoteDays.has(d)) void cloud.workoutDone(d)
    // reminder chosen on another phone → use it here too (only when this phone has none on)
    const hb = await supabase.from('user_habits').select('reminder_enabled,reminder_time,reminder_days').maybeSingle()
    if (!hb.error && hb.data) {
      const { useSettings } = await import('../store/settings')
      const r = useSettings.getState().reminder
      if (!r.enabled && hb.data.reminder_enabled) useSettings.getState().set({ reminder: { enabled: true, time: String(hb.data.reminder_time || r.time), days: Array.isArray(hb.data.reminder_days) && hb.data.reminder_days.length ? hb.data.reminder_days : r.days } })
    }
    // push local-only rows created while signed out
    const remoteIds = new Set(sessions.map((s) => s.id))
    for (const s of cur.sessions) if (!remoteIds.has(s.id)) void cloud.session(s)
    const remoteM = new Set(measurements.map((x) => x.id))
    for (const x of cur.measurements) if (!remoteM.has(x.id)) void cloud.measurement(x)
  } catch (e) {
    warn('pullAll', e)
  }
}

export async function refreshMembership(): Promise<Membership | null> {
  const st = useApp.getState()
  if (!supabase || !st.user) return null
  const { data, error } = await supabase.from('subscriptions').select('plan,status,current_period_end,source').eq('user_id', st.user.id).maybeSingle()
  if (error) {
    warn('membership', error.message)
    return null
  }
  let m: Membership = data && data.status === 'active'
    ? { plan: normalizePlan(data.plan) as PlanId, until: data.current_period_end ?? undefined, source: data.source }
    : { plan: 'free', source: 'none' }
  // free tier given by the owner (tier_grants, 0014): counts while not taken back and before its end date
  const gr = await supabase.from('tier_grants').select('tier,expires_at').eq('user_id', st.user.id).is('revoked_at', null).gt('expires_at', new Date().toISOString()).order('expires_at', { ascending: false }).limit(1)
  const g = !gr.error && gr.data?.[0] ? gr.data[0] as { tier: string; expires_at: string } : null
  if (g) {
    const gp = normalizePlan(g.tier)
    const cur = passStatus(m).plan
    if (PLAN_RANK[gp] >= PLAN_RANK[cur]) m = { plan: gp, until: g.expires_at, source: 'grant' }
  }
  const tr = await supabase.from('user_trials').select('started_at').eq('user_id', st.user.id).maybeSingle()
  useApp.setState({ membership: m, launchClaimed: data?.source === 'launch_offer' || st.launchClaimed, ...(tr.data?.started_at ? { trialStartedAt: tr.data.started_at as string, trialUsed: true } : {}) })
  return m
}

export async function launchSpotsLeft(): Promise<number | null> {
  if (!supabase) return null
  const { data, error } = await supabase.rpc('launch_spots_left')
  if (error) {
    warn('launch_spots_left', error.message)
    return null
  }
  return typeof data === 'number' ? data : null
}

export async function claimOffer(kind: 'launch' | 'trial'): Promise<{ ok: boolean; reason?: string }> {
  if (!supabase) return { ok: false, reason: 'not_configured' }
  const { data, error } = await supabase.rpc(kind === 'launch' ? 'claim_launch_offer' : 'start_trial')
  if (error) return { ok: false, reason: error.message }
  const res = data as { ok: boolean; reason?: string }
  if (res?.ok) await refreshMembership()
  return res ?? { ok: false }
}

/** Came back from an email link / reset and has no password yet → open Account with the "Set password" box, once. */
function offerSetPassword(user: { user_metadata?: Record<string, unknown> }) {
  try {
    if (localStorage.getItem(SETPW_KEY) !== '1') return
    if (user.user_metadata?.has_password) { localStorage.removeItem(SETPW_KEY); return }
    localStorage.removeItem(SETPW_KEY)
    setTimeout(() => navigate('/auth?setpw=1'), 300)
  } catch { /* ignore */ }
}

export async function initAuth() {
  if (!supabase) return
  const { adoptSupabaseUser } = await import('./accounts')
  const apply = async (user: { id: string; email?: string; user_metadata?: Record<string, unknown> } | null) => {
    const prev = useApp.getState().user
    if (user) {
      // the owner is never logged out by "Remember me" off, and the browser is asked to keep this login safe from clean-ups
      try {
        if (OWNER_EMAILS.includes((user.email || '').toLowerCase())) setRemember(true)
        void navigator.storage?.persist?.()
      } catch { /* ignore */ }
      offerSetPassword(user)
    }
    await adoptSupabaseUser(user)
    if (user && prev?.id === user.id) void refreshMembership() // app reopened: pick up a tier the owner gave or took back
    if (user && prev?.id !== user.id) {
      await cloud.profile()
      await Promise.all([pullAll(), refreshMembership()])
      const { startTrialIfNew } = await import('./trial')
      await startTrialIfNew() // server allows it once per account
      const { useUnlocks } = await import('./unlocks')
      await useUnlocks.getState().refresh()
      const { usePostPasses } = await import('./postPasses')
      await usePostPasses.getState().refresh()
    }
  }
  // email link (#/auth/confirm?token_hash=…): sign in here, in the real browser, then read the session
  let linkOk = false
  const runLink = () => finishEmailLink(supabase!, (ok) => { linkOk = linkOk || ok; if (!ok) navigate('/auth'); else useApp.getState().showToast(translate(useApp.getState().lang, 'authLinkSignedIn')) }) // failed → the sign-in screen shows why
  await runLink()
  watchEmailLinks(() => { void runLink() })
  // a ?code= link that could not be exchanged (opened in another browser/app) must say so, not stay silent
  const init = await supabase.auth.initialize()
  reportInitError(init.error)
  // "Remember me" was off and the app was closed → end the cloud session too (never for the owner)
  try {
    if (!linkOk && localStorage.getItem('d31-remember') === '0' && SESSION_ENDED.local) await supabase.auth.signOut()
  } catch { /* ignore */ }
  // owner: if this phone lost the saved login, put it back (IndexedDB copy), else sign back in with the password kept on this phone
  try {
    const cur = await supabase.auth.getSession()
    if (!cur.data.session) {
      if (await restoreOwnerSession()) {
        const b = (() => { try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && /^sb-.*-auth-token$/.test(k)) return localStorage.getItem(k) } } catch { /* ignore */ } return null })()
        const parsed = decodeStoredSession(b)
        if (parsed?.access_token && parsed.refresh_token) await supabase.auth.setSession({ access_token: parsed.access_token, refresh_token: parsed.refresh_token }).catch(() => undefined)
      }
      await reloginOwner(supabase as never)
    }
  } catch { /* ignore */ }
  const { data } = await supabase.auth.getSession()
  await apply(data.session?.user ?? null)
  supabase.auth.onAuthStateChange((e, session) => {
    if (e === 'PASSWORD_RECOVERY' && session?.user) { try { localStorage.setItem(SETPW_KEY, '1') } catch { /* ignore */ } }
    void apply(session?.user ?? null)
  })
}

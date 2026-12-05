// Unit tests: daily limits (config/limits.ts), counters, trial config/migration, wording (run: npm test).
import { readFileSync } from 'node:fs'
import { LIMITS, NEXT_TIER } from '../src/config/limits.ts'
import { useOne, openItem, leftOn, canOpen, programWeek, programWeekLocked, storeKey } from '../src/lib/limitCore.ts'

let failed = 0
const ok = (c: boolean, m: string) => { console.log(`${c ? '✓' : '✗'} ${m}`); if (!c) failed++ }
const rd = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8')
const mem = new Map<string, string>()
;(globalThis as { localStorage?: unknown }).localStorage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v), removeItem: (k: string) => void mem.delete(k) }

// --- config: Free values are exactly what Darshan approved
const F = LIMITS.free
ok(F.scans === 3 && F.coach === 3 && F.clips === 2 && F.pdfs === 1 && F.pdfPreviewPages === 2 && F.videoPreviewSec === 20 && F.programWeeks === 1, 'Free: 3 scans, 3 Coach, 2 clips, 1 full PDF (+2 preview pages), 20 s video, week 1')
ok(LIMITS.pro.scans === 10 && LIMITS.pro.coach === 15, 'Pro: 10 scans/day, 15 Coach questions/day')
const order = ['free', 'pro', 'gold', 'platinum'] as const
for (const k of ['scans', 'coach', 'clips'] as const) ok(order.every((p, i) => i === 0 || LIMITS[p][k] > LIMITS[order[i - 1]][k]), `${k}: every higher tier has a higher cap`)
ok(LIMITS.pro.videoPreviewSec === null && LIMITS.gold.programWeeks === null && LIMITS.gold.pdfs === null, 'Golden: full programs, all PDFs, full videos')
ok(LIMITS.pro.programWeeks !== null && LIMITS.pro.programWeeks > 1, 'Pro is limited to a few program weeks (not full)')
ok(order.every((p) => typeof LIMITS[p].scans === 'number' && typeof LIMITS[p].coach === 'number' && typeof LIMITS[p].clips === 'number'), 'no tier has an uncapped scan / Coach / clip count (Platinum is "highest", not unlimited)')
ok(NEXT_TIER.free === 'pro' && NEXT_TIER.pro === 'gold' && NEXT_TIER.gold === 'platinum' && NEXT_TIER.platinum === null, 'upgrade prompt names the next tier')

// --- counters
const g = 'guest'
ok([1, 2, 3].every(() => useOne(g, 'scans', 'free')) && !useOne(g, 'scans', 'free') && leftOn(g, 'scans', 'free') === 0, 'Free guest: 3 scans allowed, the 4th is blocked')
ok(useOne(g, 'scans', 'pro') && leftOn(g, 'scans', 'pro') === 6, 'after upgrading to Pro the same day: cap is 10 (4 used after this, 6 left)')
ok(useOne(g, 'coach', 'free') && useOne(g, 'coach', 'free') && useOne(g, 'coach', 'free') && !useOne(g, 'coach', 'free'), 'Free: 3 Coach questions, the 4th is blocked')
ok(openItem(g, 'clips', 'a', 'free') && openItem(g, 'clips', 'b', 'free') && openItem(g, 'clips', 'a', 'free') && !openItem(g, 'clips', 'c', 'free') && !canOpen(g, 'clips', 'c', 'free'), 'Free: 2 different full clips; reopening the same clip is free; a 3rd is blocked')
ok(openItem(g, 'pdfs', 'p1', 'free') && openItem(g, 'pdfs', 'p1', 'free') && !openItem(g, 'pdfs', 'p2', 'free'), 'Free: 1 full PDF per day (same PDF reopens), the next is preview only')
ok(openItem(g, 'pdfs', 'p2', 'gold') && canOpen(g, 'pdfs', 'p9', 'gold'), 'Golden: PDFs have no daily cap')
ok(useOne('user-1', 'scans', 'free') && leftOn('user-1', 'scans', 'free') === 2, 'counters are per account (another account starts fresh)')
const tomorrow = new Date(Date.now() + 86400000)
ok(leftOn(g, 'scans', 'free', tomorrow) === 3 && storeKey(g, tomorrow) !== storeKey(g), 'counters reset on the next local day')
ok(useOne(g, 'scans', 'platinum') && leftOn(g, 'scans', 'platinum') === 45, 'Platinum: highest cap (50)')

// --- program weeks
const prog = { id: 'p', daysPerWeek: 3 }
const done = (n: number) => Array.from({ length: n }, () => ({ programId: 'p' }))
ok(programWeek(prog, []) === 1 && programWeek(prog, done(2)) === 1 && programWeek(prog, done(3)) === 2, 'program week = finished workouts ÷ days per week')
ok(!programWeekLocked(prog, done(2), 'free') && programWeekLocked(prog, done(3), 'free'), 'Free: week 1 only — week 2 is locked')
ok(!programWeekLocked(prog, done(30), 'gold') && !programWeekLocked(prog, done(3), 'pro'), 'Golden: all weeks; Pro: several weeks')
ok(!programWeekLocked(prog, [{ programId: 'other' }, { programId: 'other' }, { programId: 'other' }], 'free'), 'other programs\' workouts do not count')

// --- trial: 14 days, server-side, from signup
const pricing = JSON.parse(rd('supabase/functions/_shared/pricing.json'))
ok(pricing.trial.days === 14, 'pricing.json: trial = 14 days')
const m15 = rd('supabase/migrations/0015_trial_14_days_at_signup.sql')
ok(/trial_days int := 14/.test(m15) && !/trial_days int := 7/.test(m15), 'migration 0015: 14-day trial')
ok(/after insert on auth\.users/.test(m15) && /trial_on_signup/.test(m15), 'migration 0015: trial starts by trigger at signup (server-side)')
ok(/on conflict \(user_id\) do nothing/.test(m15), 'migration 0015: signup trial can never be duplicated or restarted')
ok(/revoke all on function public\.trial_on_signup/.test(m15), 'migration 0015: signup function is not callable by users')

// --- wording: no "7-day" trial text, no "unlimited" in anything a plan card shows
const S = ['src/i18n/strings.ts', 'src/i18n/strings42.ts', 'src/i18n/strings57.ts', 'src/screens/Legal.tsx', 'src/screens/Membership.tsx'].map(rd).join('\n')
ok(!/7-day (free|Platinum)|7 दिन का (फ़्री|Platinum)|7 દિવસની ફ્રી|7 days of Platinum/.test(S), 'no "7-day" trial wording left (EN/HI/GU/Legal)')
const s57 = rd('src/i18n/strings57.ts')
const keys = (blk: string) => [...blk.matchAll(/^\s{2}([A-Za-z0-9_]+):/gm)].map((x) => x[1])
const [en, hi, gu] = s57.split(/export const (?:hi57|gu57)[^=]*= \{/).map((x, i, a) => (i === 0 ? x.slice(x.indexOf('export const en57')) : x))
ok(keys(en).length > 40 && keys(en).every((k) => keys(hi).includes(k) && keys(gu).includes(k)), 'strings57: every English key also has Hindi and Gujarati')
ok(!/unlimited/i.test(en.replace(/^.*odUnlimited.*$/m, '')), 'new English limit strings never say "unlimited"')
ok(/14 days/.test(en) && /14 दिन/.test(hi) && /14 દિવસ/.test(gu), 'trial text says 14 days in EN, HI and GU')

// --- onboarding body fields start empty
const st = rd('src/store/app.ts')
ok(/bodyUnset: \['age', 'heightCm', 'weightKg'\]/.test(st), 'new profile marks age / height / weight as not entered')
const ob = rd('src/screens/Onboarding.tsx')
ok(/bodyUnset\?\.includes\('age'\) \? NaN/.test(ob) && /agePh/.test(ob) && /heightPh/.test(ob) && /weightPh/.test(ob), 'onboarding shows empty age / height / weight with placeholders')

console.log(failed ? `\n${failed} limit check(s) failed` : '\nAll limit checks passed')
process.exit(failed ? 1 : 0)

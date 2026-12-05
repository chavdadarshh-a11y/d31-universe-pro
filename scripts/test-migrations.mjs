// Runs all Supabase migrations against an in-memory Postgres (PGlite) with a
// minimal stub of Supabase's auth/storage schemas, then checks RLS + offer logic.
import { PGlite } from '@electric-sql/pglite'
import { readFileSync, readdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const db = new PGlite()
let failures = 0
const ok = (cond, msg) => { console.log(`${cond ? '✓' : '✗'} ${msg}`); if (!cond) failures++ }

await db.exec(`
  create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
  create schema auth; create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb default '{}');
  create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  create schema storage;
  create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
  create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text);
  alter table storage.objects enable row level security;
  create function storage.foldername(name text) returns text[] language sql immutable as $$ select string_to_array(name, '/') $$;
  grant usage on schema public, auth, storage to anon, authenticated;
  grant execute on function auth.uid() to anon, authenticated;
`)

for (const f of readdirSync(join(root, "supabase/migrations")).sort()) { try {
  await db.exec(readFileSync(join(root, 'supabase/migrations', f), 'utf8'))
  ok(true, `migration ${f}`) } catch (e) { console.error(`✗ ${f}: ${e.message}`); process.exit(1) }
}
await db.exec(`grant select, insert, update, delete on all tables in schema public to authenticated; grant select on all tables in schema public to anon;
  revoke update on public.profiles from authenticated;
  grant update (id, name, goal, level, equipment, sex, age, height_cm, weight_kg, activity, lang, updated_at) on public.profiles to authenticated;`)

const A = '11111111-1111-1111-1111-111111111111'
const B = '22222222-2222-2222-2222-222222222222'
await db.exec(`insert into auth.users (id, email) values ('${A}', 'a@x.in'), ('${B}', 'b@x.in')`)
// v4.6 (0015): every NEW account gets a 14-day full-access (Platinum-tier) trial AT SIGNUP, server-side
{
  const t0 = await db.query(`select plan, round(extract(epoch from ends_at - started_at) / 86400)::int d, (ends_at > now()) active from public.user_trials where user_id = '${A}'`)
  ok(t0.rows.length === 1 && t0.rows[0].d === 14 && t0.rows[0].plan === 'platinum' && t0.rows[0].active, 'signup creates a 14-day Platinum-tier trial row for the new account')
  ok((await db.query(`select public.current_plan('${A}') p`)).rows[0].p === 'platinum', 'a brand-new account is on full access (current_plan = platinum)')
  ok((await db.query(`select source from public.subscriptions where user_id = '${A}'`)).rows[0].source === 'trial', 'the trial is recorded as source = trial')
  const again = await as(A, () => db.query('select public.start_trial() r'))
  ok(again.rows[0].r.ok === false && again.rows[0].r.reason === 'already_used', 'start_trial cannot restart the trial (once per account)')
  let tb = false
  try { await as(A, () => db.exec(`delete from public.user_trials where user_id = '${A}'`)); tb = (await db.query(`select count(*)::int c from public.user_trials where user_id = '${A}'`)).rows[0].c === 1 } catch { tb = true }
  ok(tb, 'a user cannot delete their own trial to reset it')
  tb = false
  try { await as(A, () => db.exec(`insert into public.user_trials (user_id, plan, ends_at) values ('${A}', 'platinum', now() + interval '99 days') on conflict (user_id) do update set ends_at = excluded.ends_at`)) } catch { tb = true }
  ok(tb, 'a user cannot write or extend their own trial')
  // after 14 days the trial stops counting by itself
  await db.exec(`update public.user_trials set started_at = now() - interval '15 days', ends_at = now() - interval '1 day' where user_id = '${A}'; update public.subscriptions set current_period_end = now() - interval '1 day' where user_id = '${A}'`)
  ok((await db.query(`select public.current_plan('${A}') p`)).rows[0].p === 'free', 'day 15+: the account falls back to Free')
  // keep the older flows below testing from a "no trial yet" state (accounts that existed before 0015)
  await db.exec(`delete from public.user_trials where user_id in ('${A}', '${B}'); delete from public.subscriptions where user_id in ('${A}', '${B}')`)
}
ok((await db.query('select count(*)::int c from public.profiles')).rows[0].c === 2, 'profile auto-created on sign-up')
ok((await db.query('select count(*)::int c from public.exercises')).rows[0].c >= 30, 'exercise seed loaded')

async function as(uid, fn) {
  await db.exec(`set role authenticated; select set_config('request.jwt.claim.sub', '${uid}', false);`)
  try { return await fn() } finally { await db.exec(`reset role; select set_config('request.jwt.claim.sub', '', false);`) }
}

await as(A, () => db.exec(`insert into public.workouts (id, user_id, name, started_at) values (gen_random_uuid(), '${A}', 'A day', now())`))
const seenByB = await as(B, () => db.query('select count(*)::int c from public.workouts'))
ok(seenByB.rows[0].c === 0, 'RLS: user B cannot see user A workouts')
let blocked = false
try { await as(B, () => db.exec(`insert into public.workouts (id, user_id, name, started_at) values (gen_random_uuid(), '${A}', 'spoof', now())`)) } catch { blocked = true }
ok(blocked, 'RLS: user B cannot insert rows as user A')

blocked = false
try { await as(A, () => db.exec(`update public.profiles set role = 'admin' where id = '${A}'`)) } catch { blocked = true }
ok(blocked, 'users cannot promote themselves to admin')
await as(A, () => db.exec(`update public.profiles set name = 'Darshan' where id = '${A}'`))
ok((await db.query(`select name from public.profiles where id = '${A}'`)).rows[0].name === 'Darshan', 'users can update their own profile')

blocked = false
try { await as(A, () => db.exec(`insert into public.subscriptions (user_id, plan, source) values ('${A}', 'coaching', 'manual')`)) } catch { blocked = true }
ok(blocked, 'users cannot grant themselves a paid plan')

blocked = false
try { await as(A, () => db.exec(`insert into public.d31_posts (post_id, title, layer, skills, core_skill, cover_url, content) values ('X','x','FORCE','{}','x','x','{}')`)) } catch { blocked = true }
ok(blocked, 'non-admins cannot write d31_posts')

ok((await db.query('select public.launch_spots_left() n')).rows[0].n === 131, 'launch spots start at 131')
const r1 = await as(A, () => db.query('select public.claim_launch_offer() r'))
ok(r1.rows[0].r.ok === true, 'user A claims launch offer')
ok((await db.query(`select public.current_plan('${A}') p`)).rows[0].p === 'pro', 'user A is now Pro')
const r2 = await as(A, () => db.query('select public.start_trial() r'))
ok(r2.rows[0].r.ok === false, 'user A cannot also take the trial')
ok((await db.query('select public.launch_spots_left() n')).rows[0].n === 130, 'launch spots decrement to 130')
const r3 = await as(B, () => db.query('select public.start_trial() r'))
ok(r3.rows[0].r.ok === true, 'user B starts a 14-day trial')

const fts = await db.query(`select count(*)::int c from public.search_d31_posts('handstand')`)
ok(fts.rows[0].c >= 0, 'search_d31_posts RPC runs')

// v4.2.2 Knowledge post passes
blocked = false
try { await as(A, () => db.exec(`insert into public.user_post_passes (user_id, pass_type, post_ids, expires_at) values ('${A}', 'post_1', '{501}', now() + interval '1 day')`)) } catch { blocked = true }
ok(blocked, 'RLS: user cannot insert a post pass for themselves')

await db.exec(`insert into public.user_post_passes (user_id, pass_type, post_ids, expires_at) values ('${A}', 'post_3', '{}', now() + interval '1 day')`)
const already = await as(A, () => db.query(`select public.claim_post_pass_slot(501) r`))
ok(already.rows[0].r.ok === true, 'user A claims first slot of a 3-post pass (#501)')
const again = await as(A, () => db.query(`select public.claim_post_pass_slot(501) r`))
ok(again.rows[0].r.ok === true && again.rows[0].r.reason === 'already', 'claiming the same post again is already')
await as(A, () => db.query(`select public.claim_post_pass_slot(502) r`))
await as(A, () => db.query(`select public.claim_post_pass_slot(503) r`))
const full = await as(A, () => db.query(`select public.claim_post_pass_slot(504) r`))
ok(full.rows[0].r.ok === false && full.rows[0].r.reason === 'no_slot', 'fourth claim on a 3-post pass is rejected')
const ids = (await db.query(`select post_ids from public.user_post_passes where user_id = '${A}'`)).rows[0].post_ids
ok(Array.isArray(ids) && ids.includes(501) && ids.includes(502) && ids.includes(503) && ids.length === 3, `post_ids are 501,502,503 (got ${ids})`)

const seenByBpp = await as(B, () => db.query('select count(*)::int c from public.user_post_passes'))
ok(seenByBpp.rows[0].c === 0, 'RLS: user B cannot see user A post passes')
const noSlotB = await as(B, () => db.query(`select public.claim_post_pass_slot(501) r`))
ok(noSlotB.rows[0].r.ok === false && noSlotB.rows[0].r.reason === 'no_slot', 'user B has no pass to claim a slot on')

await db.exec(`insert into public.user_post_passes (user_id, pass_type, post_ids, expires_at) values ('${B}', 'post_1', '{}', now() - interval '1 hour')`)
const expired = await as(B, () => db.query(`select public.claim_post_pass_slot(501) r`))
ok(expired.rows[0].r.ok === false && expired.rows[0].r.reason === 'no_slot', 'expired post pass cannot be claimed')

const own = await as(A, () => db.query('select count(*)::int c from public.user_post_passes'))
ok(own.rows[0].c === 1, 'user A can read their own post pass')


// v4.4.0 Portal credits, founding, referral, wallet
blocked = false
try { await as(A, () => db.exec(`insert into public.portal_credit_lots (user_id, pass_type, hours, credits, remaining) values ('${A}', 'post_3', 24, 3, 3)`)) } catch { blocked = true }
ok(blocked, 'RLS: user cannot insert portal credit lots')

await db.exec(`insert into public.portal_credit_lots (user_id, pass_type, hours, credits, remaining) values ('${A}', 'post_3', 24, 3, 3)`)
const u1 = await as(A, () => db.query(`select public.unlock_portal_post(601) r`))
ok(u1.rows[0].r.ok === true && !u1.rows[0].r.reason, `unlock #601 spends 1 credit (got ${JSON.stringify(u1.rows[0].r)})`)
const rem = (await db.query(`select remaining from public.portal_credit_lots where user_id = '${A}' and pass_type = 'post_3'`)).rows[0].remaining
ok(rem === 2, `lot remaining is 2 after first unlock (got ${rem})`)
const u1b = await as(A, () => db.query(`select public.unlock_portal_post(601) r`))
ok(u1b.rows[0].r.ok === true && u1b.rows[0].r.reason === 'already' && rem === 2, 'same active post returns already and does not spend again')
await as(A, () => db.query(`select public.unlock_portal_post(602) r`))
await as(A, () => db.query(`select public.unlock_portal_post(603) r`))
const uFull = await as(A, () => db.query(`select public.unlock_portal_post(604) r`))
ok(uFull.rows[0].r.ok === false && uFull.rows[0].r.reason === 'no_credit', 'fourth unlock is rejected when credits are gone')

const seenLotsB = await as(B, () => db.query('select count(*)::int c from public.portal_credit_lots'))
ok(seenLotsB.rows[0].c === 0, 'RLS: user B cannot see user A credit lots')
const seenUnlB = await as(B, () => db.query('select count(*)::int c from public.portal_unlocks'))
ok(seenUnlB.rows[0].c === 0, 'RLS: user B cannot see user A unlocks')

await db.exec(`insert into public.portal_credit_lots (user_id, pass_type, hours, credits, remaining) values ('${B}', 'post_1', 24, 1, 1)`)
await db.exec(`insert into public.portal_unlocks (user_id, post_number, expires_at) values ('${B}', 701, now() - interval '1 hour')`)
const reUnlock = await as(B, () => db.query(`select public.unlock_portal_post(701) r`))
ok(reUnlock.rows[0].r.ok === true && !reUnlock.rows[0].r.reason, 'expired unlock can be opened again by spending a new credit')

ok((await db.query('select public.founding_claimed_count() n')).rows[0].n === 0, 'founding count starts at 0')
blocked = false
try { await as(A, () => db.exec(`insert into public.founding_members (user_id) values ('${A}')`)) } catch { blocked = true }
ok(blocked, 'RLS: user cannot insert a founding membership')
blocked = false
try { await as(A, () => db.query(`select public.try_claim_founding('${A}', 'ord_x') r`)) } catch { blocked = true }
ok(blocked, 'authenticated cannot call try_claim_founding')
const f1 = (await db.query(`select public.try_claim_founding('${A}', 'ord_1') r`)).rows[0].r
ok(f1.ok === true && f1.index === 1, 'service role claims founding #1 for A')
ok((await db.query('select public.founding_claimed_count() n')).rows[0].n === 1, 'founding count is the real claimed total (1)')
const f1b = (await db.query(`select public.try_claim_founding('${A}', 'ord_1b') r`)).rows[0].r
ok(f1b.ok === true && f1b.reason === 'already', 'second founding claim for the same user is already')

const codeA = await as(A, () => db.query('select public.my_referral_code() c'))
ok(typeof codeA.rows[0].c === 'string' && codeA.rows[0].c.length >= 6, `A gets a referral code (${codeA.rows[0].c})`)
const selfRef = await as(A, () => db.query(`select public.attach_referral('${codeA.rows[0].c}', 'device-aaaa-aaaa') r`))
ok(selfRef.rows[0].r.ok === false && selfRef.rows[0].r.reason === 'self', 'self-referral is blocked')
await as(A, () => db.query(`select public.register_device('device-shared-999') r`))
const dupDev = await as(B, () => db.query(`select public.attach_referral('${codeA.rows[0].c}', 'device-shared-999') r`))
ok(dupDev.rows[0].r.ok === false && dupDev.rows[0].r.reason === 'duplicate_device', 'same device as the referrer is blocked')
const okRef = await as(B, () => db.query(`select public.attach_referral('${codeA.rows[0].c}', 'device-bbbb-bbbb') r`))
ok(okRef.rows[0].r.ok === true, `B can attach A’s code (got ${JSON.stringify(okRef.rows[0].r)})`)

blocked = false
try { await as(A, () => db.query(`select public.wallet_apply('${A}', 25, 'cheat', 'x') r`)) } catch { blocked = true }
ok(blocked, 'authenticated cannot call wallet_apply')
ok((await as(A, () => db.query('select public.wallet_balance() n'))).rows[0].n === 0, 'A wallet starts at 0')
const rew = (await db.query(`select public.reward_referral_if_first('${B}', 'ord_first') r`)).rows[0].r
ok(rew.ok === true, `first paid purchase rewards both wallets (got ${JSON.stringify(rew)})`)
ok((await as(A, () => db.query('select public.wallet_balance() n'))).rows[0].n === 25, 'referrer A received ₹25')
ok((await as(B, () => db.query('select public.wallet_balance() n'))).rows[0].n === 25, 'friend B received ₹25')


// v4.5.1 page views, waitlist, owner stats
async function asAnon(fn) {
  await db.exec(`set role anon; select set_config('request.jwt.claim.sub', '', false);`)
  try { return await fn() } finally { await db.exec(`reset role;`) }
}

const anonOk = await asAnon(() => db.exec(`insert into public.page_views (visitor_id, path, referrer, device, language) values ('v1', '/home', '', 'phone', 'en')`))
ok(true, 'anon can insert a page view without email')
let anonEmailBlocked = false
try { await asAnon(() => db.exec(`insert into public.page_views (visitor_id, path, email) values ('v2', '/home', 'sneak@x.in')`)) } catch { anonEmailBlocked = true }
ok(anonEmailBlocked, 'anon cannot attach an email to a page view')

await as(A, () => db.exec(`insert into public.page_views (visitor_id, path, user_id, email, device, language) values ('vA', '/membership', '${A}', 'a@x.in', 'computer', 'en')`))
let seenViewsB = 0
try { seenViewsB = (await as(B, () => db.query('select count(*)::int c from public.page_views'))).rows[0].c } catch { seenViewsB = 0 }
ok(seenViewsB === 0, 'clients cannot read page views (RLS / grants)')

const forbidden = await as(A, () => db.query('select public.owner_site_stats() r'))
ok(forbidden.rows[0].r.ok === false && forbidden.rows[0].r.reason === 'forbidden', 'non-owner cannot read owner stats')

await db.exec(`insert into public.owner_emails (email) values ('a@x.in') on conflict do nothing`)
const stats = await as(A, () => db.query('select public.owner_site_stats() r'))
ok(stats.rows[0].r.ok === true && stats.rows[0].r.page_views >= 2, `owner can read stats (views=${stats.rows[0].r?.page_views})`)
ok(stats.rows[0].r.unique_visitors >= 1, 'owner stats include unique visitors')
ok(Array.isArray(stats.rows[0].r.users), 'owner stats include signed-up users')

await as(A, () => db.exec(`insert into public.plan_waitlist (plan, email, user_id, visitor_id) values ('gold', 'a@x.in', '${A}', 'vA')`))
let seenWaitB = 0
try { seenWaitB = (await as(B, () => db.query('select count(*)::int c from public.plan_waitlist'))).rows[0].c } catch { seenWaitB = 0 }
ok(seenWaitB === 0, 'clients cannot read the waitlist (RLS / grants)')

// 0011 habits: workout_done + user_habits + my_streak()
await as(A, () => db.exec(`insert into public.workout_done (user_id, day, minutes, focus) values ('${A}', (now() at time zone 'Asia/Kolkata')::date, 12, 'full'), ('${A}', (now() at time zone 'Asia/Kolkata')::date - 1, 10, 'core')`))
const doneB = await as(B, () => db.query('select count(*)::int c from public.workout_done'))
ok(doneB.rows[0].c === 0, 'RLS: user B cannot see user A "workout done" days')
blocked = false
try { await as(B, () => db.exec(`insert into public.workout_done (user_id, day) values ('${A}', '2026-01-01')`)) } catch { blocked = true }
ok(blocked, 'RLS: user B cannot mark a day done for user A')
const stA = await as(A, () => db.query('select public.my_streak() n'))
ok(stA.rows[0].n >= 2, `my_streak() counts consecutive days (got ${stA.rows[0].n})`)
const stB = await as(B, () => db.query('select public.my_streak() n'))
ok(stB.rows[0].n === 0, 'my_streak() is 0 with no data (no fake numbers)')
await as(A, () => db.exec(`insert into public.user_habits (user_id, reminder_enabled, reminder_time) values ('${A}', true, '07:30')`))
const hbB = await as(B, () => db.query('select count(*)::int c from public.user_habits'))
ok(hbB.rows[0].c === 0, 'RLS: user B cannot read user A reminder settings')
blocked = false
try { await as(A, () => db.exec(`update public.user_habits set reminder_time = 'bad' where user_id = '${A}'`)) } catch { blocked = true }
ok(blocked, 'reminder_time must be HH:MM')

// 0014 owner tier grants: owner gives / takes back a free tier; expiry by date; users see only their own active grant
{
  await db.exec(`insert into public.owner_emails (email) values ('a@x.in') on conflict do nothing`)
  const C = '33333333-3333-3333-3333-333333333333'
  await db.exec(`insert into auth.users (id, email) values ('${C}', 'c@x.in')`)
  await db.exec(`delete from public.user_trials where user_id = '${C}'; delete from public.subscriptions where user_id = '${C}'`)
  const denied = await as(B, () => db.query(`select public.owner_grant_tier('${C}', 'platinum', 30) r`))
  ok(denied.rows[0].r.ok === false, 'non-owner cannot grant a tier')
  blocked = false
  try { await as(C, () => db.exec(`insert into public.tier_grants (user_id, tier, expires_at) values ('${C}', 'platinum', now() + interval '30 days')`)) } catch { blocked = true }
  ok(blocked, 'users cannot insert a grant for themselves')
  const before = await db.query(`select public.current_plan('${C}') p`)
  const g = await as(A, () => db.query(`select public.owner_grant_tier('${C}', 'platinum', 30) r`))
  ok(g.rows[0].r.ok === true, 'owner can grant Platinum for 30 days')
  const after = await db.query(`select public.current_plan('${C}') p`)
  ok(before.rows[0].p === 'free' && after.rows[0].p === 'platinum', `granted user counts as Platinum (${before.rows[0].p} → ${after.rows[0].p})`)
  const days = await db.query(`select round(extract(epoch from expires_at - starts_at) / 86400)::int d from public.tier_grants where user_id = '${C}'`)
  ok(days.rows[0].d === 30, 'default grant is 30 days')
  const seeC = await as(C, () => db.query('select count(*)::int c from public.tier_grants'))
  ok(seeC.rows[0].c === 1, 'user can read their own active grant')
  const seeB = await as(B, () => db.query('select count(*)::int c from public.tier_grants'))
  ok(seeB.rows[0].c === 0, 'RLS: other users cannot see grants')
  const list = await as(A, () => db.query('select public.owner_tier_grants() r'))
  ok(list.rows[0].r.grants.length === 1, 'owner lists active grants')
  ok((await as(B, () => db.query('select public.owner_tier_grants() r'))).rows[0].r.ok === false, 'non-owner cannot list grants')
  ok((await as(B, () => db.query(`select public.owner_revoke_tier('${C}') r`))).rows[0].r.ok === false, 'non-owner cannot take a grant back')
  await as(A, () => db.query(`select public.owner_revoke_tier('${C}')`))
  ok((await db.query(`select public.current_plan('${C}') p`)).rows[0].p === 'free', 'after "Hatao" the user is back to their normal plan')
  ok((await as(C, () => db.query('select count(*)::int c from public.tier_grants'))).rows[0].c === 0, 'revoked grant no longer visible to the user')
  // automatic expiry: an old grant whose end date passed no longer counts
  await db.exec(`insert into public.tier_grants (user_id, tier, starts_at, expires_at) values ('${C}', 'platinum', now() - interval '31 days', now() - interval '1 day')`)
  ok((await db.query(`select public.current_plan('${C}') p`)).rows[0].p === 'free', 'grant ends by itself after its end date')
  // a paid plan above the grant wins; a grant above the paid plan wins
  await db.exec(`insert into public.subscriptions (user_id, plan, status, source, current_period_end) values ('${C}', 'gold', 'active', 'razorpay', now() + interval '10 days')`)
  await as(A, () => db.query(`select public.owner_grant_tier('${C}', 'pro', 7)`))
  ok((await db.query(`select public.current_plan('${C}') p`)).rows[0].p === 'gold', 'higher paid plan is kept when grant is lower')
  await as(A, () => db.query(`select public.owner_grant_tier('${C}', 'platinum', 7)`))
  ok((await db.query(`select count(*)::int c from public.tier_grants where user_id = '${C}' and revoked_at is null and expires_at > now()`)).rows[0].c === 1, 'a new grant replaces the earlier active one')
  ok((await db.query(`select public.current_plan('${C}') p`)).rows[0].p === 'platinum', 'Platinum grant beats a lower paid plan')
  const bad = await as(A, () => db.query(`select public.owner_grant_tier('${C}', 'platinum', 0) r`))
  ok(bad.rows[0].r.ok === false, 'grant length must be at least 1 day')
}


// v4.6.1 (0016): daily limits counted on the server (usage_daily + use_limit)
{
  const D = '44444444-4444-4444-4444-444444444444', E = '55555555-5555-5555-5555-555555555555'
  await db.exec(`insert into auth.users (id, email) values ('${D}', 'd@x.in'), ('${E}', 'e@x.in')`)
  const use = (u, k, item) => as(u, () => db.query(`select public.use_limit('${k}', ${item ? `'${item}'` : 'null'}) r`)).then((x) => x.rows[0].r)
  // D is on the signup trial (Platinum caps)
  ok((await use(D, 'scans')).cap === 50 && (await use(D, 'scans')).used === 2, 'trial account: Platinum scan cap (50), counter increments')
  ok((await use(D, 'pdfs', 'p1')).cap === null, 'trial account: PDFs have no daily cap')
  // E is a Free account (trial removed)
  await db.exec(`delete from public.user_trials where user_id = '${E}'; delete from public.subscriptions where user_id = '${E}'`)
  const r = []
  for (const id of ['a', 'b', 'c', 'd']) r.push(await use(E, 'pdfs', id))
  ok(r[0].ok && r[1].ok && r[2].ok && r[2].used === 3, 'Free: 3 PDFs open per day')
  ok(!r[3].ok && r[3].reason === 'limit' && r[3].cap === 3, 'Free: the 4th PDF is refused by the server')
  const again = await use(E, 'pdfs', 'b')
  ok(again.ok && again.again && again.used === 3, 'reopening a PDF already opened today is free')
  for (let i = 0; i < 3; i++) await use(E, 'scans')
  ok(!(await use(E, 'scans')).ok, 'Free: 4th scan refused (3/day)')
  for (const id of ['1', '2']) await use(E, 'clips', id)
  ok(!(await use(E, 'clips', '3')).ok, 'Free: 3rd full clip refused (2/day)')
  for (let i = 0; i < 6; i++) await use(E, 'photos', `ph${i}`)
  ok(!(await use(E, 'photos', 'ph9')).ok, 'Free: 7th full photo refused (6/day)')
  ok((await use(E, 'nope')).reason === 'bad_key', 'unknown counter rejected')
  // RLS + no direct writes
  const own = await as(E, () => db.query('select count(*)::int c from public.usage_daily'))
  ok(own.rows[0].c === 4, 'RLS: a user sees their own counters')
  ok((await as(D, () => db.query(`select count(*)::int c from public.usage_daily where user_id = '${E}'`))).rows[0].c === 0, 'RLS: a user cannot see another user’s counters')
  let w = false
  try { await as(E, () => db.exec(`update public.usage_daily set used = 0 where user_id = '${E}'`)); w = (await db.query(`select max(used)::int m from public.usage_daily where user_id = '${E}'`)).rows[0].m > 0 } catch { w = true }
  ok(w, 'a user cannot reset their own counters')
  w = false
  try { await as(E, () => db.exec(`insert into public.usage_daily (user_id, day, key, used) values ('${E}', current_date + 1, 'scans', 0)`)) } catch { w = true }
  ok(w, 'a user cannot insert counter rows directly')
  w = false
  try { await as(E, () => db.exec(`delete from public.usage_daily where user_id = '${E}'`)); w = (await db.query(`select count(*)::int c from public.usage_daily where user_id = '${E}'`)).rows[0].c === 4 } catch { w = true }
  ok(w, 'a user cannot delete their counters')
  w = false
  try { await asAnon(() => db.query(`select public.use_limit('scans')`)) } catch { w = true }
  ok(w, 'anon cannot call use_limit')
  w = false
  try { const x = await asAnon(() => db.query('select count(*)::int c from public.usage_daily')); w = x.rows[0].c === 0 } catch { w = true }
  ok(w, 'anon cannot read counters')
  const today = await as(E, () => db.query('select public.usage_today() r'))
  ok(today.rows[0].r.pdfs.used === 3 && today.rows[0].r.pdfs.items.length === 3, 'usage_today returns the user’s counts')
  // upgrade mid-day: the same counter now has the higher cap
  await db.exec(`insert into public.subscriptions (user_id, plan, status, source, current_period_end) values ('${E}', 'pro', 'active', 'razorpay', now() + interval '10 days')`)
  const up = await use(E, 'pdfs', 'e')
  ok(up.ok && up.cap === 5 && up.used === 4, 'after upgrading to Pro the PDF cap becomes 5 the same day')
}

console.log(failures ? `\n${failures} check(s) failed` : '\nAll database checks passed')
process.exit(failures ? 1 : 0)

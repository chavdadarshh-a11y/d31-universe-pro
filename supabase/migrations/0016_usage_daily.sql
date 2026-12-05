-- v4.6.1 (t207u): daily usage limits counted ON THE SERVER for signed-in users (guests keep device-local counters).
-- One row per user × day (Asia/Kolkata) × counter. Users can only READ their own rows; every write goes through
-- use_limit(), a SECURITY DEFINER function that reads the user's real tier (current_plan: trial / paid / owner grant),
-- checks the cap and increments atomically. Caps mirror src/config/limits.ts (a unit test keeps them in sync).

create table if not exists public.usage_daily (
  user_id uuid not null references auth.users(id) on delete cascade,
  day date not null,
  key text not null check (key in ('scans', 'coach', 'clips', 'pdfs', 'photos')),
  used int not null default 0 check (used >= 0),
  items text[] not null default '{}',
  updated_at timestamptz not null default now(),
  primary key (user_id, day, key)
);
alter table public.usage_daily enable row level security;
revoke all on table public.usage_daily from public, anon, authenticated;
grant select on table public.usage_daily to authenticated;
drop policy if exists usage_daily_self_select on public.usage_daily;
create policy usage_daily_self_select on public.usage_daily for select to authenticated using (user_id = auth.uid());

-- caps per tier (null = no daily cap). KEEP IN SYNC with src/config/limits.ts
create or replace function public.tier_limit(p_plan text, p_key text) returns int
language sql immutable set search_path = public as $$
  select case p_key
    when 'scans'  then case p_plan when 'free' then 3 when 'pro' then 10 when 'gold' then 25 when 'platinum' then 50 end
    when 'coach'  then case p_plan when 'free' then 3 when 'pro' then 15 when 'gold' then 40 when 'platinum' then 100 end
    when 'clips'  then case p_plan when 'free' then 2 when 'pro' then 20 when 'gold' then 60 when 'platinum' then 150 end
    when 'pdfs'   then case p_plan when 'free' then 3 when 'pro' then 5 else null end
    when 'photos' then case p_plan when 'free' then 6 when 'pro' then 30 when 'gold' then 80 when 'platinum' then 200 end
  end
$$;

-- Use one unit of `p_key` today. p_item (clip name / PDF id / photo id): reopening the same item the same day is free.
create or replace function public.use_limit(p_key text, p_item text default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  d date := (now() at time zone 'Asia/Kolkata')::date;
  pl text; cap int; r public.usage_daily;
begin
  if uid is null then return jsonb_build_object('ok', false, 'reason', 'not_signed_in'); end if;
  if p_key not in ('scans', 'coach', 'clips', 'pdfs', 'photos') then return jsonb_build_object('ok', false, 'reason', 'bad_key'); end if;
  pl := public.current_plan(uid);
  cap := public.tier_limit(pl, p_key);
  insert into public.usage_daily (user_id, day, key) values (uid, d, p_key) on conflict do nothing;
  select * into r from public.usage_daily where user_id = uid and day = d and key = p_key for update;
  if p_item is not null and p_item = any(r.items) then
    return jsonb_build_object('ok', true, 'used', r.used, 'cap', cap, 'plan', pl, 'again', true);
  end if;
  if cap is not null and r.used >= cap then
    return jsonb_build_object('ok', false, 'reason', 'limit', 'used', r.used, 'cap', cap, 'plan', pl);
  end if;
  update public.usage_daily
     set used = used + 1, items = case when p_item is null then items else items || p_item end, updated_at = now()
   where user_id = uid and day = d and key = p_key
  returning * into r;
  return jsonb_build_object('ok', true, 'used', r.used, 'cap', cap, 'plan', pl);
end $$;
revoke all on function public.use_limit(text, text) from public, anon;
grant execute on function public.use_limit(text, text) to authenticated;

-- Today's counts for the signed-in user (for "N left today" labels).
create or replace function public.usage_today() returns jsonb
language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_object_agg(key, jsonb_build_object('used', used, 'items', items)), '{}'::jsonb)
    from public.usage_daily where user_id = auth.uid() and day = (now() at time zone 'Asia/Kolkata')::date
$$;
revoke all on function public.usage_today() from public, anon;
grant execute on function public.usage_today() to authenticated;

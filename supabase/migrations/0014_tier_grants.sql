-- v4.5.3: owner can give any signed-up user a free tier (default Platinum, 30 days) and take it back (t168u).
-- Expiry is automatic: a grant counts only while revoked_at is null and expires_at > now(). No cron needed.
-- Effective tier = the higher of the user's active subscription and their active grant (current_plan()).
-- No service-role key in the app: writes go through owner-checked security-definer RPCs (or RLS for the owner).

create table if not exists public.tier_grants (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  email text,
  tier text not null default 'platinum' check (tier in ('pro', 'gold', 'platinum')),
  starts_at timestamptz not null default now(),
  expires_at timestamptz not null,
  granted_by uuid default auth.uid() references auth.users(id) on delete set null,
  revoked_at timestamptz,
  created_at timestamptz not null default now(),
  check (expires_at > starts_at)
);
create index if not exists tier_grants_user on public.tier_grants (user_id, expires_at desc);
alter table public.tier_grants enable row level security;

revoke all on table public.tier_grants from public, anon, authenticated;
grant select, insert, update on table public.tier_grants to authenticated;

drop policy if exists tier_grants_owner_all on public.tier_grants;
create policy tier_grants_owner_all on public.tier_grants for select to authenticated using (public.is_owner());
drop policy if exists tier_grants_self_active on public.tier_grants;
create policy tier_grants_self_active on public.tier_grants for select to authenticated
  using (user_id = auth.uid() and revoked_at is null and expires_at > now());
drop policy if exists tier_grants_owner_insert on public.tier_grants;
create policy tier_grants_owner_insert on public.tier_grants for insert to authenticated with check (public.is_owner());
drop policy if exists tier_grants_owner_update on public.tier_grants;
create policy tier_grants_owner_update on public.tier_grants for update to authenticated using (public.is_owner()) with check (public.is_owner());
-- no delete policy: history stays; "Hatao" sets revoked_at

create or replace function public.plan_rank(p text) returns int
language sql immutable set search_path = public as $$
  select case p when 'platinum' then 3 when 'gold' then 2 when 'pro' then 1 else 0 end;
$$;

-- active grant of a user (null when none)
create or replace function public.active_tier_grant(uid uuid) returns text
language sql stable security definer set search_path = public as $$
  select tier from public.tier_grants
  where user_id = uid and revoked_at is null and starts_at <= now() and expires_at > now()
  order by public.plan_rank(tier) desc, expires_at desc limit 1;
$$;
revoke all on function public.active_tier_grant(uuid) from public, anon, authenticated;
grant execute on function public.active_tier_grant(uuid) to service_role;

-- effective plan helper (used by edge functions + offer RPCs): subscription or owner grant, whichever is higher
create or replace function public.current_plan(uid uuid) returns text
language sql stable security definer set search_path = public as $$
  with s as (
    select coalesce(
      (select plan from public.subscriptions where user_id = uid and status = 'active' and (current_period_end is null or current_period_end > now())),
      'free') as p
  ), g as (select public.active_tier_grant(uid) as p)
  select case when g.p is not null and public.plan_rank(g.p) > public.plan_rank(s.p) then g.p else s.p end from s, g;
$$;

-- owner: give a tier for N days (1..366). Any earlier active grant of that user is closed first.
create or replace function public.owner_grant_tier(p_user uuid, p_tier text default 'platinum', p_days int default 30) returns jsonb
language plpgsql security definer set search_path = public as $$
declare em text; row public.tier_grants;
begin
  if not public.is_owner() then return jsonb_build_object('ok', false, 'reason', 'forbidden'); end if;
  if p_tier not in ('pro', 'gold', 'platinum') then return jsonb_build_object('ok', false, 'reason', 'bad_tier'); end if;
  if p_days is null or p_days < 1 or p_days > 366 then return jsonb_build_object('ok', false, 'reason', 'bad_days'); end if;
  select email into em from auth.users where id = p_user;
  if not found then return jsonb_build_object('ok', false, 'reason', 'no_user'); end if;
  update public.tier_grants set revoked_at = now() where user_id = p_user and revoked_at is null and expires_at > now();
  insert into public.tier_grants (user_id, email, tier, starts_at, expires_at, granted_by)
  values (p_user, em, p_tier, now(), now() + make_interval(days => p_days), auth.uid())
  returning * into row;
  return jsonb_build_object('ok', true, 'id', row.id, 'tier', row.tier, 'expires_at', row.expires_at);
end $$;
revoke all on function public.owner_grant_tier(uuid, text, int) from public, anon;
grant execute on function public.owner_grant_tier(uuid, text, int) to authenticated;

-- owner: take it back now
create or replace function public.owner_revoke_tier(p_user uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if not public.is_owner() then return jsonb_build_object('ok', false, 'reason', 'forbidden'); end if;
  update public.tier_grants set revoked_at = now() where user_id = p_user and revoked_at is null and expires_at > now();
  get diagnostics n = row_count;
  return jsonb_build_object('ok', true, 'revoked', n);
end $$;
revoke all on function public.owner_revoke_tier(uuid) from public, anon;
grant execute on function public.owner_revoke_tier(uuid) to authenticated;

-- owner: every active grant (for the Site stats list)
create or replace function public.owner_tier_grants() returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_owner() then return jsonb_build_object('ok', false, 'reason', 'forbidden'); end if;
  return jsonb_build_object('ok', true, 'grants', coalesce((
    select jsonb_agg(jsonb_build_object('user_id', user_id::text, 'tier', tier, 'starts_at', starts_at, 'expires_at', expires_at) order by expires_at)
    from public.tier_grants where revoked_at is null and expires_at > now()
  ), '[]'::jsonb));
end $$;
revoke all on function public.owner_tier_grants() from public, anon;
grant execute on function public.owner_tier_grants() to authenticated;

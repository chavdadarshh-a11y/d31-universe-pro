-- v4.6 (t204u/t205u): every NEW account gets 14 days of full access (Platinum tier), starting at signup.
-- Tied to the account on the server (user_trials, one row per user = once per account), so reinstalling
-- or clearing the phone can never restart it. Reuses the existing trial tables (0007) and current_plan().
-- Keep the length in sync with supabase/functions/_shared/pricing.json → trial.days.

-- 1) start_trial(): 14 days (still once per user; never replaces an active paid plan or grant)
create or replace function public.start_trial() returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); started timestamptz := now(); trial_days int := 14;
begin
  if uid is null then return jsonb_build_object('ok', false, 'reason', 'not_signed_in'); end if;
  if exists (select 1 from public.user_trials where user_id = uid) then
    return jsonb_build_object('ok', false, 'reason', 'already_used');
  end if;
  if public.current_plan(uid) <> 'free' then return jsonb_build_object('ok', false, 'reason', 'already_member'); end if;
  insert into public.user_trials (user_id, plan, started_at, ends_at) values (uid, 'platinum', started, started + make_interval(days => trial_days));
  insert into public.subscriptions (user_id, plan, status, source, current_period_end, updated_at)
  values (uid, 'platinum', 'active', 'trial', started + make_interval(days => trial_days), now())
  on conflict (user_id) do update set plan = 'platinum', status = 'active', source = 'trial', current_period_end = started + make_interval(days => trial_days), updated_at = now();
  return jsonb_build_object('ok', true, 'started_at', started);
end $$;
revoke all on function public.start_trial() from public, anon;
grant execute on function public.start_trial() to authenticated;

-- 2) start the trial AT SIGNUP (auth.users insert), so the 14 days count from account creation
create or replace function public.trial_on_signup() returns trigger
language plpgsql security definer set search_path = public as $$
declare trial_days int := 14;
begin
  insert into public.user_trials (user_id, plan, started_at, ends_at)
  values (new.id, 'platinum', now(), now() + make_interval(days => trial_days))
  on conflict (user_id) do nothing;
  insert into public.subscriptions (user_id, plan, status, source, current_period_end, updated_at)
  values (new.id, 'platinum', 'active', 'trial', now() + make_interval(days => trial_days), now())
  on conflict (user_id) do nothing;
  return new;
exception when others then
  return new; -- never block a signup because of the trial
end $$;
revoke all on function public.trial_on_signup() from public, anon, authenticated;

drop trigger if exists on_auth_user_trial on auth.users;
create trigger on_auth_user_trial after insert on auth.users
  for each row execute function public.trial_on_signup();

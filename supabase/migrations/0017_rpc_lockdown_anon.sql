-- rpc-lockdown.sql — 2027-01-02 — D31.UNIVERSE backend fix (Job 3)
-- Revoke anon/PUBLIC EXECUTE on SECURITY DEFINER functions that Guest Mode never calls.
-- Checked before writing: frontend src/ + live bundles (github.io and d31universe.com), edge functions,
-- pg_policies, pg_trigger, CHECK constraints. See REPORT notes.
-- KEPT for anon on purpose:
--   founding_claimed_count()  -> called by guests on Home (OfferBanner) and Membership
--   launch_spots_left()       -> granted to anon by design (0002); not called by current bundle, postponed to be safe
--   search_d31_posts(text)    -> Knowledge search (guest), SECURITY INVOKER
--   post_pass_ids_valid(...)  -> used by CHECK constraint user_post_passes_ids_ok
--   is_owner()                -> already not executable by anon (0010)
begin;

revoke execute on function public.attach_referral(text,text) from public, anon;
grant execute on function public.attach_referral(text,text) to authenticated, service_role;
revoke execute on function public.claim_launch_offer() from public, anon;
grant execute on function public.claim_launch_offer() to authenticated, service_role;
revoke execute on function public.claim_post_pass_slot(integer) from public, anon;
grant execute on function public.claim_post_pass_slot(integer) to authenticated, service_role;
revoke execute on function public.current_plan(uuid) from public, anon;
grant execute on function public.current_plan(uuid) to authenticated, service_role;
revoke execute on function public.handle_new_user() from public, anon;
grant execute on function public.handle_new_user() to authenticated, service_role;
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated, service_role;
revoke execute on function public.is_founding_member(uuid) from public, anon;
grant execute on function public.is_founding_member(uuid) to authenticated, service_role;
revoke execute on function public.my_referral_code() from public, anon;
grant execute on function public.my_referral_code() to authenticated, service_role;
revoke execute on function public.my_referral_stats() from public, anon;
grant execute on function public.my_referral_stats() to authenticated, service_role;
revoke execute on function public.register_device(text) from public, anon;
grant execute on function public.register_device(text) to authenticated, service_role;
revoke execute on function public.unlock_portal_post(integer,text) from public, anon;
grant execute on function public.unlock_portal_post(integer,text) to authenticated, service_role;
revoke execute on function public.wallet_balance(uuid) from public, anon;
grant execute on function public.wallet_balance(uuid) to authenticated, service_role;

-- Pin search_path (both functions only use pg_catalog built-ins + public.d31_posts)
alter function public.search_d31_posts(text) set search_path = public, pg_temp;
alter function public.post_pass_ids_valid(integer[], text) set search_path = public, pg_temp;

commit;

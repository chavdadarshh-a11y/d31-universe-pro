-- rpc-rollback.sql — restores the grants and search_path exactly as they were before rpc-lockdown.sql
-- Snapshot taken 2027-01-02 from pg_proc.proacl / proconfig.
-- Before: every function below had proacl {=X/postgres,postgres=X/postgres,anon=X/postgres,authenticated=X/postgres,service_role=X/postgres}
-- search_d31_posts(text) and post_pass_ids_valid(integer[], text) had proconfig NULL (no search_path set).
begin;

grant execute on function public.attach_referral(text,text) to public, anon, authenticated, service_role;
grant execute on function public.claim_launch_offer() to public, anon, authenticated, service_role;
grant execute on function public.claim_post_pass_slot(integer) to public, anon, authenticated, service_role;
grant execute on function public.current_plan(uuid) to public, anon, authenticated, service_role;
grant execute on function public.handle_new_user() to public, anon, authenticated, service_role;
grant execute on function public.is_admin() to public, anon, authenticated, service_role;
grant execute on function public.is_founding_member(uuid) to public, anon, authenticated, service_role;
grant execute on function public.my_referral_code() to public, anon, authenticated, service_role;
grant execute on function public.my_referral_stats() to public, anon, authenticated, service_role;
grant execute on function public.register_device(text) to public, anon, authenticated, service_role;
grant execute on function public.unlock_portal_post(integer,text) to public, anon, authenticated, service_role;
grant execute on function public.wallet_balance(uuid) to public, anon, authenticated, service_role;

alter function public.search_d31_posts(text) reset search_path;
alter function public.post_pass_ids_valid(integer[], text) reset search_path;

commit;

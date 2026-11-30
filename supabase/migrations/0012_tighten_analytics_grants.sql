-- Insert-only client grants for analytics tables (0010 already enabled RLS with
-- no select/update/delete policies). Default privileges had granted all commands
-- to anon/authenticated; revoke those so the grants match the stated intent.
-- Owner stats stay available only through the security-definer RPC.

revoke all on table public.page_views from public, anon, authenticated;
grant insert on table public.page_views to anon, authenticated;

revoke all on table public.plan_waitlist from public, anon, authenticated;
grant insert on table public.plan_waitlist to anon, authenticated;

revoke all on table public.owner_emails from public, anon, authenticated;

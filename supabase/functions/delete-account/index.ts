/**
 * Supabase Edge Function: delete-account
 * Deletes the signed-in user's progress photos from storage and then the auth user.
 * All app tables reference auth.users(id) ON DELETE CASCADE, so their rows go with it.
 * (Play Store requires an in-app way to delete the account.)
 *
 * 2027-01-02: some tables keep personal data after the auth user is deleted, so they are
 * cleaned BEFORE the auth user is removed:
 *   - page_views:    user_id is ON DELETE SET NULL and the email column would stay -> delete rows
 *                    by user_id AND by the user's email.
 *   - plan_waitlist: same pattern (email + user_id, ON DELETE SET NULL) -> delete rows
 *                    by user_id AND by the user's email.
 *   - analytics_events: user_id is ON DELETE SET NULL, device_hash would stay -> delete rows by user_id.
 * If any cleanup fails, the account is NOT deleted and an error is returned, so a retry is safe.
 */
import { admin, corsHeaders, json, requireUser } from "../_shared/http.ts";

/** Escape LIKE wildcards so an email is matched literally (case-insensitively). */
function likeLiteral(s: string) {
  return s.replace(/[\\%_]/g, (c) => "\\" + c);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const user = await requireUser(req);
    if (!user) return json({ error: "Not signed in" }, 401);
    const db = admin();
    const email = user.email?.trim() || null;

    // page_views: rows tied to this user by id, then rows tied by email (e.g. id already null).
    {
      const { error } = await db.from("page_views").delete().eq("user_id", user.id);
      if (error) return json({ error: "cleanup_failed: page_views" }, 500);
      if (email) {
        const { error: e2 } = await db.from("page_views").delete().ilike("email", likeLiteral(email));
        if (e2) return json({ error: "cleanup_failed: page_views" }, 500);
      }
    }
    // plan_waitlist: the user's waitlist sign-ups (email is personal data).
    {
      const { error } = await db.from("plan_waitlist").delete().eq("user_id", user.id);
      if (error) return json({ error: "cleanup_failed: plan_waitlist" }, 500);
      if (email) {
        const { error: e2 } = await db.from("plan_waitlist").delete().ilike("email", likeLiteral(email));
        if (e2) return json({ error: "cleanup_failed: plan_waitlist" }, 500);
      }
    }
    // analytics_events: the user's product events (device hash).
    {
      const { error } = await db.from("analytics_events").delete().eq("user_id", user.id);
      if (error) return json({ error: "cleanup_failed: analytics_events" }, 500);
    }

    const { data: files } = await db.storage.from("progress-photos").list(user.id, { limit: 1000 });
    if (files?.length) await db.storage.from("progress-photos").remove(files.map((f) => `${user.id}/${f.name}`));
    const { error } = await db.auth.admin.deleteUser(user.id);
    if (error) return json({ error: error.message }, 500);
    return json({ ok: true });
  } catch (e) {
    return json({ error: e instanceof Error ? e.message : String(e) }, 500);
  }
});

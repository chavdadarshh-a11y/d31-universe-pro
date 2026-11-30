/**
 * Supabase Edge Function: ai-coach
 * D31 coach chat + "next session" suggestion. Gemini key stays server-side (GEMINI_API_KEY secret).
 *
 * POST { mode: "chat", messages: [{ role: "user"|"coach", text }], lang?, context? }
 *   → { reply, replyLang, remaining }
 * POST { mode: "next", log, profile?, lang?, note? }
 *   → { reply, sections: { FOCUS, SESSION, PROGRESSION, WHY, CONFIDENCE }, replyLang, remaining }
 * Requires a signed-in user. Daily limit per plan; usage rows go to form_analyses with model "coach:<mode>"
 * (no message text is stored).
 */
import { admin, corsHeaders, json, requireUser } from "../_shared/http.ts";
import { AiNotConfigured, geminiText } from "../_shared/gemini.ts";
import { buildChatPrompt, buildNextSessionPrompt, NEXT_HEADERS, parseHeaders, type AppLang, type ChatMsg } from "../_shared/coachPrompts.ts";

const DAILY: Record<string, number> = { free: 15, pro: 60, gold: 80, platinum: 100, premium: 100, coaching: 100 };

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const user = await requireUser(req);
    if (!user) return json({ error: "Please sign in to chat with the AI coach." }, 401);
    const body = (await req.json().catch(() => ({}))) as { mode?: string; messages?: ChatMsg[]; lang?: string; context?: string; log?: string; profile?: string; note?: string };
    const mode = body.mode === "next" ? "next" : body.mode === "chat" ? "chat" : null;
    if (!mode) return json({ error: "Unknown mode." }, 400);
    const lang: AppLang = body.lang === "hi" || body.lang === "gu" ? body.lang : "en";

    const db = admin();
    const { data: planRow } = await db.rpc("current_plan", { uid: user.id });
    const plan = (planRow as string) ?? "free";
    const limit = DAILY[plan] ?? DAILY.free;
    const dayStart = new Date(new Date().toISOString().slice(0, 10) + "T00:00:00Z").toISOString();
    const { count } = await db.from("form_analyses").select("id", { count: "exact", head: true }).eq("user_id", user.id).like("model", "coach:%").gte("created_at", dayStart);
    const used = count ?? 0;
    if (used >= limit) return json({ error: `Daily AI coach limit reached (${limit}). It resets tomorrow.`, remaining: 0 }, 429);

    let reply = "", model = "", replyLang = "english";
    let sections: Record<string, string> | undefined;
    if (mode === "chat") {
      const p = buildChatPrompt({ messages: body.messages ?? [], appLang: lang, context: body.context });
      if (!p.turns.length || p.turns[p.turns.length - 1].role !== "user") return json({ error: "Type a question first." }, 400);
      const r = await geminiText({ system: p.system, turns: p.turns.map((t) => ({ role: t.role === "coach" ? "model" : "user", text: t.text })), temperature: 0.6, maxTokens: 600 });
      reply = r.text; model = r.model; replyLang = p.replyLang;
    } else {
      if (!body.log || !body.log.trim()) return json({ error: "Log at least one workout first." }, 400);
      const p = buildNextSessionPrompt({ log: body.log, profile: body.profile, appLang: lang, note: body.note });
      const r = await geminiText({ system: p.system, turns: [{ role: "user", text: p.user }], temperature: 0.4, maxTokens: 700 });
      reply = r.text; model = r.model; replyLang = p.replyLang;
      sections = parseHeaders(reply, NEXT_HEADERS).sections as Record<string, string>;
    }
    if (!reply.trim()) return json({ error: "The AI returned an empty answer. Try again." }, 502);

    await db.from("form_analyses").insert({ user_id: user.id, exercise_id: null, prompt: null, result: "(coach)", model: `coach:${mode}:${model}` });
    return json({ reply, sections, replyLang, remaining: Math.max(0, limit - used - 1) });
  } catch (err) {
    if (err instanceof AiNotConfigured) return json({ error: err.message, code: "ai_not_configured" }, 503);
    const message = err instanceof Error ? err.message : String(err);
    console.error("[ai-coach]", message);
    return json({ error: "AI coach had a problem. Please try again." }, 500);
  }
});

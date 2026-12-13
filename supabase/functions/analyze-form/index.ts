/**
 * Edge Function: analyze-form — Visual Movement Analysis v2, Step 1.
 * Body: { image (base64 JPEG/PNG/WebP, ~1024 px), mimeType, lang, angles?{name:deg}, exerciseHint?, view?, exerciseId? }
 * Returns strict JSON (sanitizeAnalysis): exercise, ✅ appreciation / ⚠️ warnings + fixes, ESTIMATED 0–100 load per muscle
 * (the app's 29 anatomy.json ids), EN/HI/GU in one reply. Counts against the SAME monthly analyses quota as analyze-media
 * (PLAN_ANALYSES, form_analyses rows). Never quotes an accuracy percentage.
 *
 * Deploy:  supabase functions deploy analyze-form      (GEMINI_API_KEY already set)
 * Optional: supabase secrets set GEMINI_VISION_MODEL=gemini-3.5-flash-lite
 */
import { admin, json, corsHeaders, PLAN_ANALYSES, requireUser } from "../_shared/http.ts";
import { AiNotConfigured, geminiRaw } from "../_shared/gemini.ts";
import { ANALYSIS_SCHEMA, approxBytes, buildAnalyzePrompt, LANGS3, MAX_IMAGE_BYTES, sanitizeAnalysis, stripDataUrl, VISION_MODEL_DEFAULT, VISION_MODEL_FALLBACKS } from "../_shared/formV2.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const user = await requireUser(req);
    if (!user) return json({ error: "Please sign in to run the AI form verdict.", code: "auth" }, 401);
    const body = (await req.json().catch(() => null)) as { image?: string; mimeType?: string; lang?: string; angles?: Record<string, unknown>; exerciseHint?: string; view?: string; exerciseId?: string } | null;
    if (!body) return json({ error: "Send JSON." }, 400);
    const image = stripDataUrl(body.image);
    const mimeType = /^image\/(jpeg|png|webp)$/.test(body.mimeType ?? "") ? body.mimeType! : "image/jpeg";
    if (!image) return json({ error: "Add a photo." }, 400);
    if (approxBytes(image) > MAX_IMAGE_BYTES) return json({ error: "Photo too large. Resize to about 1024 px." }, 413);
    const lang = (LANGS3 as readonly string[]).includes(body.lang ?? "") ? body.lang! : "en";
    const angles: Record<string, number> = {};
    for (const [k, v] of Object.entries(body.angles ?? {}).slice(0, 14)) {
      const n = Number(v);
      if (/^[a-zA-Z_]{1,24}$/.test(k) && Number.isFinite(n) && n >= -180 && n <= 360) angles[k] = n;
    }

    // quota: same monthly analyses budget as analyze-media
    const db = admin();
    const { data: planRow } = await db.rpc("current_plan", { uid: user.id });
    const plan = (planRow as string) ?? "free";
    const limit = PLAN_ANALYSES[plan] ?? PLAN_ANALYSES.free ?? 3;
    const monthStart = new Date(Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), 1)).toISOString();
    const { count } = await db.from("form_analyses").select("id", { count: "exact", head: true }).eq("user_id", user.id).not("model", "like", "coach:%").not("model", "like", "anatomy:%").gte("created_at", monthStart);
    const used = count ?? 0;
    if (used >= limit) return json({ error: "Monthly limit reached (" + limit + " on " + plan + ").", code: "limit", remaining: 0, limit }, 402);

    const prompt = buildAnalyzePrompt({ angles, lang, exerciseHint: body.exerciseHint, view: body.view });
    const models = [...new Set([(Deno.env.get("GEMINI_VISION_MODEL") ?? "").trim() || VISION_MODEL_DEFAULT, ...VISION_MODEL_FALLBACKS])];
    let res: Awaited<ReturnType<typeof geminiRaw>> | null = null
    let model = models[0]
    for (const m of models) {
      model = m
      try {
        res = await geminiRaw(m, {
          contents: [{ role: "user", parts: [{ inlineData: { mimeType, data: image } }, { text: prompt }] }],
          generationConfig: { temperature: 0.3, maxOutputTokens: 16384, responseMimeType: "application/json", responseSchema: ANALYSIS_SCHEMA },
        }, 60000);
        break
      } catch (e) {
        console.error("[analyze-form] model " + m + ": " + (e as Error).message)
        if (!/\(404\)|not found|not supported/i.test((e as Error).message) || m === models[models.length - 1]) throw e
      }
    }
    if (!res) throw new Error("AI request failed.")
    const text = (res.candidates?.[0]?.content?.parts ?? []).map((p) => p.text ?? "").join("").trim();
    let parsed: unknown;
    try { parsed = JSON.parse(text); } catch { return json({ error: "The AI returned an unreadable answer. Try a clearer, well-lit photo.", code: "bad_json" }, 502); }
    const analysis = sanitizeAnalysis(parsed);
    await db.from("form_analyses").insert({ user_id: user.id, exercise_id: body.exerciseId ?? null, prompt: "v2 form verdict", result: JSON.stringify(analysis), model: "v2:" + model });
    return json({ analysis, remaining: Math.max(0, limit - used - 1), limit, model });
  } catch (err) {
    if (err instanceof AiNotConfigured) return json({ error: err.message, code: "ai_not_configured" }, 503);
    const e = err as Error & { status?: number };
    console.error("[analyze-form]", e.message);
    return json({ error: e.message || "Server error." }, e.status ?? 500);
  }
});

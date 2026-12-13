/**
 * Edge Function: render-anatomy — Visual Movement Analysis v2, Step 2 (AI muscle-fibre illustration).
 * Body: { image, mimeType, exerciseName?, view?, muscles: { primary|secondary|stabilizer: [{ id, load?, name? }] } }
 * The AI draws NO text (buildAnatomyPrompt) — the app adds every label, angle and the "AI illustration" tag itself.
 * Quota: PLAN_POSTERS per month (pricing.json → anatomyPosters; PROPOSAL Free 1 / Pro 5 / Gold 15 / Platinum 40).
 *
 * Deploy:  supabase functions deploy render-anatomy
 * Optional: supabase secrets set GEMINI_IMAGE_MODEL=gemini-3.1-flash-image   (fallbacks: IMAGE_MODEL_FALLBACKS on 404)
 */
import { admin, json, corsHeaders, PLAN_POSTERS, requireUser } from "../_shared/http.ts";
import { AiNotConfigured, geminiRaw } from "../_shared/gemini.ts";
import { approxBytes, buildAnatomyPrompt, IMAGE_MODEL_DEFAULT, IMAGE_MODEL_FALLBACKS, MAX_IMAGE_BYTES, MUSCLE_IDS, stripDataUrl, stripPct, type RenderMuscle } from "../_shared/formV2.ts";

const IDS = new Set<string>(MUSCLE_IDS);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const user = await requireUser(req);
    if (!user) return json({ error: "Please sign in to create the AI muscle illustration.", code: "auth" }, 401);
    const body = (await req.json().catch(() => null)) as { image?: string; mimeType?: string; aspect?: number; exerciseName?: string; view?: string; muscles?: Record<string, RenderMuscle[]> } | null;
    if (!body) return json({ error: "Send JSON." }, 400);
    const image = stripDataUrl(body.image);
    const mimeType = /^image\/(jpeg|png|webp)$/.test(body.mimeType ?? "") ? body.mimeType! : "image/jpeg";
    if (!image) return json({ error: "Add a photo." }, 400);
    if (approxBytes(image) > MAX_IMAGE_BYTES) return json({ error: "Photo too large. Resize to about 1024 px." }, 413);
    const pick = (a: unknown): RenderMuscle[] => (Array.isArray(a) ? a : []).filter((m) => IDS.has(String(m?.id))).slice(0, 6).map((m) => ({ id: String(m.id), name: m.name }));
    const mu = body.muscles ?? {};
    const muscles = { primary: pick(mu.primary), secondary: pick(mu.secondary), stabilizer: pick(mu.stabilizer) };
    if (!muscles.primary.length && !muscles.secondary.length) return json({ error: "Run the AI form verdict first (Step 1).", code: "need_step1" }, 400);

    const db = admin();
    const { data: planRow } = await db.rpc("current_plan", { uid: user.id });
    const plan = (planRow as string) ?? "free";
    const limit = PLAN_POSTERS[plan] ?? PLAN_POSTERS.free ?? 1;
    const monthStart = new Date(Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), 1)).toISOString();
    const { count } = await db.from("form_analyses").select("id", { count: "exact", head: true }).eq("user_id", user.id).like("model", "anatomy:%").gte("created_at", monthStart);
    const used = count ?? 0;
    if (used >= limit) return json({ error: "AI illustration limit reached (" + limit + "/month on " + plan + ").", code: "limit", remaining: 0, limit }, 402);

    const prompt = buildAnatomyPrompt({ exerciseName: stripPct(String(body.exerciseName ?? "").slice(0, 80)), view: String(body.view ?? "").slice(0, 20), muscles });
    // keep the photo's own shape: nearest aspect ratio the image model supports
    const ar = Number(body.aspect) > 0.2 && Number(body.aspect) < 5 ? Number(body.aspect) : 0
    const RATIOS: [string, number][] = [["1:1", 1], ["2:3", 2 / 3], ["3:2", 1.5], ["3:4", 0.75], ["4:3", 4 / 3], ["4:5", 0.8], ["5:4", 1.25], ["9:16", 9 / 16], ["16:9", 16 / 9]];
    const aspectRatio = ar ? RATIOS.reduce((b, r) => (Math.abs(Math.log(r[1] / ar)) < Math.abs(Math.log(b[1] / ar)) ? r : b))[0] : undefined
    const models = [...new Set([(Deno.env.get("GEMINI_IMAGE_MODEL") ?? "").trim() || IMAGE_MODEL_DEFAULT, ...IMAGE_MODEL_FALLBACKS])];
    let res: Awaited<ReturnType<typeof geminiRaw>> | null = null
    let model = models[0]
    let lastErr: (Error & { status?: number }) | null = null
    for (const m of models) {
      model = m
      const cfg = (withImg: boolean) => ({ responseModalities: ["TEXT", "IMAGE"], temperature: 0.5, ...(withImg ? { imageConfig: { ...(aspectRatio ? { aspectRatio } : {}), imageSize: "2K" } } : {}) })
      try {
        try {
          res = await geminiRaw(m, { contents: [{ role: "user", parts: [{ inlineData: { mimeType, data: image } }, { text: prompt }] }], generationConfig: cfg(true) }, 110000);
        } catch (e) {
          // an older image model may not accept imageConfig / 2K → same model once without it
          if (!/\(400\)/.test((e as Error).message)) throw e
          res = await geminiRaw(m, { contents: [{ role: "user", parts: [{ inlineData: { mimeType, data: image } }, { text: prompt }] }], generationConfig: cfg(false) }, 110000);
        }
        break
      } catch (e) {
        lastErr = e as Error & { status?: number }
        console.error("[render-anatomy] model " + m + ": " + lastErr.message)
        // a missing / unsupported model id or a per-model quota (429) moves on to the next model; timeouts etc. stop here
        if (!/\((404|400|429)\)|not found|not supported|quota/i.test(lastErr.message)) throw lastErr
      }
    }
    if (!res) {
      if (lastErr && /\(429\)|quota/i.test(lastErr.message)) return json({ error: "AI image quota is not available on the Gemini key right now.", code: "ai_quota" }, 429);
      throw lastErr ?? new Error("AI request failed.");
    }
    const img = (res.candidates?.[0]?.content?.parts ?? []).find((p) => p.inlineData?.data)?.inlineData;
    // nothing drawn → nothing counted (the row is only written on success)
    if (!img?.data) return json({ error: "The AI could not draw this photo. Try a clearer full-body photo.", code: "no_image" }, 422);
    await db.from("form_analyses").insert({ user_id: user.id, exercise_id: null, prompt: "v2 anatomy render", result: "image", model: "anatomy:" + model });
    return json({ image: img.data, mimeType: img.mimeType || "image/png", remaining: Math.max(0, limit - used - 1), limit, model, label: "AI illustration" });
  } catch (err) {
    if (err instanceof AiNotConfigured) return json({ error: err.message, code: "ai_not_configured" }, 503);
    const e = err as Error & { status?: number };
    console.error("[render-anatomy]", e.message);
    return json({ error: e.message || "Server error." }, e.status ?? 500);
  }
});

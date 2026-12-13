/** Minimal Gemini REST call (generateContent). GEMINI_API_KEY stays in Edge Function secrets — never in the browser. */
export class AiNotConfigured extends Error {}

export type GeminiTurn = { role: "user" | "model"; text?: string; inline?: { data: string; mimeType: string } };

export async function geminiText(opts: { system: string; turns: GeminiTurn[]; temperature?: number; maxTokens?: number }): Promise<{ text: string; model: string }> {
  const key = Deno.env.get("GEMINI_API_KEY");
  if (!key) throw new AiNotConfigured("AI coach is not switched on yet.");
  const model = (Deno.env.get("GEMINI_MODEL") ?? "").trim() || "gemini-3.5-flash-lite";
  const base = Deno.env.get("GEMINI_BASE_URL") || "https://generativelanguage.googleapis.com";
  const contents = opts.turns.map((t) => ({ role: t.role, parts: [t.inline ? { inlineData: t.inline } : { text: t.text ?? "" }] }));
  const res = await fetch(`${base}/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: opts.system }] },
      contents,
      generationConfig: { temperature: opts.temperature ?? 0.6, maxOutputTokens: opts.maxTokens ?? 700, thinkingConfig: { thinkingBudget: 0 } },
    }),
  });
  const body = await res.json().catch(() => ({})) as { candidates?: { content?: { parts?: { text?: string }[] } }[]; error?: { message?: string } };
  if (!res.ok) throw new Error(`AI service error (${res.status})${body.error?.message ? ": " + body.error.message.slice(0, 160) : ""}`);
  const text = (body.candidates?.[0]?.content?.parts ?? []).map((p) => p.text ?? "").join("").trim();
  return { text, model };
}

/** Raw generateContent call (structured JSON / image output). Same key + base URL as geminiText; one retry on 429/5xx/timeout. */
export type GeminiRaw = { candidates?: { content?: { parts?: { text?: string; inlineData?: { data?: string; mimeType?: string } }[] } }[] };
export async function geminiRaw(model: string, body: unknown, timeoutMs = 45000): Promise<GeminiRaw> {
  const key = Deno.env.get("GEMINI_API_KEY");
  if (!key) throw new AiNotConfigured("AI is not switched on yet.");
  const base = Deno.env.get("GEMINI_BASE_URL") || "https://generativelanguage.googleapis.com";
  let last: Error & { status?: number } = new Error("AI request failed.");
  for (let attempt = 0; attempt < 2; attempt++) {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), timeoutMs);
    try {
      const res = await fetch(`${base}/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
        method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key }, body: JSON.stringify(body), signal: ctl.signal,
      });
      const j = await res.json().catch(() => ({})) as GeminiRaw & { error?: { message?: string } };
      if (res.ok) return j;
      last = Object.assign(new Error("AI service error (" + res.status + ")" + (j.error?.message ? ": " + j.error.message.slice(0, 160) : "")), { status: res.status === 429 ? 429 : 502 });
      if (res.status !== 429 && res.status < 500) break;
    } catch (e) {
      last = Object.assign(new Error((e as Error).name === "AbortError" ? "AI took too long. Try again." : "AI request failed."), { status: 504 });
    } finally { clearTimeout(timer); }
    await new Promise((r) => setTimeout(r, 600));
  }
  throw last;
}

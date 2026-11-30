/** Minimal Gemini REST call (generateContent). GEMINI_API_KEY stays in Edge Function secrets — never in the browser. */
export class AiNotConfigured extends Error {}

export type GeminiTurn = { role: "user" | "model"; text?: string; inline?: { data: string; mimeType: string } };

export async function geminiText(opts: { system: string; turns: GeminiTurn[]; temperature?: number; maxTokens?: number }): Promise<{ text: string; model: string }> {
  const key = Deno.env.get("GEMINI_API_KEY");
  if (!key) throw new AiNotConfigured("AI coach is not switched on yet.");
  const model = Deno.env.get("GEMINI_MODEL") || "gemini-2.5-flash";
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

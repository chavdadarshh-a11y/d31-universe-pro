/**
 * D31 AI coach — prompt builders shared by the ai-coach and analyze-media Edge Functions.
 * Pure TypeScript (no Deno / npm imports) so `npm test` can run it in Node too.
 */

export type AppLang = "en" | "hi" | "gu";
export type ReplyLang = "english" | "hinglish" | "hindi" | "gujarati";

const HINGLISH = /\b(hai|hain|kya|kaise|kaisa|kyu|kyun|kyon|nahi|nahin|mera|meri|mujhe|muje|karu|karun|karna|karo|kar|bhai|yaar|kitna|kitne|kab|abhi|aur|ya|toh|to|bata|batao|dard|ho|raha|rahi|gaya|lagta|chahiye|sahi|galat|accha|acha|thik|theek|ke|ki|ka|se|mein|me|par)\b/gi;

/** Which language/script the reply should use, from the user's own words (falls back to the app language). */
export function detectReplyLang(text: string, appLang: AppLang = "en"): ReplyLang {
  const t = (text ?? "").trim();
  if (/[\u0A80-\u0AFF]/.test(t)) return "gujarati";
  if (/[\u0900-\u097F]/.test(t)) return "hindi";
  if (/[a-z]/i.test(t)) {
    const words = t.split(/\s+/).filter(Boolean).length || 1;
    const hits = (t.match(HINGLISH) ?? []).length;
    if (hits >= 2 && hits / words >= 0.2) return "hinglish";
    if (hits >= 1 && words <= 3) return "hinglish";
    return "english";
  }
  return appLang === "hi" ? "hindi" : appLang === "gu" ? "gujarati" : "english";
}

export function langRule(l: ReplyLang): string {
  switch (l) {
    case "hinglish": return "Reply in Hinglish: Hindi words written in English (Latin) letters, the way the user wrote, e.g. \"Bhai, knees ko toes ki direction mein push karo.\" Do not switch to Devanagari.";
    case "hindi": return "Reply in Hindi (Devanagari script). Keep exercise names in English.";
    case "gujarati": return "Reply in Gujarati (Gujarati script). Keep exercise names in English.";
    default: return "Reply in simple English.";
  }
}

export const COACH_VOICE =
  "You are the D31 Coach from D31.UNIVERSE by Darshan Chavda. Voice: practical, direct, warm, no hype, no sugarcoating. " +
  "Short sentences an everyday gym-goer understands. Give 1-3 concrete actions (sets, reps, tempo, a cue), not theory. " +
  "Never diagnose injuries or medical conditions and never prescribe medicine; for sharp pain, numbness, swelling or pain that lasts, tell them to stop that movement and see a doctor or physiotherapist. " +
  "Never invent numbers, measurements, history or research you were not given. If you do not know, say so. " +
  "Do not mention prices, plans or payments. Do not claim to be human.";

export type ChatMsg = { role: "user" | "coach"; text: string };

/** System + conversation for the coach chat. Only the last 10 turns are kept, each capped. */
export function buildChatPrompt(opts: { messages: ChatMsg[]; appLang?: AppLang; context?: string }): { system: string; turns: ChatMsg[]; replyLang: ReplyLang } {
  const turns = (opts.messages ?? []).filter((m) => m && typeof m.text === "string" && m.text.trim()).slice(-10)
    .map((m) => ({ role: m.role === "coach" ? "coach" as const : "user" as const, text: m.text.trim().slice(0, 1500) }));
  const lastUser = [...turns].reverse().find((m) => m.role === "user")?.text ?? "";
  const replyLang = detectReplyLang(lastUser, opts.appLang ?? "en");
  const system = [
    COACH_VOICE,
    langRule(replyLang),
    "Match the user's language on every turn: if they switch language, switch with them.",
    "Keep answers under 120 words unless they ask for a full plan. Use short bullets for steps.",
    opts.context ? `What the app knows about this user (use only if relevant; do not repeat it back):\n${opts.context.slice(0, 1500)}` : "",
  ].filter(Boolean).join("\n");
  return { system, turns, replyLang };
}

export const NEXT_HEADERS = ["FOCUS", "SESSION", "PROGRESSION", "WHY", "CONFIDENCE"] as const;
export type NextHeader = (typeof NEXT_HEADERS)[number];

/** Prompt for "plan my next session" from the user's own logged workouts. */
export function buildNextSessionPrompt(opts: { log: string; profile?: string; appLang?: AppLang; note?: string }): { system: string; user: string; replyLang: ReplyLang } {
  const replyLang = detectReplyLang(opts.note ?? "", opts.appLang ?? "en");
  const system = [
    COACH_VOICE,
    langRule(replyLang),
    "Task: suggest the user's NEXT training session using ONLY their workout log below. Base progression on what they actually did (add 1-2 reps or a small load step when all sets were completed; repeat or deload when reps dropped). Balance muscle groups they have not trained recently. Do not invent past sessions, weights or PRs.",
    "Format EXACTLY with these headers, each on its own line followed by the content:",
    "FOCUS: (one line, e.g. Pull + core)",
    "SESSION: (4-6 bullet lines: exercise — sets × reps @ load or time)",
    "PROGRESSION: (1-2 lines: what to beat versus last time)",
    "WHY: (1-2 lines, referencing their log)",
    "CONFIDENCE: (low, medium or high — low when the log is short or unclear)",
    "Keep the header words in English exactly as written; write the content in the reply language.",
  ].join("\n");
  const user = [
    opts.profile ? `Profile: ${opts.profile.slice(0, 400)}` : "",
    `Workout log (newest first):\n${(opts.log || "(empty)").slice(0, 3000)}`,
    opts.note ? `User note: ${opts.note.slice(0, 300)}` : "",
  ].filter(Boolean).join("\n\n");
  return { system, user, replyLang };
}

/** Extra rules appended to the (unchanged) D31 Core Engine form-check prompt. */
export function formCheckRules(opts: { appLang?: AppLang; userText?: string; isVideo?: boolean; analyst?: boolean }): string {
  const replyLang = detectReplyLang(opts.userText ?? "", opts.appLang ?? "en");
  return [
    langRule(replyLang) + " Keep the header words in English exactly as written.",
    "Use only what is actually visible in the upload. Do not invent joint angles, degrees, weights, rep counts or camera views you cannot see; if the view hides something, say what angle to film next.",
    "Never diagnose injuries or conditions. If something looks risky, say \"stop and get it checked by a physio\".",
    opts.isVideo ? "This is a video: judge the movement across the reps you can see and point to when (early, middle, last reps) a fault appears." : "",
    opts.analyst ? "" : "WHAT'S GOOD = what to keep. FIX THIS = the one or two most important faults. NEXT MOVE = the single next cue to try on the next set.",
    opts.analyst ? "" : "After NEXT MOVE add one more header line: CONFIDENCE: low, medium or high, plus a few words on why (lighting, angle, partial body in frame).",
  ].filter(Boolean).join("\n");
}

export function parseHeaders<H extends string>(text: string, headers: readonly H[]): { sections: Partial<Record<H, string>>; parsed: boolean } {
  const re = new RegExp(`^\\s*(?:[-*•#]+\\s*)?\\**(${headers.map((h) => h.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})\\**\\s*(?::\\s*(.*))?$`, "i");
  const buckets: Record<string, string[]> = {};
  let cur: H | null = null;
  for (const line of (text ?? "").split(/\r?\n/)) {
    const m = line.match(re);
    if (m) {
      cur = headers.find((h) => h.toLowerCase() === m[1].toLowerCase()) ?? null;
      if (cur) { buckets[cur] ??= []; const inl = (m[2] ?? "").replace(/\*\*/g, "").trim(); if (inl) buckets[cur].push(inl); }
      continue;
    }
    if (cur) buckets[cur].push(line);
  }
  const sections: Partial<Record<H, string>> = {};
  let found = 0;
  for (const h of headers) { const b = (buckets[h] ?? []).join("\n").trim(); if (b) { sections[h] = b; found++; } }
  return { sections, parsed: found >= 3 };
}

import { supabase } from './supabase'
import { isLive } from './env'
import { D31_ANALYSIS_HEADERS, parseD31Analysis, type ParsedAnalysis } from './engine/d31CoreEngine'
import type { Exercise } from '../types'

const INLINE_MAX = 20 * 1024 * 1024

export async function fileToBase64(file: File): Promise<string> {
  if (file.size > INLINE_MAX) throw new Error(`${file.name} is ${(file.size / 1048576).toFixed(1)} MB — max 20 MB. Trim or compress the clip.`)
  const bytes = new Uint8Array(await file.arrayBuffer())
  let bin = ''
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return btoa(bin)
}

/** The server has no Gemini key yet (owner has not switched the AI coach on). */
export class AiNotConfiguredError extends Error {}

export type AnalysisResult = ParsedAnalysis & { remaining?: number }

/** AI coach (server-side Gemini). Returns null when the backend is not configured — never fake text. */
export async function runAnalysis(opts: { files: File[]; prompt: string; exercise?: Exercise; lang?: string; format?: 'analyst'; question?: string }): Promise<AnalysisResult | null> {
  const { files, prompt, exercise } = opts
  if (!isLive || !supabase) return null
  const total = files.reduce((n, f) => n + f.size, 0)
  if (total > INLINE_MAX) throw new Error(`Upload is ${(total / 1048576).toFixed(1)} MB in total — keep it under 20 MB for the AI coach (trim the clip or send one file).`)
  const media = await Promise.all(files.map(async (f) => ({ mediaBase64: await fileToBase64(f), mimeType: f.type || 'image/jpeg' })))
  const { data, error } = await supabase.functions.invoke('analyze-media', {
    body: {
      media,
      userPrompt: prompt || 'form check',
      exerciseId: exercise?.id ?? null,
      lang: opts.lang,
      format: opts.format,
      question: opts.question,
      postContent: exercise
        ? { title: exercise.name, core_skill: exercise.name, layer: exercise.layer, summary: exercise.summary, technique: (exercise.steps ?? []).join(' '), coaching: (exercise.cues ?? []).join('; ') }
        : undefined,
    },
  })
  if (error) {
    const { msg, code } = await invokeErrorInfo(error)
    if (code === 'ai_not_configured') throw new AiNotConfiguredError(msg)
    throw new Error(msg)
  }
  const d = data as { analysis?: string; error?: string; remaining?: number }
  if (d.error) throw new Error(d.error)
  if (!d.analysis) throw new Error('Empty analysis')
  return { ...parseD31Analysis(d.analysis), remaining: d.remaining }
}

/** Read { error, code } from a failed supabase.functions.invoke (shared by the AI coach and Analyze v2). */
export async function invokeErrorInfo(error: unknown): Promise<{ msg: string; code: string; status: number }> {
  let msg = error instanceof Error ? error.message : String(error)
  let code = ''
  let status = 0
  try {
    const ctx = (error as { context?: Response }).context
    if (ctx && typeof ctx.json === 'function') { status = ctx.status ?? 0; const j = (await ctx.json()) as { error?: string; code?: string }; msg = j.error ?? msg; code = j.code ?? '' }
  } catch {
    /* keep message */
  }
  return { msg, code, status }
}

export const HEADER_KEYS = {
  'WHAT I SEE': 'h_WHAT_I_SEE',
  'QUICK VERDICT': 'h_QUICK_VERDICT',
  "WHAT'S GOOD": 'h_WHATS_GOOD',
  'FIX THIS': 'h_FIX_THIS',
  TECHNIQUE: 'h_TECHNIQUE',
  'NEXT MOVE': 'h_NEXT_MOVE',
  CONFIDENCE: 'h_CONFIDENCE',
} as const satisfies Record<(typeof D31_ANALYSIS_HEADERS)[number], string>

export { D31_ANALYSIS_HEADERS }

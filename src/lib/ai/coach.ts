/**
 * D31 AI coach client: chat + next-session suggestion through the `ai-coach` Supabase Edge Function.
 * The Gemini key never reaches the browser. Returns null when the backend is not configured — never fake text.
 */
import { supabase } from '../supabase'
import { isLive } from '../env'
import type { Lang } from '../../types'

export type CoachMsg = { role: 'user' | 'coach'; text: string }
export const NEXT_HEADERS = ['FOCUS', 'SESSION', 'PROGRESSION', 'WHY', 'CONFIDENCE'] as const
export type NextHeader = (typeof NEXT_HEADERS)[number]
export type CoachReply = { reply: string; sections?: Partial<Record<NextHeader, string>>; remaining?: number; notConfigured?: boolean }

export { buildLogSummary, profileLine } from './coachLog'

const OFF_KEY = 'd31-ai-off'

async function call(body: Record<string, unknown>): Promise<CoachReply | null> {
  if (!isLive || !supabase) return null
  // The AI key is not configured yet (expected state): remember it for 10 minutes so we don't keep hitting the function.
  try { if (Number(sessionStorage.getItem(OFF_KEY) || 0) > Date.now()) return { reply: '', notConfigured: true } } catch { /* ignore */ }
  const { data, error } = await supabase.functions.invoke('ai-coach', { body })
  if (error) {
    let msg = error.message
    let code = ''
    try {
      const ctx = (error as { context?: Response }).context
      if (ctx && typeof ctx.json === 'function') { const j = (await ctx.json()) as { error?: string; code?: string }; msg = j.error ?? msg; code = j.code ?? '' }
    } catch { /* keep message */ }
    if (code === 'ai_not_configured') { try { sessionStorage.setItem(OFF_KEY, String(Date.now() + 600000)) } catch { /* ignore */ } return { reply: '', notConfigured: true } }
    throw new Error(msg)
  }
  const d = data as { reply?: string; sections?: CoachReply['sections']; remaining?: number; error?: string }
  if (d.error) throw new Error(d.error)
  if (!d.reply) throw new Error('Empty reply')
  return { reply: d.reply, sections: d.sections, remaining: d.remaining }
}

export function askCoach(messages: CoachMsg[], lang: Lang, context?: string) {
  return call({ mode: 'chat', messages: messages.slice(-10), lang, context })
}

export function suggestNext(log: string, lang: Lang, profile?: string, note?: string) {
  return call({ mode: 'next', log, lang, profile, note })
}

/** Context handed from a form check to the coach chat (same tab only). */
export const COACH_CTX_KEY = 'd31-coach-ctx'

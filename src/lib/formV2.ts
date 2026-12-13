/** Visual Movement Analysis v2 — calls to the Edge Functions analyze-form (step 1) and render-anatomy (step 2).
 *  Never throws anything but FormV2Error, so the Analyze screen can always show a friendly note (guest, offline, not configured). */
import { supabase } from './supabase'
import { isLive } from './env'
import { invokeErrorInfo } from './analyze'
import { sanitizeAnalysis, type FormV2Analysis, type RenderMuscle, type RoleV2 } from '../../supabase/functions/_shared/formV2.ts'

export type V2Code = 'offline_build' | 'offline' | 'auth' | 'ai_not_configured' | 'ai_quota' | 'limit' | 'error'
export class FormV2Error extends Error {
  code: V2Code
  constructor(code: V2Code, message: string) { super(message); this.code = code }
}

async function call<T>(fn: 'analyze-form' | 'render-anatomy', body: unknown): Promise<T> {
  if (!isLive || !supabase) throw new FormV2Error('offline_build', 'AI not connected')
  if (typeof navigator !== 'undefined' && navigator.onLine === false) throw new FormV2Error('offline', 'offline')
  let res: { data: unknown; error: unknown }
  try { res = await supabase.functions.invoke(fn, { body: body as Record<string, unknown> }) } catch (e) { throw new FormV2Error('error', e instanceof Error ? e.message : String(e)) }
  if (res.error) {
    const { msg, code, status } = await invokeErrorInfo(res.error)
    const c: V2Code = code === 'auth' || status === 401 ? 'auth' : code === 'ai_not_configured' ? 'ai_not_configured' : code === 'ai_quota' || status === 429 ? 'ai_quota' : code === 'limit' || status === 402 ? 'limit' : 'error'
    throw new FormV2Error(c, msg)
  }
  const d = (res.data ?? {}) as T & { error?: string }
  if (d.error) throw new FormV2Error('error', d.error)
  return d
}

export async function requestFormV2(body: { image: string; mimeType: string; lang: string; angles: Record<string, number>; exerciseHint?: string; view?: string; exerciseId?: string }): Promise<{ analysis: FormV2Analysis; remaining?: number }> {
  const d = await call<{ analysis?: unknown; remaining?: number }>('analyze-form', body)
  if (!d.analysis) throw new FormV2Error('error', 'Empty analysis')
  // sanitise again on the client: unknown muscle ids, accuracy % or broken shapes never reach the screen
  return { analysis: sanitizeAnalysis(d.analysis), remaining: d.remaining }
}

export async function requestAnatomyRender(body: { image: string; mimeType: string; aspect?: number; exerciseName?: string; view?: string; muscles: Record<RoleV2, RenderMuscle[]> }): Promise<{ dataUrl: string; remaining?: number; limit?: number; model?: string }> {
  const d = await call<{ image?: string; mimeType?: string; remaining?: number; limit?: number; model?: string }>('render-anatomy', body)
  if (!d.image) throw new FormV2Error('error', 'No image')
  const mt = /^image\/(png|jpeg|webp)$/.test(d.mimeType ?? '') ? d.mimeType : 'image/png'
  return { dataUrl: 'data:' + mt + ';base64,' + d.image, remaining: d.remaining, limit: d.limit, model: d.model }
}

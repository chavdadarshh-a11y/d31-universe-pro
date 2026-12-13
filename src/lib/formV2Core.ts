/**
 * Visual Movement Analysis v2 — pure helpers for the app (no DOM, no network): export sizes, gravity / bar line,
 * AI roles → the existing fitMuscles overlay, AI points → the existing HUD panels. Node-testable (scripts/test-form-v2.ts).
 */
import type { FormV2Analysis, L3, RoleV2 } from '../../supabase/functions/_shared/formV2.ts'

export type ExportFormat = 'story' | 'feed'
/** 9:16 Story and 4:5 Feed — both 1080 px wide (Instagram sizes) */
export const EXPORT_FORMATS: Record<ExportFormat, { w: number; h: number; ratio: string }> = {
  story: { w: 1080, h: 1920, ratio: '9:16' },
  feed: { w: 1080, h: 1350, ratio: '4:5' },
}
export const exportFileName = (format: ExportFormat, exId: string | undefined, id: string) =>
  'd31-' + (exId || 'analysis') + '-' + id.slice(0, 6) + (format === 'feed' ? '-feed-4x5' : '-story-9x16') + '.png'

type P = { x: number; y: number }
/** gravity line = vertical through mid-foot (ankles / heels / toes); bar line = vertical through the hands. Pixel x. */
export function gravityLines(pose: { ok: boolean; W: number; pts: Record<number, P> }): { gravityX: number | null; barX: number | null; aligned: boolean } | null {
  if (!pose.ok) return null
  const avg = (ids: number[]) => { const ps = ids.map((i) => pose.pts[i]).filter(Boolean); return ps.length ? ps.reduce((n, p) => n + p.x, 0) / ps.length : null }
  const gravityX = avg([27, 28, 29, 30, 31, 32])
  const barX = avg([15, 16])
  if (gravityX == null && barX == null) return null
  const aligned = gravityX != null && barX != null && Math.abs(barX - gravityX) <= pose.W * 0.03
  return { gravityX, barX, aligned }
}

export const l3v = (o: L3 | undefined, lang: string) => (o ? (lang === 'hi' ? o.hi : lang === 'gu' ? o.gu : o.en) || o.en : '')

/** AI roles (ids = anatomy.json fine ids) → the role map fitMuscles already draws. Empty AI muscles → null (keep typical roles). */
export function rolesFromV2(v2: FormV2Analysis | undefined): Record<string, RoleV2> | null {
  if (!v2 || !v2.person_visible) return null
  const out: Record<string, RoleV2> = {}
  for (const r of ['primary', 'secondary', 'stabilizer'] as RoleV2[]) for (const m of v2.muscles[r]) if (!out[m.id]) out[m.id] = r
  return Object.keys(out).length ? out : null
}
export function loadsFromV2(v2: FormV2Analysis | undefined): { id: string; role: RoleV2; load: number }[] {
  if (!v2) return []
  return (['primary', 'secondary', 'stabilizer'] as RoleV2[]).flatMap((role) => v2.muscles[role].map((m) => ({ id: m.id, role, load: m.load })))
}
/** measured 2-D angles sent to the AI (rounded degrees only) */
export function anglesForAi(metrics: Record<string, { v: number }>): Record<string, number> {
  const out: Record<string, number> = {}
  for (const [k, m] of Object.entries(metrics).slice(0, 14)) if (/^[a-zA-Z_]{1,24}$/.test(k) && Number.isFinite(m?.v)) out[k] = Math.round(m.v)
  return out
}
/** AI ✅ / ⚠️ points + path cue into the existing HUD panel shape (story + feed posters + on-screen panels) */
export function hudWithV2<H extends { form: { ok: boolean; text: string }[]; path: string[] }>(hud: H, v2: FormV2Analysis | undefined, lang: string): H {
  if (!v2 || !v2.person_visible) return hud
  const form = [
    ...v2.form.warnings.map((w) => ({ ok: false, text: l3v(w.issue, lang) + ' → ' + l3v(w.fix, lang) })),
    ...v2.form.appreciation.map((a) => ({ ok: true, text: l3v(a, lang) })),
  ].slice(0, 4)
  const cue = l3v(v2.movement_path_cue, lang)
  return { ...hud, form: form.length ? form : hud.form, path: cue ? [cue, ...hud.path].slice(0, 3) : hud.path }
}

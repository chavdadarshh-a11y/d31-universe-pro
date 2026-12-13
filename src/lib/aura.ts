/** Aura Signature Workouts helpers: duplicate-safe workout items for the logger (Player keys rows by exId). */
import type { Lang, Level, PlanItem } from '../types'
import { AURA, getFormat, pick, type AuraFormat, type Rx } from '../data/auraWorkouts'

export const AURA_LEVELS: Level[] = ['beginner', 'intermediate', 'advanced']
export const SPELL_MAX = 12

export const rxText = (rx: Rx) => `${rx.sets} × ${rx.target ?? (rx.reps != null ? rx.reps : `${rx.secs}s`)}`

export function rxItem(exId: string, rx: Rx, note?: string): PlanItem {
  return { exId, sets: rx.sets, ...(rx.reps != null ? { reps: rx.reps } : {}), ...(rx.secs != null ? { secs: rx.secs } : {}), rest: rx.rest, ...(rx.target ? { target: rx.target } : {}), ...(note ? { note } : {}) }
}

/** Same exercise twice (e.g. a repeated letter or a repeated breath reset) → ONE row with the sets added up. */
export function mergeItems(items: PlanItem[]): PlanItem[] {
  const out: PlanItem[] = []
  const at = new Map<string, number>()
  for (const it of items) {
    const i = at.get(it.exId)
    if (i == null) { at.set(it.exId, out.length); out.push({ ...it }); continue }
    const o = out[i]
    const notes = [o.note, it.note].filter(Boolean)
    out[i] = { ...o, sets: o.sets + it.sets, ...(notes.length ? { note: [...new Set(notes.join(' · ').split(' · '))].join(' · ') } : {}) }
  }
  return out
}

export type SpellRow = { letter: string; exId: string; count: number; letters: string[] }
/** Letters A–Z only (first SPELL_MAX), grouped by exercise so a repeated letter never duplicates a move. */
export function spellRows(name: string): { letters: string[]; rows: SpellRow[] } {
  const fmt = getFormat('aura-alphabet')
  const letters = (name.toUpperCase().match(/[A-Z]/g) ?? []).slice(0, SPELL_MAX)
  const rows: SpellRow[] = []
  for (const L of letters) {
    const row = fmt?.letters?.find((x) => x.letter === L)
    if (!row) continue
    const r = rows.find((x) => x.exId === row.exId)
    if (r) { r.count++; r.letters.push(L) } else rows.push({ letter: L, exId: row.exId, count: 1, letters: [L] })
  }
  return { letters, rows }
}

export function spellItems(name: string, level: Level): PlanItem[] {
  const fmt = getFormat('aura-alphabet')
  const { letters } = spellRows(name)
  return mergeItems(letters.flatMap((L) => { const row = fmt?.letters?.find((x) => x.letter === L); return row ? [rxItem(row.exId, row.rx[level], L)] : [] }))
}

/** Whole format (blocks) or one tier as logger items for a level. */
export function formatItems(f: AuraFormat, level: Level, lang: Lang, tier?: number): PlanItem[] {
  if (f.blocks) return mergeItems(f.blocks.flatMap((b) => b.steps.map((s) => rxItem(s.exId, s.rx[level], pick(b.title, lang).split(' · ')[0]))))
  const t = f.tiers?.find((x) => x.tier === tier)
  if (t) return mergeItems(t.stations.map((s) => rxItem(s.exId, s.rx[level], pick(AURA.labels.pillar[s.pillar], lang))))
  return []
}

/** Every exercise id the pack can put into a workout. */
export function auraExerciseIds(): string[] {
  const ids = new Set<string>()
  for (const f of AURA.formats) {
    f.blocks?.forEach((b) => b.steps.forEach((s) => ids.add(s.exId)))
    f.letters?.forEach((l) => ids.add(l.exId))
    f.tiers?.forEach((t) => t.stations.forEach((s) => ids.add(s.exId)))
  }
  AURA.moves.forEach((m) => ids.add(m.id))
  return [...ids]
}

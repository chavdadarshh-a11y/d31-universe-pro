import { useMemo } from 'react'
import { useApp } from '../store/app'
import { useT } from '../i18n'
import { Card, Label } from './ui'
import { BodyMap } from './BodyMap'
import { exOf } from '../data/exercises'
import { activeSoreness, bandOf, BAND_COLOR, muscleLoad, type Band } from '../lib/readiness'
import type { MuscleId } from '../types'

/** Fuel → Recovery: Muscle Readiness Heatmap. 72 h of logged sets + tap a muscle to mark soreness. A guide, not medical advice. */
export function ReadinessMap() {
  const t = useT()
  const sessions = useApp((s) => s.sessions)
  const sore = useApp((s) => s.soreness)
  const set = useApp((s) => s.set)
  const toast = useApp((s) => s.showToast)
  const load = useMemo(() => muscleLoad(sessions, (id) => { const e = exOf(id); return { primary: e.primary, secondary: e.secondary } }), [sessions])
  const active = activeSoreness(sore)
  const band = (m: MuscleId): Band => bandOf(load[m] ?? 0, active[m] ?? 0)
  const tap = (m: MuscleId) => {
    const v = ((active[m] ?? 0) + 1) % 3
    set({ soreness: { ...(useApp.getState().soreness ?? {}), [m]: { v, at: new Date().toISOString() } } })
    toast(`${t(`m_${m}`)} · ${v === 0 ? t('rmReady') : `${t('rmSore')} ${v}/2`}`)
  }
  return (
    <Card className="mt-3 p-4" data-testid="readiness-map">
      <Label>{t('rmTitle')}</Label>
      <p className="mt-1 text-[12.5px] leading-snug text-muted">{t('rmSub')}</p>
      <div className="mt-3"><BodyMap primary={[]} secondary={[]} frontLabel={t('front')} backLabel={t('backView')} fillOf={(m) => BAND_COLOR[band(m)]} onMuscle={tap} /></div>
      <div className="mt-3 flex flex-wrap gap-3 text-[12px]">
        {(['ready', 'easy', 'rest'] as const).map((b) => <span key={b} className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-sm" style={{ background: BAND_COLOR[b] }} />{t(b === 'ready' ? 'rmReady' : b === 'easy' ? 'rmEasy' : 'rmRest')}</span>)}
      </div>
      <p data-testid="rm-note" className="mt-2 text-[11px] leading-snug text-dim">{t('rmNote')}</p>
    </Card>
  )
}

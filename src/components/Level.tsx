import { useMemo, useState } from 'react'
import { Flame, HeartPulse, Hexagon as HexIcon, ChevronRight } from 'lucide-react'
import { useApp } from '../store/app'
import { useT, type T } from '../i18n'
import { Button, Card, Label, Badge } from './ui'
import { Bar } from '../screens/Home'
import { navigate } from '../lib/router'
import { useMyRuns } from '../lib/runs'
import { exOf, exName } from '../data/exercises'
import { PILLARS, PILLAR_COLOR, type Gate } from '../data/levels'
import { gateForExercise, nextGates, overallLevel, pillarLevels, scoreQuiz, type GateProgress, type LevelCtx } from '../lib/levels'
import { deloadDue } from '../lib/deload'
import { dayKey } from '../lib/util'
import type { D31Layer, Lang, Pillar } from '../types'

export const PILLAR_LAYER: Record<Pillar, D31Layer> = { muscles: 'FORCE', powerlifting: 'FORCE', calisthenics: 'CONTROL', mobility: 'RANGE', conditioning: 'EXPRESSION', personality: 'IDENTITY' }
export const layerText = (l: D31Layer, t: T) => `${l} · ${t(`layer_${l}_sub`)}`

/** Everything level-related, from this account's own data (guest or signed in). */
export function useLevel() {
  const quiz = useApp((s) => s.levelQuiz)
  const sessions = useApp((s) => s.sessions)
  const doneDays = useApp((s) => s.doneDays)
  const checkins = useApp((s) => s.checkins)
  const profile = useApp((s) => s.profile)
  const deload = useApp((s) => s.deload)
  const runs = useMyRuns()
  return useMemo(() => {
    const ctx: LevelCtx = { sessions, doneDays: doneDays ?? [], checkins, runs, weightKg: profile.bodyUnset?.includes('weightKg') ? undefined : profile.weightKg }
    const q = quiz ? scoreQuiz(quiz.answers) : null
    const levels = pillarLevels(q, ctx)
    const overall = overallLevel(levels)
    return { taken: !!quiz, ctx, levels, overall, next: nextGates(levels, ctx), due: !!quiz && deloadDue(overall, sessions, checkins, deload) }
  }, [quiz, sessions, doneDays, checkins, profile.weightKg, profile.bodyUnset, deload, runs])
}

export function gateLabel(g: Gate, t: T, lang: Lang): string {
  const x = g.exIds?.length ? exName(exOf(g.exIds[0]), lang) : ''
  switch (g.kind) {
    case 'reps': return t('g_reps', { x, s: g.sets ?? 1, n: g.target })
    case 'hold': return t('g_hold', { x, n: g.target })
    case 'bw': return t('g_bw', { x, n: g.target })
    case 'run': return t('g_run', { n: g.target })
    case 'workouts': return t('g_workouts', { n: g.target, w: g.weeks ?? 4 })
    case 'consistency': return t('g_consistency', { n: g.target, w: g.weeks ?? 8 })
    default: return t('g_checkins', { n: g.target })
  }
}
const unitOf = (g: Gate) => (g.kind === 'hold' ? 's' : g.kind === 'bw' ? '%' : g.kind === 'run' ? ' km' : g.kind === 'consistency' ? '%' : '')

export function GateBars({ list, testid }: { list: GateProgress[]; testid?: string }) {
  const t = useT()
  const lang = useApp((s) => s.lang)
  return (
    <div className="space-y-2" data-testid={testid}>
      {list.map((x) => (
        <div key={x.gate.id} data-testid="gate-bar" data-pass={x.pass ? '1' : undefined}>
          <Bar label={(x.pass ? '✓ ' : '') + gateLabel(x.gate, t, lang)} value={x.value} max={x.max} unit={unitOf(x.gate)} color={PILLAR_COLOR[x.gate.pillar] === '#f7c548' ? '#f7c548' : '#22d3ee'} />
        </div>
      ))}
    </div>
  )
}

export function LBadge({ n, big = false }: { n: number; big?: boolean }) {
  return <span data-testid="l-badge" className={`grid shrink-0 place-items-center rounded-xl border border-gold/55 bg-gold/10 font-ui font-extrabold text-gold shadow-[0_0_16px_-4px_rgba(247,197,72,0.7)] ${big ? 'h-14 w-14 text-[22px]' : 'h-11 w-11 text-[17px]'}`}>L{n}</span>
}

/** Today smart slot, state (c): level, next 2 gate bars, readiness chip, streak flame. */
export function LevelCard({ onShare, streakN }: { onShare: () => void; streakN: number }) {
  const t = useT()
  const lv = useLevel()
  const today = useApp((s) => s.checkins.find((c) => c.date === dayKey()))
  return (
    <div data-testid="level-card" role="button" tabIndex={0} onClick={() => navigate('/level')} className="card mt-3 cursor-pointer p-3">
      <div className="flex items-center gap-3">
        <LBadge n={lv.overall} />
        <div className="min-w-0 flex-1">
          <div className="text-[14px] font-bold">{t('lvTitle')}</div>
          <div className="truncate text-[11.5px] text-muted">{t('lvTapHint')}</div>
        </div>
        <button data-testid="readiness-chip" onClick={(e) => { e.stopPropagation(); navigate('/fuel?tab=recovery') }} className="flex shrink-0 items-center gap-1 rounded-xl border border-cyan/40 bg-cyan/10 px-2 py-1 text-[12px] font-bold text-cyan">
          <HeartPulse size={13} /> {today ? today.score : t('lvCheckIn')}
        </button>
        <button data-testid="streak-flame" aria-label={t('shareStreak')} onClick={(e) => { e.stopPropagation(); onShare() }} className="flex shrink-0 items-center gap-1 rounded-xl border border-gold/40 bg-gold/10 px-2 py-1 font-ui text-[13px] font-bold tabular-nums text-gold">
          <Flame size={13} /> {streakN}
        </button>
      </div>
      {lv.next.length > 0 ? <div className="mt-3"><GateBars list={lv.next} testid="level-gates" /></div> : <p className="mt-2 text-[12px] text-gold">{t('lvMax')}</p>}
    </div>
  )
}

/** Today smart slot, state (b): deload suggestion. */
export function DeloadCard({ className = 'mt-3' }: { className?: string }) {
  const t = useT()
  const set = useApp((s) => s.set)
  return (
    <div data-testid="deload-card" className={`card p-3 ${className}`}>
      <div className="text-[14px] font-bold text-gold">{t('deloadTitle')}</div>
      <p className="mt-0.5 text-[12px] leading-snug text-muted">{t('deloadSub')}</p>
      <div className="mt-2 flex gap-2">
        <Button size="sm" variant="ghost" className="flex-1" data-testid="deload-skip" onClick={() => set({ deload: { ...useApp.getState().deload, skippedAt: new Date().toISOString() } })}>{t('deloadSkip')}</Button>
        <Button size="sm" className="flex-1" data-testid="deload-accept" onClick={() => set({ deload: { acceptedAt: new Date().toISOString() } })}>{t('deloadAccept')}</Button>
      </div>
    </div>
  )
}

/** Native SVG 6-pillar hexagon (gold/cyan). */
export function Hexagon({ levels, size = 240 }: { levels: Record<Pillar, number>; size?: number }) {
  const t = useT()
  const c = 120, R = 82
  const pt = (i: number, r: number) => { const a = -Math.PI / 2 + (i * Math.PI) / 3; return [c + r * Math.cos(a), c + r * Math.sin(a)] as const }
  const poly = (r: (i: number) => number) => PILLARS.map((_, i) => pt(i, r(i)).join(',')).join(' ')
  return (
    <svg data-testid="hexagon" viewBox="0 0 240 240" width={size} height={size} className="mx-auto block" role="img" aria-label={t('lvTitle')}>
      {[1, 2, 3, 4, 5, 6].map((k) => <polygon key={k} points={poly(() => (R * k) / 6)} fill="none" stroke="rgba(255,255,255,0.09)" strokeWidth="1" />)}
      {PILLARS.map((_, i) => { const [x, y] = pt(i, R); return <line key={i} x1={c} y1={c} x2={x} y2={y} stroke="rgba(255,255,255,0.08)" /> })}
      <polygon points={poly((i) => (R * levels[PILLARS[i]]) / 6)} fill="rgba(34,211,238,0.18)" stroke="#22d3ee" strokeWidth="2" style={{ filter: 'drop-shadow(0 0 6px rgba(34,211,238,0.7))' }} />
      {PILLARS.map((p, i) => { const [x, y] = pt(i, (R * levels[p]) / 6); return <circle key={p} cx={x} cy={y} r="3.5" fill="#f7c548" /> })}
      {PILLARS.map((p, i) => { const [x, y] = pt(i, R + 20); return (
        <text key={p} x={x} y={y} textAnchor="middle" dominantBaseline="middle" fontSize="9.5" fill="#cbd5e1" fontFamily="inherit">
          <tspan x={x} dy="-0.4em">{t(`pl_${p}`).split(' + ')[0]}</tspan><tspan x={x} dy="1.2em" fill="#f7c548" fontWeight="700">L{levels[p]}</tspan>
        </text>
      ) })}
    </svg>
  )
}

/** Progress → Records top card / Library → Skill Paths top card. */
export function UpgradeGateCard({ variant = 'gate' }: { variant?: 'gate' | 'paths' }) {
  const t = useT()
  const lang = useApp((s) => s.lang)
  const lv = useLevel()
  return (
    <Card data-testid={variant === 'paths' ? 'levels-card' : 'upgrade-gate'} onClick={() => navigate('/level')} className="mb-3 p-3">
      <div className="flex items-center gap-3">
        {lv.taken ? <LBadge n={lv.overall} /> : <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-cyan/40 bg-cyan/10 text-cyan"><HexIcon size={20} /></span>}
        <div className="min-w-0 flex-1">
          <div className="title-hud text-[13.5px]">{variant === 'paths' ? t('levelsCard') : t('upgradeGate')}</div>
          <div className="truncate text-[12px] text-muted">{variant === 'paths' ? t('levelsCardSub') : t('lvNext')}</div>
        </div>
        <ChevronRight size={17} className="text-gold" />
      </div>
      {variant === 'gate' && lv.next.length > 0 && <div className="mt-3"><GateBars list={lv.next.filter((x, i, all) => all.findIndex((y) => gateLabel(y.gate, t, lang) === gateLabel(x.gate, t, lang)) === i)} /></div>}
    </Card>
  )
}

/** Exercise detail ladder card / Analyze result: which gate this exercise counts toward. */
export function GateNote({ exId, mode }: { exId: string; mode: 'line' | 'counts' }) {
  const t = useT()
  const lang = useApp((s) => s.lang)
  const lv = useLevel()
  const g = gateForExercise(exId, lv.levels)
  if (!g) return null
  return mode === 'line'
    ? <p data-testid="gate-line" className="mt-1.5 text-[12.5px] text-cyan">{t('gateLine', { a: g.from, b: g.from + 1, g: gateLabel(g, t, lang) })}</p>
    : <p data-testid="gate-note" className="px-1 text-[12px] text-cyan/90">◆ {t('gateCounts', { p: t(`pl_${g.pillar}`), a: g.from, b: g.from + 1 })}</p>
}

export function useShareState() { return useState(false) }
export { Label, Badge }

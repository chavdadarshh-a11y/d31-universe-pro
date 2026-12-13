import { useState } from 'react'
import { Plus, Play, Pencil, Trash2, Dumbbell, CalendarDays, CheckCircle2, Zap, Footprints, Gamepad2, Sparkles, ChevronRight } from 'lucide-react'
import { progDesc } from '../data/programTr'
import { useApp, effectivePlan } from '../store/app'
import { useT } from '../i18n'
import { Badge, Button, Card, Chip, Confirm, Empty, Header, LockTag, Tabs } from '../components/ui'
import { PROGRAMS } from '../data/programs'
import { exOf, exName } from '../data/exercises'
import { Photo } from '../components/hud'
import { navigate, hashQuery } from '../lib/router'
import { canProgram } from '../lib/entitlements'
import { estimateMinutes } from '../lib/plan'
import { startEmpty, startWorkout } from '../lib/workout'
import { cloud } from '../lib/cloud'
import type { Program } from '../types'
import { PROGRAM_FIT } from '../data/levels'
import { useLevel } from '../components/Level'
import { pickProgram } from './Onboarding'

const KIND_ACCENT: Record<Program['kind'], string> = { split: '#22d3ee', skill: '#f7c548', strength: '#f472d0', mobility: '#a3e635' }

export function Train() {
  const t = useT()
  const s = useApp()
  const plan = effectivePlan(s.membership)
  const [tab, setTab] = useState<'programs' | 'mine'>(hashQuery().get('tab') === 'mine' ? 'mine' : 'programs')
  const [kind, setKind] = useState<Program['kind'] | 'all'>('all')
  const [del, setDel] = useState<string | null>(null)
  const lv = useLevel()
  const forYou = lv.taken ? pickProgram(s.profile.goal, s.profile.equipment, lv.overall) : ''
  const L = { sigBadge: t('trSigBadge'), explore: t('trExplore'), auraTap: t('trAuraTap'), modes: t('trModes').split('|'), freeShort: t('trFreeShort') }
  const list = PROGRAMS.filter((p) => kind === 'all' || p.kind === kind)

  return (
    <div>
      <Header title={t('navTrain')} right={<Button size="sm" variant="ghost" onClick={() => navigate('/train/builder')}><Plus size={16} /> {t('newWorkout')}</Button>} />
      {/* #1 HERO — AURA Signature Workouts, wrapped in the exact Search-box travelling outer light (.sbx-ring + .sbx-glow) */}
      <div className="aura-hero-wrap relative mb-3">
        <span className="sbx-ring aura-hero-ring" aria-hidden><i /></span>
        <span className="sbx-glow aura-hero-glow" aria-hidden><i /></span>
        <button data-testid="train-aura" onClick={() => navigate('/train/aura')} className="card holo-sweep aura-hero relative block w-full overflow-hidden p-3.5 text-left">
          <span className="flex items-center gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border" style={{ borderColor: '#a78bfa88', background: 'linear-gradient(145deg, #a78bfa2e, #f7c5481a)', color: '#c4b5fd', boxShadow: '0 0 18px -6px #a78bfa' }}><Sparkles size={21} strokeWidth={2.3} /></span>
            <span className="flex min-w-0 flex-1 items-center">
              <span className="inline-flex items-center rounded-full border px-2 py-[3px] font-mono text-[9.5px] font-bold uppercase tracking-[.12em]" style={{ borderColor: '#f7c54877', color: '#f7c548', background: '#f7c54814' }}>{L.sigBadge}</span>
            </span>
            <span className="flex shrink-0 items-center gap-0.5 rounded-full px-2 py-1.5 font-mono text-[9.5px] font-bold uppercase tracking-[.04em] text-[#05080f]" style={{ background: 'linear-gradient(135deg, #f7c548, #22d3ee)', boxShadow: '0 0 16px -4px #22d3ee' }}>{L.explore}<ChevronRight size={12} strokeWidth={3} /></span>
          </span>
          <span className="title-hud mt-2.5 block text-[16px] leading-tight" style={{ color: '#c4b5fd' }}>{t('auraCard')}</span>
          <span className="mt-1 block text-[12px] leading-snug text-frost/85">{L.auraTap}</span>
          <span className="mt-2 flex flex-wrap gap-1.5">
            {L.modes.map((m, i) => (
              <span key={m} className="inline-flex items-center gap-1 rounded-lg border px-2 py-[3px] font-mono text-[10.5px] font-semibold" style={{ borderColor: i % 2 ? '#22d3ee55' : '#a78bfa66', background: i % 2 ? '#22d3ee0f' : '#a78bfa14', color: '#e6edf7' }}>
                <span className="text-[8.5px] font-bold" style={{ color: '#f7c548' }}>{i + 1}</span>{m}
              </span>
            ))}
          </span>
        </button>
      </div>
      {/* #2 FUN MODE (game HUD) · #3 RUN (GPS telemetry) */}
      <div className="mb-3 grid grid-cols-2 gap-2">
        <button data-testid="train-game" onClick={() => navigate('/train/game')} className="card holo-sweep train-fun relative overflow-hidden p-3 text-left">
          <span className="fun-corners" aria-hidden />
          <span className="flex items-center justify-between">
            <span className="grid h-9 w-9 place-items-center rounded-lg border" style={{ borderColor: '#f472d088', background: 'linear-gradient(145deg, #f472d02a, #f7c5481a)', color: '#f9a8d4', boxShadow: '0 0 14px -5px #f472d0' }}><Gamepad2 size={18} strokeWidth={2.3} /></span>
            <span className="rounded border px-1.5 py-[2px] font-mono text-[8.5px] font-bold tracking-[.14em]" style={{ borderColor: '#f7c54877', color: '#f7c548', background: '#f7c54812' }}>▶ GAME</span>
          </span>
          <span className="title-hud mt-2 block text-[13.5px]" style={{ color: '#f9a8d4' }}>{t('gameTitle')}</span>
          <span className="mt-0.5 block text-[11.5px] leading-snug text-muted">{t('gameCard')}</span>
          <span className="mt-2 block">
            <span className="flex items-end gap-[3px]" aria-hidden>
              {[5, 8, 6, 11, 9, 13, 10, 15].map((h, i) => <span key={i} className="block w-full rounded-[1px]" style={{ height: h, background: i < 6 ? 'linear-gradient(180deg,#f7c548,#f472d0)' : '#f472d033' }} />)}
            </span>
            <span className="mt-1 block font-mono text-[8.5px] font-bold tracking-[.14em] text-muted">XP · COMBO · BOSS</span>
          </span>
        </button>
        <button data-testid="train-run" onClick={() => navigate('/train/run')} className="card holo-sweep train-run relative overflow-hidden p-3 text-left">
          <span className="absolute inset-x-0 top-0 h-[2px]" style={{ background: 'linear-gradient(90deg, #22d3ee, #3b82f6, transparent)', boxShadow: '0 0 12px #22d3ee' }} />
          <span className="flex items-center justify-between">
            <span className="grid h-9 w-9 place-items-center rounded-lg border" style={{ borderColor: '#22d3ee88', background: 'linear-gradient(145deg, #22d3ee26, #3b82f61a)', color: '#67e8f9', boxShadow: '0 0 14px -5px #22d3ee' }}><Footprints size={18} strokeWidth={2.3} /></span>
            <span className="flex items-center gap-1 rounded border px-1.5 py-[2px] font-mono text-[8.5px] font-bold tracking-[.14em]" style={{ borderColor: '#22d3ee77', color: '#67e8f9', background: '#22d3ee12' }}><span className="run-dot" />GPS</span>
          </span>
          <span className="title-hud mt-2 block text-[13.5px]" style={{ color: '#67e8f9' }}>{t('runTitle')}</span>
          <span className="mt-0.5 block text-[11.5px] leading-snug text-muted">{t('runCard')}</span>
          <span className="mt-2 block">
            <svg viewBox="0 0 150 18" className="block h-[18px] w-full" aria-hidden>
              <path d="M2 14 C 22 2, 38 16, 56 9 S 92 2, 108 10 S 136 14, 148 4" fill="none" stroke="#22d3ee" strokeWidth="1.8" strokeLinecap="round" className="mg-dash" style={{ filter: 'drop-shadow(0 0 3px #22d3ee)' }} />
              <circle cx="2" cy="14" r="2.4" fill="#f7c548" />
              <circle cx="148" cy="4" r="2.6" fill="#22d3ee" />
            </svg>
            <span className="mt-1 block font-mono text-[8.5px] font-bold tracking-[.14em] text-muted">GPS · PACE · KM</span>
          </span>
        </button>
      </div>
      {/* Empty workout — compact 1-line quick start */}
      <button onClick={() => { if (!s.active) startEmpty(t('emptyWorkout')); navigate('/player') }} className="card hud-gold holo-sweep mb-3 flex w-full items-center gap-2.5 px-3 py-2 text-left">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-gold/50 bg-gold/10"><Zap size={16} color="url(#g-gold)" strokeWidth={2.4} /></span>
        <span className="title-hud shrink-0 text-[12.5px] text-gold">{s.active ? t('resume') : t('emptyWorkout')}</span>
        <span className="min-w-0 flex-1 truncate text-[11px] text-muted">· {L.freeShort}</span>
        <Play size={16} className="shrink-0 text-gold" fill="currentColor" />
      </button>
      <Tabs value={tab} onChange={setTab} items={[{ id: 'programs', label: t('programs') }, { id: 'mine', label: t('routines') }]} />

      {tab === 'programs' && (
        <>
          <div className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4">
            {(['all', 'split', 'skill', 'strength', 'mobility'] as const).map((k) => (
              <Chip key={k} active={kind === k} color={k === 'all' ? '#f472d0' : KIND_ACCENT[k]} onClick={() => setKind(k)}>{k === 'all' ? t('all') : t(`kind_${k}`)}</Chip>
            ))}
          </div>
          <div className="mt-3 space-y-3">
            {list.map((p) => {
              const locked = !canProgram(p.plan, plan)
              const active = s.activeProgramId === p.id
              return (
                <Card key={p.id} onClick={() => navigate(`/train/program/${p.id}`)} className="relative overflow-hidden">
                  {p.media && (
                    <div className="scanlines relative h-[150px]">
                      <Photo name={p.media} small alt="" />
                      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(4,6,12,0.1),rgba(4,6,12,0.92))]" />
                    </div>
                  )}
                  <span className="absolute inset-y-0 left-0 w-[3px]" style={{ background: `linear-gradient(180deg, ${KIND_ACCENT[p.kind]}, ${KIND_ACCENT[p.kind]}22)`, boxShadow: `0 0 14px ${KIND_ACCENT[p.kind]}aa` }} />
                  <div className={`relative p-4 ${p.media ? '-mt-12 pt-0' : ''}`}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge tone="muted">{t(`kind_${p.kind}`)}</Badge>
                          <Badge tone="muted">{t(`level_${p.level}`)}</Badge>
                          {active && <Badge tone="cyan"><CheckCircle2 size={10} /> {t('isActive')}</Badge>}
                          {forYou === p.id && <Badge tone="gold" className="">{t('forYou')}</Badge>}
                        </div>
                        <h3 className="title-hud mt-2 text-[15px] leading-tight">{p.name}</h3>
                      </div>
                      {locked && <LockTag label={t(`plan_${p.plan}`)} />}
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-[13px] leading-snug text-muted">{progDesc(p, s.lang)}</p>
                    <div className="mt-3 flex items-center gap-4 text-[12px] text-dim">
                      <span className="flex items-center gap-1"><CalendarDays size={13} /> {p.weeks} {t('weeks')}</span>
                      <span className="flex items-center gap-1"><Dumbbell size={13} /> {p.daysPerWeek}{t('perWeek')}</span>
                      <span>~{estimateMinutes(p.days[0].items)} {t('min')}</span>
                      <span data-testid="fit-line" className="text-cyan/80">{t('fitL', { a: PROGRAM_FIT[p.level][0], b: PROGRAM_FIT[p.level][1] })}</span>
                    </div>
                  </div>
                </Card>
              )
            })}
          </div>
        </>
      )}

      {tab === 'mine' && (
        <div className="mt-3 space-y-3">
          {s.customWorkouts.length === 0 && (
            <Empty icon={<Dumbbell size={28} />} text={t('noCustom')} action={<Button size="sm" onClick={() => navigate('/train/builder')}><Plus size={15} /> {t('newWorkout')}</Button>} />
          )}
          {s.customWorkouts.map((w) => (
            <Card key={w.id} className="p-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="truncate text-[16px] font-bold">{w.name}</h3>
                <div className="flex gap-1">
                  <button aria-label={t('edit')} className="grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-white/5" onClick={() => navigate(`/train/builder/${w.id}`)}><Pencil size={15} /></button>
                  <button aria-label={t('delete')} className="grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-white/5" onClick={() => setDel(w.id)}><Trash2 size={15} /></button>
                </div>
              </div>
              <p className="mt-1 line-clamp-2 text-[13px] text-muted">{w.items.map((i) => exName(exOf(i.exId), s.lang)).join(' · ')}</p>
              <Button size="sm" className="mt-3" onClick={() => { if (!s.active) startWorkout(w.name, w.items); navigate('/player') }}>
                <Play size={14} fill="currentColor" /> {t('start')} · ~{estimateMinutes(w.items)} {t('min')}
              </Button>
            </Card>
          ))}
        </div>
      )}
      <Confirm open={!!del} text={`${t('delete')}?`} confirmLabel={t('delete')} cancelLabel={t('cancel')} danger onClose={() => setDel(null)} onConfirm={() => { if (del) { s.deleteCustom(del); void cloud.deleteCustom(del) } }} />
    </div>
  )
}

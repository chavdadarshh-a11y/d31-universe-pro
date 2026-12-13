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
  const list = PROGRAMS.filter((p) => kind === 'all' || p.kind === kind)

  return (
    <div>
      <Header title={t('navTrain')} right={<Button size="sm" variant="ghost" onClick={() => navigate('/train/builder')}><Plus size={16} /> {t('newWorkout')}</Button>} />
      <button onClick={() => { if (!s.active) startEmpty(t('emptyWorkout')); navigate('/player') }} className="card hud-gold holo-sweep mb-3 flex w-full items-center gap-3 p-4 text-left">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-gold/50 bg-gold/10"><Zap size={20} color="url(#g-gold)" strokeWidth={2.4} /></span>
        <span className="min-w-0 flex-1">
          <span className="title-hud block text-[13.5px] text-gold">{s.active ? t('resume') : t('emptyWorkout')}</span>
          <span className="mt-0.5 block text-[12px] leading-snug text-muted">{t('freeLog')}</span>
        </span>
        <Play size={18} className="text-gold" fill="currentColor" />
      </button>
      <div className="mb-3 grid grid-cols-2 gap-2">
        {([['run', '/train/run', Footprints, '#22d3ee', 'runTitle', 'runCard'], ['game', '/train/game', Gamepad2, '#f472d0', 'gameTitle', 'gameCard']] as const).map(([id, to, Icon, c, title, sub]) => (
          <button key={id} data-testid={`train-${id}`} onClick={() => navigate(to)} className="card holo-sweep relative overflow-hidden p-3 text-left" style={{ borderColor: `${c}55` }}>
            <span className="absolute inset-x-0 top-0 h-[2px]" style={{ background: `linear-gradient(90deg, ${c}, transparent)`, boxShadow: `0 0 12px ${c}` }} />
            <span className="grid h-10 w-10 place-items-center rounded-xl border" style={{ borderColor: `${c}66`, background: `${c}14`, color: c }}><Icon size={19} strokeWidth={2.3} /></span>
            <span className="title-hud mt-2 block text-[13.5px]" style={{ color: c }}>{t(title)}</span>
            <span className="mt-0.5 block text-[11.5px] leading-snug text-muted">{t(sub)}</span>
            <span className="absolute right-2 top-2 rounded bg-[linear-gradient(90deg,#22d3ee,#a78bfa)] px-1 font-mono text-[8.5px] font-bold text-[#04060c]">{t('newTag')}</span>
          </button>
        ))}
      </div>
      <button data-testid="train-aura" onClick={() => navigate('/train/aura')} className="card holo-sweep relative mb-3 flex w-full items-center gap-3 overflow-hidden p-3 text-left" style={{ borderColor: '#a78bfa55' }}>
        <span className="absolute inset-x-0 top-0 h-[2px]" style={{ background: 'linear-gradient(90deg, #a78bfa, transparent)', boxShadow: '0 0 12px #a78bfa' }} />
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border" style={{ borderColor: '#a78bfa66', background: '#a78bfa14', color: '#a78bfa' }}><Sparkles size={19} strokeWidth={2.3} /></span>
        <span className="min-w-0 flex-1">
          <span className="title-hud block text-[13.5px]" style={{ color: '#a78bfa' }}>{t('auraCard')}</span>
          <span className="mt-0.5 block text-[11.5px] leading-snug text-muted">{t('auraCardSub')}</span>
        </span>
        <ChevronRight size={18} className="shrink-0 text-muted" />
        <span className="absolute right-2 top-2 rounded bg-[linear-gradient(90deg,#22d3ee,#a78bfa)] px-1 font-mono text-[8.5px] font-bold text-[#04060c]">{t('newTag')}</span>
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

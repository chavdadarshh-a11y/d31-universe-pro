import { useMemo, useState } from 'react'
import { UpgradeGateCard } from '../components/Level'
import { SlidersHorizontal, X, Plus, Lock } from 'lucide-react'
import { useApp, effectivePlan } from '../store/app'
import { useT } from '../i18n'
import { Badge, Button, Card, Chip, CHIP_COLORS, Empty, Header, Label, Sheet, Tabs } from '../components/ui'
import { BodyThumb, BACK_IDS, FRONT_IDS } from '../components/BodyMap'
import { allExercises, exName, exOf } from '../data/exercises'
import { LADDERS } from '../data/ladders'
import { ClipThumb, Photo } from '../components/hud'
import { ShootGallery } from '../components/Gallery'
import { LIMITS } from '../config/limits'
import { CustomExerciseSheet } from '../components/ExercisePicker'
import { ladderStatus } from '../lib/training'
import { hashQuery } from '../lib/router'
import { KnowledgeGrid, LibraryLinks } from './Knowledge'
import { SearchBox } from '../components/SearchBox'
import { SplitWorkoutCard } from '../components/SplitWorkoutCard'
import { navigate } from '../lib/router'
import { gifBlurred, libLocked } from '../config/library'
import EXJSON from '../data/analysis/exercises.json'
import { matchSplit } from '../lib/splitWorkouts'
import type { Category, Equipment, Exercise, MuscleId } from '../types'

const MUSCLES: MuscleId[] = ['chest', 'shoulders', 'biceps', 'triceps', 'forearms', 'abs', 'obliques', 'traps', 'lats', 'upper_back', 'lower_back', 'glutes', 'quads', 'hamstrings', 'adductors', 'calves', 'rear_delts']
/** Extra names people type for an exercise (src/data/analysis/exercises.json → aliases), keyed by exercise id. */
const ALIASES = (EXJSON as unknown as { aliases: Record<string, string[] | string> }).aliases ?? {}
const aliasesOf = (id: string): string[] => { const a = ALIASES[id]; return !a ? [] : Array.isArray(a) ? a : [a] }

const CATS: Category[] = ['calisthenics', 'strength', 'mobility', 'cardio']
const EQUIP: Equipment[] = ['none', 'dumbbell', 'barbell', 'bar', 'bench', 'kettlebell', 'cable']

// open exercises first (your own, then Darshan's clips, then the rest), then the "coming soon" ones (stable sort)
// open list order: your own → clear clips → photos → muscle drawing → blurred ("Soon") clips; locked last
const rank = (e: Exercise) => libLocked(e) ? 10 : e.custom ? 0 : e.clip && !gifBlurred(e) ? 1 : e.media ? 2 : e.clip ? 4 : 3


/** small gold "Soon" pill over a blurred clip thumbnail (so a blur never looks like a broken image) */
function SoonTag() {
  const t = useT()
  return <span data-testid="soon-tag" className="pointer-events-none absolute inset-x-0 bottom-1 mx-auto w-fit rounded-full border border-gold/50 bg-[#0b1220]/90 px-1.5 py-[1px] font-mono text-[8.5px] font-bold uppercase tracking-wider text-gold">{t('libSoonShort')}</span>
}

function Thumb({ e, still = false }: { e: Exercise; still?: boolean }) {
  if (e.clip && !still && gifBlurred(e)) return <div className="gif-soon-wrap relative h-[76px] w-[56px] shrink-0 rounded-xl" data-gif-blur={e.clip}><ClipThumb name={e.clip} title={e.name} exId={e.id} badge={false} className="gif-soon h-full w-full" /><SoonTag /></div>
  if (e.clip && !still) return <ClipThumb name={e.clip} title={e.name} exId={e.id} className="h-[76px] w-[56px] shrink-0" />
  if (e.media) return <div className="relative h-[76px] w-[56px] shrink-0 overflow-hidden rounded-xl border border-gold/30"><Photo name={e.media} small alt="" /></div>
  const backOnly = (m: MuscleId) => BACK_IDS.has(m) && !FRONT_IDS.has(m)
  const frontOnly = (m: MuscleId) => FRONT_IDS.has(m) && !BACK_IDS.has(m)
  const backHeavy = e.primary.filter(backOnly).length > e.primary.filter(frontOnly).length
  return (
    <div className="h-[76px] w-[56px] shrink-0 rounded-xl bg-[#0a0d12] py-1.5">
      <BodyThumb primary={e.primary} secondary={e.secondary} view={backHeavy ? 'back' : 'front'} />
    </div>
  )
}

export function Library() {
  const t = useT()
  const lang = useApp((s) => s.lang)
  const customs = useApp((s) => s.customExercises)
  const sessions = useApp((s) => s.sessions)
  const plan = useApp((st) => effectivePlan(st.membership))
  const [tab, setTab] = useState<'ex' | 'paths' | 'shoot' | 'kn'>(() => (hashQuery().get('tab') as 'paths') || 'ex')
  const [create, setCreate] = useState(false)
  const [q, setQ] = useState('')
  const [cat, setCat] = useState<Category | null>(null)
  const [muscle, setMuscle] = useState<MuscleId | null>(null)
  const [equip, setEquip] = useState<Equipment | null>(null)
  const [level, setLevel] = useState<1 | 2 | 3 | null>(null)
  const [filters, setFilters] = useState(false)

  const ql = q.trim().toLowerCase()
  const list = useMemo(
    () =>
      allExercises().filter(
        (e) =>
          (!ql || [e.name, e.nameHi, e.nameGu, ...e.primary.map((m) => t(`m_${m}`)), ...e.secondary.map((m) => t(`m_${m}`)), ...aliasesOf(e.id)].some((x) => !!x && x.toLowerCase().includes(ql))) &&
          (!cat || e.category === cat) &&
          (!muscle || e.primary.includes(muscle) || e.secondary.includes(muscle)) &&
          (!equip || e.equipment.includes(equip)) &&
          (!level || e.level === level),
      ).sort((a, b) => rank(a) - rank(b)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [ql, cat, muscle, equip, level, lang, customs],
  )
  const nFilters = [muscle, equip, level].filter((x) => x !== null).length
  const nSoon = list.filter(libLocked).length
  const levelLabel = (l: 1 | 2 | 3) => t(l === 1 ? 'level_beginner' : l === 2 ? 'level_intermediate' : 'level_advanced')

  return (
    <div>
      <Header title={t('navLibrary')} sub={t('librarySub')} />
      <Tabs value={tab} onChange={setTab} items={[{ id: 'ex', label: t('exercises') }, { id: 'paths', label: t('skillPaths') }, { id: 'shoot', label: t('galleryTab') }, { id: 'kn', label: t('learnTab') }]} />
      {tab === 'shoot' && (LIMITS[plan].shoot ? <ShootGallery /> : (
        <div data-testid="shoot-locked" className="card mt-3 flex items-start gap-3 border-gold/30 p-4">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-gold/40 bg-gold/10 text-gold"><Lock size={17} /></span>
          <div className="min-w-0 flex-1">
            <div className="text-[14px] font-semibold leading-snug">{t('shootLocked')}</div>
            <p className="mt-1 text-[12.5px] leading-snug text-muted">{t('shootLockedSub')}</p>
            <button data-testid="shoot-plans" onClick={() => navigate('/membership')} className="mt-2 min-h-[36px] text-[13px] font-semibold text-gold">{t('limPlans')} →</button>
          </div>
        </div>
      ))}
      {tab === 'paths' && (
        <div className="mt-3 space-y-3">
          <UpgradeGateCard variant="paths" />
          <p className="text-[13px] leading-snug text-muted">{t('skillPathsSub')}</p>
          {LADDERS.map((l) => {
            const st = ladderStatus(l, sessions)
            return (
              <Card key={l.id} onClick={() => navigate(`/path/${l.id}`)} className="relative flex items-center gap-3 overflow-hidden p-3">
                <div className="relative h-[72px] w-[72px] shrink-0 overflow-hidden rounded-xl border" style={{ borderColor: `${l.accent}55` }}>
                  {l.media ? <Photo name={l.media} small alt="" /> : <div className="h-full w-full" style={{ background: `radial-gradient(circle at 30% 30%, ${l.accent}44, transparent 70%)` }} />}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="title-hud text-[13.5px]">{l.name}</div>
                  <div className="mt-0.5 truncate text-[12px] text-muted">{t('currentStep')}: {exName(exOf(l.steps[st.current].exId), lang)}</div>
                  <div className="mt-2 flex gap-0.5">{l.steps.map((_, k) => <span key={k} className="h-1.5 flex-1 rounded-full" style={{ background: st.cleared[k] ? l.accent : k === st.current ? `${l.accent}66` : 'rgba(255,255,255,0.1)' }} />)}</div>
                </div>
                <span className="font-mono text-[11px]" style={{ color: l.accent }}>{st.current + 1}/{l.steps.length}</span>
              </Card>
            )
          })}
        </div>
      )}
      {(tab === 'ex' || tab === 'kn') && <div className="mt-3 flex gap-2">
        <SearchBox wrapClass="flex-1" testid="lib-search" placeholder={t('searchPh')} value={q} onValue={setQ} />
        {tab === 'ex' && (
          <button onClick={() => setFilters(true)} className="relative grid h-[46px] w-[46px] place-items-center rounded-xl border border-white/10 text-muted" aria-label={t('filters')}>
            <SlidersHorizontal size={18} />
            {nFilters > 0 && <span className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-cyan text-[11px] font-bold text-black">{nFilters}</span>}
          </button>
        )}
      </div>}

      {tab === 'ex' && (
        <>
          <SplitWorkoutCard query={q} />
          <div className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4">
            <Chip active={!cat} onClick={() => setCat(null)}>{t('all')}</Chip>
            {CATS.map((c, i) => <Chip key={c} color={CHIP_COLORS[i % CHIP_COLORS.length]} active={cat === c} onClick={() => setCat(cat === c ? null : c)}>{t(`cat_${c}`)}</Chip>)}
          </div>
          {nFilters > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {muscle && <Chip active onClick={() => setMuscle(null)}>{t(`m_${muscle}`)} <X size={12} className="ml-1 inline" /></Chip>}
              {equip && <Chip active onClick={() => setEquip(null)}>{t(`eq_${equip}`)} <X size={12} className="ml-1 inline" /></Chip>}
              {level && <Chip active onClick={() => setLevel(null)}>{levelLabel(level)} <X size={12} className="ml-1 inline" /></Chip>}
            </div>
          )}
          <div className="mb-2 mt-4 flex items-center justify-between">
            {list.length === 0 && matchSplit(q) ? <span /> : <span className="label" data-testid="lib-count">{nSoon ? t('libCount', { n: list.length - nSoon, m: nSoon }) : t('results', { n: list.length })}</span>}
            <button onClick={() => setCreate(true)} className="flex items-center gap-1 text-[12px] font-semibold text-gold"><Plus size={14} /> {t('createExercise')}</button>
          </div>
          {nSoon > 0 && <p className="mb-2 text-[12px] leading-snug text-dim" data-testid="lib-soon-note">{t('libSoonNote')}</p>}
          {list.length === 0 && !matchSplit(q) && <Empty text={t('noResults')} />}
          <div className="space-y-2">
            {list.map((e) => libLocked(e) ? (
              <div key={e.id} className="card relative flex select-none items-center gap-3 overflow-hidden p-2.5 pr-4" aria-disabled="true" data-testid={`lib-soon-${e.id}`} data-locked="1">
                <div className="pointer-events-none flex min-w-0 flex-1 items-center gap-3 opacity-70 blur-[3.5px]" aria-hidden>
                  <Thumb e={e} still />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[15px] font-semibold">{exName(e, lang)}</div>
                    <div className="mt-0.5 truncate text-[12.5px] text-muted">{e.primary.map((m) => t(`m_${m}`)).join(' · ')}</div>
                    <div className="mt-1.5 flex gap-1.5"><Badge tone="muted">{t(`cat_${e.category}`)}</Badge><Badge tone="muted">{levelLabel(e.level)}</Badge></div>
                  </div>
                </div>
                <span className="sr-only">{exName(e, lang)} · {t('libSoon')}</span>
                <span className="absolute right-3 top-1/2 flex -translate-y-1/2 items-center gap-1 rounded-full border border-gold/45 bg-[#0b1220]/85 px-2.5 py-1 font-mono text-[10.5px] font-bold uppercase tracking-wider text-gold"><Lock size={11} /> {t('libSoon')}</span>
              </div>
            ) : (
              <Card key={e.id} onClick={() => navigate(`/library/${e.id}`)} className="flex items-center gap-3 p-2.5 pr-4" data-testid={`lib-ex-${e.id}`}>
                <Thumb e={e} />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[15px] font-semibold">{exName(e, lang)}</div>
                  <div className="mt-0.5 truncate text-[12.5px] text-muted">{e.primary.map((m) => t(`m_${m}`)).join(' · ')}</div>
                  <div className="mt-1.5 flex gap-1.5">
                    <Badge tone="muted">{t(`cat_${e.category}`)}</Badge>
                    <Badge tone={e.level === 3 ? 'violet' : 'muted'}>{levelLabel(e.level)}</Badge>
                    {e.custom && <Badge tone="gold">{t('customTag')}</Badge>}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </>
      )}

      {tab === 'kn' && <div className="mt-3"><SplitWorkoutCard query={q} className="mb-3" /><LibraryLinks /><KnowledgeGrid query={q} /></div>}

      <CustomExerciseSheet open={create} onClose={() => setCreate(false)} onSaved={(e) => navigate(`/library/${e.id}`)} />

      <Sheet open={filters} onClose={() => setFilters(false)} title={t('filters')}>
        <Label>{t('muscle')}</Label>
        <div className="mt-2 flex flex-wrap gap-1.5">{MUSCLES.map((m) => <Chip key={m} active={muscle === m} onClick={() => setMuscle(muscle === m ? null : m)}>{t(`m_${m}`)}</Chip>)}</div>
        <Label className="mt-5">{t('equipment')}</Label>
        <div className="mt-2 flex flex-wrap gap-1.5">{EQUIP.map((e) => <Chip key={e} active={equip === e} onClick={() => setEquip(equip === e ? null : e)}>{t(`eq_${e}`)}</Chip>)}</div>
        <Label className="mt-5">{t('level')}</Label>
        <div className="mt-2 flex flex-wrap gap-1.5">{([1, 2, 3] as const).map((l) => <Chip key={l} active={level === l} onClick={() => setLevel(level === l ? null : l)}>{levelLabel(l)}</Chip>)}</div>
        <div className="mt-6 grid grid-cols-2 gap-2">
          <Button variant="ghost" onClick={() => { setMuscle(null); setEquip(null); setLevel(null) }}>{t('all')}</Button>
          <Button onClick={() => setFilters(false)}>{t('results', { n: list.length })}</Button>
        </div>
      </Sheet>

    </div>
  )
}

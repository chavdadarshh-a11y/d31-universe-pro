import { useEffect, useMemo, useState } from 'react'
import { Play, Dumbbell, Timer, Layers } from 'lucide-react'
import { useApp } from '../store/app'
import { useLevel } from './Level'
import { exOf, exName } from '../data/exercises'
import { Button } from './ui'
import { navigate } from '../lib/router'
import { startWorkout } from '../lib/workout'
import { estimateMinutes } from '../lib/plan'
import { LEVEL_NAME, SPLIT_LEVELS, SPLIT_TXT, PROGRAM_BY_ID_SPLIT, dayLabel, matchSplit, resolveLevel, rxDose, splitItems, splitTitle, tempoText, totalSets, tr, SPLIT_BY_ID, type SplitLevel } from '../lib/splitWorkouts'

const LV_ACCENT: Record<SplitLevel, string> = { beginner: '#a3e635', intermediate: '#22d3ee', advanced: '#a78bfa', ultra: '#f7c548' }

/**
 * Split-day result (t309u). Shown at the top of a search ONLY when the query is a split ("leg day", "ultra push day", "लेक दे" …);
 * renders nothing otherwise, so every existing list stays exactly as it was.
 */
export function SplitWorkoutCard({ query, className = '' }: { query: string; className?: string }) {
  const lang = useApp((s) => s.lang)
  const profileLevel = useApp((s) => s.profile.level)
  const active = useApp((s) => !!s.active)
  const lv = useLevel()
  const m = useMemo(() => matchSplit(query), [query])
  const auto = resolveLevel({ quizTaken: lv.taken, overall: lv.overall, profileLevel }, m?.level)
  const [pick, setPick] = useState<SplitLevel | null>(null)
  const [day, setDay] = useState(0)
  useEffect(() => { setPick(null) }, [m?.split, m?.level, m?.program])
  useEffect(() => { setDay(0) }, [m?.program])
  if (!m) return null
  const program = m.program ? PROGRAM_BY_ID_SPLIT[m.program] : undefined
  const dayIx = program ? Math.min(day, program.days.length - 1) : 0
  const split = SPLIT_BY_ID[program ? program.days[dayIx] : m.split]
  const level = pick ?? auto.level
  const rows = split.levels[level]
  const items = splitItems(rows, lang)
  const lvName = tr(LEVEL_NAME[level], lang)
  const why = pick ? tr(SPLIT_TXT.picked, lang, { lv: lvName })
    : auto.source === 'query' ? tr(SPLIT_TXT.fromQuery, lang, { lv: lvName })
    : auto.source === 'd31' ? tr(SPLIT_TXT.fromD31, lang, { n: auto.l ?? 1, lv: lvName })
    : auto.source === 'profile' ? tr(SPLIT_TXT.fromProfile, lang, { lv: lvName })
    : tr(SPLIT_TXT.fromDefault, lang, { lv: lvName })
  const wName = program ? tr(program.name, lang) + ' · ' + dayLabel(dayIx + 1, split.id, lang) + ' · ' + lvName : splitTitle(split, level, lang)
  const start = () => { if (!useApp.getState().active) startWorkout(wName, items); navigate('/player') }
  const c = LV_ACCENT[level]

  return (
    <section data-testid="split-card" data-split={split.id} data-level={level} data-program={program?.id} data-day={program ? dayIx + 1 : undefined} className={'card relative mt-3 overflow-hidden p-4 ' + className} style={{ borderColor: split.accent + '55' }}>
      <span className="absolute inset-x-0 top-0 h-[2px]" style={{ background: 'linear-gradient(90deg, ' + split.accent + ', transparent)', boxShadow: '0 0 12px ' + split.accent }} />
      <span className="absolute inset-y-0 left-0 w-[3px]" style={{ background: 'linear-gradient(180deg, ' + split.accent + ', ' + split.accent + '22)', boxShadow: '0 0 14px ' + split.accent + 'aa' }} />
      <div className="flex items-center gap-2">
        <span className="shrink-0 whitespace-nowrap rounded bg-[linear-gradient(90deg,#22d3ee,#f7c548)] px-1.5 py-[1px] font-mono text-[9px] font-bold uppercase tracking-wider text-[#04060c]">{tr(program ? SPLIT_TXT.program : SPLIT_TXT.tag, lang)}</span>
        <span className="truncate font-mono text-[10.5px] uppercase tracking-[0.14em] text-dim">{tr(split.focus, lang)}</span>
      </div>
      {program && (
        <div data-testid="split-program" className="mt-2">
          <div className="title-hud text-[13.5px] leading-tight text-gold">{tr(program.name, lang)}</div>
          <div className="mt-0.5 text-[11.5px] leading-snug text-dim">{tr(program.sub, lang)}</div>
          <div role="tablist" data-testid="split-days" className="no-scrollbar -mx-1 mt-2 flex gap-1.5 overflow-x-auto px-1">
            {program.days.map((id, i) => {
              const on = i === dayIx
              return (
                <button key={id + i} role="tab" aria-selected={on} data-testid={'split-day-' + (i + 1)} onClick={() => setDay(i)}
                  className="min-h-[34px] shrink-0 rounded-xl border px-2.5 text-[12px] font-semibold transition-colors"
                  style={on ? { borderColor: '#f7c54899', background: '#f7c54822', color: '#f7c548', boxShadow: '0 0 14px -6px #f7c548' } : { borderColor: 'rgba(255,255,255,0.1)', color: 'rgba(226,232,240,0.7)' }}>
                  {dayLabel(i + 1, id, lang)}
                </button>
              )
            })}
          </div>
        </div>
      )}
      <h3 data-testid="split-title" className="title-hud mt-2 text-[17px] leading-tight" style={{ color: split.accent }}>{tr(split.name, lang)} <span style={{ color: c }}>· {lvName}</span></h3>
      <p data-testid="split-why" className="mt-1 text-[12px] leading-snug text-cyan/80">{why}</p>
      <div role="tablist" data-testid="split-levels" className="no-scrollbar mt-3 flex gap-1.5 overflow-x-auto">
        {SPLIT_LEVELS.map((l) => {
          const on = l === level
          return (
            <button key={l} role="tab" aria-selected={on} data-testid={'split-lv-' + l} onClick={() => setPick(l)}
              className="min-h-[34px] shrink-0 rounded-full border px-3 text-[12px] font-semibold transition-colors"
              style={on ? { borderColor: LV_ACCENT[l] + '99', background: LV_ACCENT[l] + '24', color: LV_ACCENT[l], boxShadow: '0 0 14px -6px ' + LV_ACCENT[l] } : { borderColor: 'rgba(255,255,255,0.1)', color: 'rgba(226,232,240,0.7)' }}>
              {tr(LEVEL_NAME[l], lang)}
            </button>
          )
        })}
      </div>
      <div className="mt-3 flex items-center gap-4 text-[12px] text-dim">
        <span className="flex items-center gap-1"><Dumbbell size={13} /> {tr(SPLIT_TXT.moves, lang, { n: rows.length })}</span>
        <span className="flex items-center gap-1"><Layers size={13} /> {tr(SPLIT_TXT.sets, lang, { n: totalSets(rows) })}</span>
        <span className="flex items-center gap-1"><Timer size={13} /> {tr(SPLIT_TXT.min, lang, { n: estimateMinutes(items) })}</span>
      </div>
      <ol data-testid="split-moves" className="mt-2 divide-y divide-white/[0.06]">
        {rows.map((r, i) => (
          <li key={r.exId} data-testid="split-move" data-ex={r.exId} className="py-2">
            <button type="button" className="flex w-full items-start justify-between gap-3 text-left" onClick={() => navigate('/library/' + r.exId)}>
              <span className="flex min-w-0 flex-1 items-start gap-2">
                <span className="mt-[1px] w-4 shrink-0 font-mono text-[11px] text-gold/80">{i + 1}</span>
                <span className="text-[14px] leading-snug">{exName(exOf(r.exId), lang)}</span>
              </span>
              <span className="shrink-0 text-right font-mono text-[12px] text-cyan/90">
                {r.sets} × {rxDose(r, lang)}<span className="text-dim"> · {r.rest}s</span>
                <span className="block text-[10.5px] text-dim">{tempoText(r.tempo, lang)} · RPE {r.rpe}</span>
              </span>
            </button>
          </li>
        ))}
      </ol>
      <p className="mt-1 text-[11px] leading-snug text-dim">{tr(SPLIT_TXT.note, lang)}</p>
      <Button data-testid="split-start" onClick={start} className="mt-3 w-full"><Play size={15} fill="currentColor" /> {active ? tr(SPLIT_TXT.resume, lang) : tr(SPLIT_TXT.start, lang)}</Button>
    </section>
  )
}

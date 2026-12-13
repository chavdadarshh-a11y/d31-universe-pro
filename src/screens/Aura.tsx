import { useState } from 'react'
import { Play, Sparkles } from 'lucide-react'
import { useApp } from '../store/app'
import { useT } from '../i18n'
import { Badge, Button, Card, Header, Label, SectionHead, Tabs } from '../components/ui'
import { AURA, MOVES_BY_ID, getFormat, pick, type AuraFormat, type Rx } from '../data/auraWorkouts'
import { exOf, exName } from '../data/exercises'
import { navigate } from '../lib/router'
import { startWorkout } from '../lib/workout'
import { AURA_LEVELS, SPELL_MAX, formatItems, rxText, spellItems, spellRows } from '../lib/aura'
import type { Lang, Level, PlanItem } from '../types'

const LV_KEY = 'd31-aura-level'
function useAuraLevel(): [Level, (l: Level) => void] {
  const s = useApp()
  const saved = (typeof localStorage !== 'undefined' ? localStorage.getItem(LV_KEY) : null) as Level | null
  const [lv, setLv] = useState<Level>(saved && AURA_LEVELS.includes(saved) ? saved : AURA_LEVELS.includes(s.profile.level) ? s.profile.level : 'beginner')
  return [lv, (l) => { setLv(l); try { localStorage.setItem(LV_KEY, l) } catch { /* private mode */ } }]
}

function LevelSwitch({ lv, setLv, lang }: { lv: Level; setLv: (l: Level) => void; lang: Lang }) {
  const t = useT()
  return (
    <div data-testid="aura-levels">
      <Label className="mb-1.5">{t('auraLevel')}</Label>
      <Tabs value={lv} onChange={setLv} items={AURA_LEVELS.map((l) => ({ id: l, label: pick(AURA.labels.level[l], lang) }))} />
      <p data-testid="aura-level-desc" className="mt-1.5 text-[12px] leading-snug text-muted">{pick(AURA.labels.levelDesc[lv], lang)}</p>
    </div>
  )
}

function MoveRow({ exId, rx, lv, lang, tag, extra }: { exId: string; rx: Rx; lv: Level; lang: Lang; tag?: string; extra?: string }) {
  const ex = exOf(exId)
  const m = MOVES_BY_ID[exId]
  return (
    <li data-testid="aura-move" data-ex={exId} className="py-2">
      <button className="flex w-full items-start justify-between gap-3 text-left" onClick={() => navigate(`/library/${exId}`)}>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1.5">
            {tag && <span className="shrink-0 rounded bg-white/[0.06] px-1.5 font-mono text-[10.5px] font-bold text-gold">{tag}</span>}
            <span className="truncate text-[14px]">{exName(ex, lang)}</span>
          </span>
          {m && <span className="mt-0.5 block text-[11.5px] leading-snug text-dim">{pick(m.levels[lv].variant, lang)}</span>}
          {extra && <span className="mt-0.5 block text-[11px] leading-snug text-cyan/80">{extra}</span>}
        </span>
        <span className="shrink-0 text-right font-mono text-[12px] text-cyan/90">
          {rxText(rx)}<span className="text-dim"> · {rx.rest}s</span>
          <span className="block text-[10.5px] text-dim">{rx.tempo} · RPE {rx.rpe}</span>
        </span>
      </button>
    </li>
  )
}

function start(name: string, items: PlanItem[]) {
  if (!items.length) return
  if (!useApp.getState().active) startWorkout(name, items)
  navigate('/player')
}

function FormatCard({ f, lang }: { f: AuraFormat; lang: Lang }) {
  const t = useT()
  return (
    <Card data-testid={`aura-format-${f.id}`} onClick={() => navigate(`/train/aura/${f.id}`)} className="relative overflow-hidden p-4">
      <span className="absolute inset-y-0 left-0 w-[3px]" style={{ background: `linear-gradient(180deg, ${f.accent}, ${f.accent}22)`, boxShadow: `0 0 14px ${f.accent}aa` }} />
      <div className="flex flex-wrap items-center gap-1.5">
        <Badge tone="muted">{t('auraFormatN', { n: f.number })}</Badge>
        <Badge tone="muted">{f.durationMin ? t('auraMin', { n: f.durationMin }) : t('auraSelfPaced')}</Badge>
        {f.tiers && <Badge tone="muted">{t('auraTiers', { n: f.tiers.length })}</Badge>}
      </div>
      <h3 className="title-hud mt-2 text-[15px] leading-tight" style={{ color: f.accent }}>{pick(f.name, lang)}</h3>
      <div className="mt-0.5 font-mono text-[10.5px] uppercase tracking-[0.18em] text-dim">{pick(f.aura, lang)}</div>
      <p className="mt-1.5 line-clamp-2 text-[13px] leading-snug text-muted">{pick(f.tagline, lang)}</p>
    </Card>
  )
}

function AuraHome() {
  const t = useT()
  const s = useApp()
  return (
    <div>
      <Header title={t('auraTitle')} sub={t('auraSub')} back="#/train" />
      <div className="space-y-3">
        {AURA.formats.map((f) => <FormatCard key={f.id} f={f} lang={s.lang} />)}
      </div>
      <p className="mt-4 rounded-xl border border-gold/20 bg-gold/[0.05] px-3 py-2 text-[12px] leading-snug text-gold/90">{pick(AURA.labels.safety, s.lang)}</p>
    </div>
  )
}

function SpellName({ f, lv, lang }: { f: AuraFormat; lv: Level; lang: Lang }) {
  const t = useT()
  const [name, setName] = useState('')
  const { letters, rows } = spellRows(name)
  const items = spellItems(name, lv)
  const raw = (name.toUpperCase().match(/[A-Z]/g) ?? []).length
  return (
    <Card className="p-4">
      <label className="block">
        <span className="label">{t('auraNameLabel')}</span>
        <input data-testid="aura-name-input" className="field mt-1.5 uppercase" value={name} maxLength={40} autoComplete="off" placeholder={t('auraNamePh')} onChange={(e) => setName(e.target.value)} />
      </label>
      {letters.length === 0 ? (
        <p className="mt-3 text-[13px] text-muted">{t('auraNameEmpty')}</p>
      ) : (
        <>
          <div data-testid="aura-name-count" className="mt-3 font-mono text-[12px] text-gold">{t('auraNameCount', { n: letters.length, m: rows.length })}</div>
          {raw > SPELL_MAX && <p className="mt-1 text-[11.5px] text-dim">{t('auraMaxLetters', { n: SPELL_MAX })}</p>}
          <ul data-testid="aura-name-moves" className="mt-1 divide-y divide-white/[0.05]">
            {rows.map((r) => {
              const row = f.letters!.find((x) => x.letter === r.letter)!
              const unit = pick(row.unit, lang)
              const rx: Rx = { ...row.rx[lv], sets: row.rx[lv].sets * r.count }
              return <MoveRow key={r.exId} exId={r.exId} rx={rx} lv={lv} lang={lang} tag={r.letters.join('')} extra={[unit, r.count > 1 ? t('auraRepeat', { n: r.count }) : ''].filter(Boolean).join(' · ')} />
            })}
          </ul>
          <Button data-testid="aura-start" className="mt-3 w-full" onClick={() => start(`${pick(f.name, lang)} · ${letters.join('')}`, items)}>
            <Play size={14} fill="currentColor" /> {t('auraStart')}
          </Button>
        </>
      )}
      <details className="mt-4">
        <summary className="label cursor-pointer">{t('auraAlphabet')}</summary>
        <ul className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1">
          {f.letters!.map((l) => (
            <li key={l.letter} className="flex min-w-0 items-center gap-1.5 text-[12px]">
              <span className="w-4 shrink-0 font-mono font-bold text-gold">{l.letter}</span>
              <span className="truncate text-muted">{exName(exOf(l.exId), lang)}</span>
            </li>
          ))}
        </ul>
      </details>
    </Card>
  )
}

function AuraDetail({ f }: { f: AuraFormat }) {
  const t = useT()
  const s = useApp()
  const lang = s.lang
  const [lv, setLv] = useAuraLevel()
  const role = (r: string) => (AURA.labels.role[r] ? pick(AURA.labels.role[r], lang) : r)
  return (
    <div data-testid="aura-detail">
      <Header title={pick(f.name, lang)} sub={pick(f.aura, lang)} back="#/train/aura" />
      <div className="flex flex-wrap gap-1.5">
        <Badge tone="muted">{t('auraFormatN', { n: f.number })}</Badge>
        <Badge tone="muted">{f.durationMin ? t('auraMin', { n: f.durationMin }) : t('auraSelfPaced')}</Badge>
        {f.rounds > 1 && <Badge tone="muted">{t('auraRounds', { n: f.rounds })}</Badge>}
        {f.equipment.map((e) => <Badge key={e} tone="muted">{t(`eq_${e}` as 'eq_none')}</Badge>)}
      </div>
      <p className="mt-3 text-[15px] font-semibold leading-snug" style={{ color: f.accent }}>{pick(f.tagline, lang)}</p>
      <p className="mt-2 text-[14px] leading-relaxed text-frost/90">{pick(f.summary, lang)}</p>
      <div className="mt-4"><LevelSwitch lv={lv} setLv={setLv} lang={lang} /></div>

      <SectionHead title={t('auraRules')} />
      <ol className="space-y-1.5">
        {f.rules.map((r, i) => <li key={i} className="flex gap-2.5 text-[13px] leading-snug text-muted"><span className="font-mono text-cyan">{i + 1}</span><span className="min-w-0">{pick(r, lang)}</span></li>)}
      </ol>

      {f.letters && <><SectionHead title={pick(f.name, lang)} /><SpellName f={f} lv={lv} lang={lang} /></>}

      {f.blocks && (
        <>
          <div className="mt-5 space-y-3">
            {f.blocks.map((b) => (
              <Card key={b.id} data-testid="aura-block" className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="title-hud min-w-0 truncate text-[14px]">{pick(b.title, lang)}</h3>
                  <span className="shrink-0 text-xs text-dim">{t('auraMin', { n: b.minutes })}</span>
                </div>
                <ul className="mt-2 divide-y divide-white/[0.05]">
                  {b.steps.map((st, j) => <MoveRow key={j} exId={st.exId} rx={st.rx[lv]} lv={lv} lang={lang} tag={st.minute ? `M${st.minute}` : undefined} extra={role(st.role)} />)}
                </ul>
              </Card>
            ))}
          </div>
          <Button data-testid="aura-start" className="mt-3 w-full" onClick={() => start(`${pick(f.name, lang)} · ${pick(AURA.labels.level[lv], lang)}`, formatItems(f, lv, lang))}>
            <Play size={14} fill="currentColor" /> {t('auraStart')}
          </Button>
        </>
      )}

      {f.tiers && (
        <div className="mt-5 space-y-3">
          {f.tiers.map((tr) => (
            <Card key={tr.id} data-testid="aura-tier" className="relative overflow-hidden p-4">
              <span className="absolute inset-y-0 left-0 w-[3px]" style={{ background: tr.accent, boxShadow: `0 0 14px ${tr.accent}aa` }} />
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge tone="muted">{`T${tr.tier} · ${pick(tr.colorName, lang)}`}</Badge>
                <Badge tone="muted">{tr.appLevels}</Badge>
                <Badge tone="muted">{t('auraLevels', { l: pick(AURA.labels.level[tr.suggestedLevel], lang) })}</Badge>
              </div>
              <h3 className="title-hud mt-2 text-[14px]" style={{ color: tr.accent }}>{pick(tr.name, lang)}</h3>
              <ul className="mt-1 divide-y divide-white/[0.05]">
                {tr.stations.map((st, j) => <MoveRow key={j} exId={st.exId} rx={st.rx[lv]} lv={lv} lang={lang} extra={pick(AURA.labels.pillar[st.pillar], lang)} />)}
              </ul>
              <p className="mt-2 rounded-lg border border-white/[0.07] bg-white/[0.03] px-2.5 py-1.5 text-[11.5px] leading-snug text-muted"><span className="font-semibold text-frost/80">{t('auraGate')}: </span>{pick(tr.gate, lang)}</p>
              <Button size="sm" variant="ghost" className="mt-2 w-full" onClick={() => start(`${pick(f.name, lang)} · T${tr.tier} ${pick(tr.name, lang)}`, formatItems(f, lv, lang, tr.tier))}>
                <Play size={14} fill="currentColor" /> {t('auraStartTier', { n: tr.tier })}
              </Button>
            </Card>
          ))}
        </div>
      )}

      <SectionHead title={t('auraNotation')} />
      <p className="text-[12px] leading-snug text-muted">{pick(AURA.labels.notation, lang)}</p>
      <p className="mt-3 flex gap-2 rounded-xl border border-gold/20 bg-gold/[0.05] px-3 py-2 text-[12px] leading-snug text-gold/90"><Sparkles size={14} className="mt-0.5 shrink-0" />{pick(AURA.labels.safety, lang)}</p>
    </div>
  )
}

export default function Aura({ id }: { id?: string }) {
  const t = useT()
  if (!id) return <AuraHome />
  const f = getFormat(id)
  if (!f) return <div><Header title={t('auraTitle')} back="#/train/aura" /><p className="text-muted">{t('empty')}</p></div>
  return <AuraDetail key={f.id} f={f} />
}

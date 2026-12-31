/**
 * Multi-section Biomechanics Breakdown card (refs 5–8: Vertical Pull, Landmine RDL, Human Lever, Nordic Curl).
 * Mobile-first at 390 px, D31 dark/gold/cyan styling, EN/HI/GU, HD poster export, AI disclaimer + Report link.
 * Backward-compatible: if an older backend response omits v2.breakdown, clean defaults are derived from v2 fields.
 */
import { useState } from 'react'
import { Activity, AlertTriangle, Anchor, ArrowRight, CheckCircle2, Flag, Save, Shield, TrendingUp, Zap } from 'lucide-react'
import { Badge, Button } from './ui'
import { useApp } from '../store/app'
import { useT } from '../i18n'
import { env } from '../lib/env'
import { fineName } from '../lib/muscleRoles'
import type { Fine } from '../lib/muscleAnatomy'
import type { FormV2Analysis, RoleV2 } from '../../supabase/functions/_shared/formV2.ts'
import { l3v, loadsFromV2 } from '../lib/formV2Core'
import { VC_COLORS } from '../lib/visualCoach'
import { renderBreakdownPoster } from '../lib/breakdownPoster'
import { sharePoster } from '../lib/poster'
import { loadWatermark } from '../lib/watermark'

type Tab = 'all' | 'muscles' | 'mechanics' | 'faults' | 'program'
const CONF_KEY = { low: 'v2ConfLow', medium: 'v2ConfMedium', high: 'v2ConfHigh' } as const

export function activationLevel(load: number): 'high' | 'med' | 'low' {
  if (load >= 70) return 'high'
  if (load >= 40) return 'med'
  return 'low'
}

function ReportAnalysis({ exercise, summary }: { exercise: string; summary: string }) {
  const t = useT()
  if (!env.supportEmail) return null
  const body = `Please review this D31 Analyze AI result:\n\nExercise: ${exercise}\nSummary: ${summary.slice(0, 600)}\n\nReason:`
  return (
    <a
      href={`mailto:${env.supportEmail}?subject=${encodeURIComponent('Report AI Analyze result')}&body=${encodeURIComponent(body)}`}
      data-testid="bd-report"
      className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.03] px-2 py-1 text-[10.5px] font-mono uppercase tracking-wider text-muted hover:border-white/25 hover:text-frost"
    >
      <Flag size={11} /> {t('bdReport')}
    </a>
  )
}

export function BiomechanicsBreakdown({ v2, left, composite, fileId }: { v2: FormV2Analysis; left: number | null; composite?: HTMLCanvasElement | null; fileId: string }) {
  const t = useT()
  const lang = useApp((s) => s.lang)
  const [tab, setTab] = useState<Tab>('all')
  const [posterMsg, setPosterMsg] = useState('')

  if (!v2.person_visible) {
    return <div className="card p-3.5 text-[13px] text-gold" data-testid="vc-card">{t('v2NoPerson')}</div>
  }

  const confRaw = t(CONF_KEY[v2.exercise.confidence])
  const conf = confRaw.charAt(0).toUpperCase() + confRaw.slice(1)
  const exName = l3v(v2.exercise.name, lang) || 'D31 Exercise'
  const phase = l3v(v2.movement_phase_label, lang) || v2.phase
  const bd = v2.breakdown
  const summary = l3v(bd?.summary, lang) || l3v(v2.coaching_summary, lang) || l3v(v2.mechanics, lang)
  const mechanics = l3v(v2.mechanics, lang) || l3v(v2.coaching_summary, lang)
  const anchor = l3v(bd?.anchor_point, lang) || t('bdDefaultAnchor')
  const forceVector = l3v(bd?.force_vector, lang) || l3v(v2.movement_path_cue, lang) || t('bdDefaultAnchor')
  const stability = l3v(bd?.stability_cue, lang) || t('bdDefaultStability')
  const prog = {
    strength: l3v(bd?.programming?.strength, lang) || t('bdDefaultStrength'),
    hypertrophy: l3v(bd?.programming?.hypertrophy, lang) || t('bdDefaultHypertrophy'),
    endurance: l3v(bd?.programming?.endurance, lang) || t('bdDefaultEndurance'),
  }
  const progression = {
    easier: l3v(bd?.progression?.easier, lang) || t('bdDefaultEasier'),
    harder: l3v(bd?.progression?.harder, lang) || t('bdDefaultHarder'),
  }
  const verdict = l3v(v2.verdict, lang) || l3v(v2.coaching_summary, lang)
  const loads = loadsFromV2(v2)

  const lvlLabel = (load: number) => {
    const lv = activationLevel(load)
    return lv === 'high' ? t('bdLvlHigh') : lv === 'med' ? t('bdLvlMed') : t('bdLvlLow')
  }

  const grouped: { role: RoleV2; title: string; items: { id: string; name: string; load: number }[] }[] = [
    { role: 'primary' as RoleV2, title: t('bdPrimeMovers'), items: v2.muscles.primary.map((m) => ({ id: m.id, name: fineName(m.id as Fine, lang), load: m.load })).sort((a, b) => b.load - a.load) },
    { role: 'secondary' as RoleV2, title: t('bdSecondaryMovers'), items: v2.muscles.secondary.map((m) => ({ id: m.id, name: fineName(m.id as Fine, lang), load: m.load })).sort((a, b) => b.load - a.load) },
    { role: 'stabilizer' as RoleV2, title: t('bdStabilizers'), items: v2.muscles.stabilizer.map((m) => ({ id: m.id, name: fineName(m.id as Fine, lang), load: m.load })).sort((a, b) => b.load - a.load) },
  ].filter((g) => g.items.length > 0)

  const show = (k: Exclude<Tab, 'all'>) => tab === 'all' || tab === k

  const saveHdPoster = async () => {
    setPosterMsg('')
    try {
      await loadWatermark().catch(() => null)
      const canvas = renderBreakdownPoster({
        title: exName,
        summary,
        phase,
        confidence: `${t('vcConfidence')}: ${conf}`,
        mechanics,
        anchor,
        forceVector,
        stability,
        muscles: loads.map((m) => ({ role: m.role, name: fineName(m.id as Fine, lang), load: m.load, level: lvlLabel(m.load) })),
        good: v2.form.appreciation.map((a) => l3v(a, lang)).filter(Boolean),
        faults: v2.form.warnings.map((w) => ({ severity: w.severity, issue: l3v(w.issue, lang), fix: l3v(w.fix, lang) })),
        programming: prog,
        progression,
        verdict,
        disclaimer: t('bdDisclaimer'),
        labels: {
          header: t('bdTitle'),
          muscles: t('bdActivationTitle'),
          mechanics: t('vcMechanics'),
          anchor: t('bdAnchor'),
          vector: t('bdForceVector'),
          stability: t('bdStability'),
          faults: t('bdFaultsTitle'),
          good: t('vcGood'),
          fix: t('v2Fix'),
          program: t('bdProgramTitle'),
          strength: t('bdStrength'),
          hypertrophy: t('bdHypertrophy'),
          endurance: t('bdEndurance'),
          easier: t('bdEasier'),
          harder: t('bdHarder'),
          verdict: t('vcVerdict'),
        },
        composite,
        v2,
      })
      ;(window as unknown as { __d31BreakdownPoster?: string }).__d31BreakdownPoster = canvas.toDataURL('image/png')
      const how = await sharePoster(canvas, 'd31-breakdown-' + fileId.slice(0, 6) + '.png')
      setPosterMsg(how === 'downloaded' ? t('bdPosterSaved') : '')
    } catch (e) {
      setPosterMsg(t('posterFail', { e: e instanceof Error ? e.message : String(e) }))
    }
  }

  const tabs: { id: Tab; label: string }[] = [
    { id: 'all', label: t('bdTabAll') },
    { id: 'muscles', label: t('bdTabMuscles') },
    { id: 'mechanics', label: t('bdTabMechanics') },
    { id: 'faults', label: t('bdTabFaults') },
    { id: 'program', label: t('bdTabProgram') },
  ]

  return (
    <div className="card overflow-hidden p-4 scroll-mt-24" data-testid="vc-card">
      {/* Header */}
      <div className="flex items-center gap-2">
        <span className="h-px flex-1 bg-cyan/30" />
        <span className="font-mono text-[10.5px] font-bold uppercase tracking-[0.2em] text-cyan">{t('bdTitle')}</span>
        <span className="h-px flex-1 bg-cyan/30" />
      </div>

      {/* Hero: Exercise + Phase + Confidence + 1-line Summary */}
      <div className="mt-3 rounded-2xl border border-white/10 bg-[#070a10] p-3.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="title-hud text-[18px] font-bold uppercase leading-tight text-white">{exName}</h3>
            {phase && <p className="mt-0.5 font-mono text-[10.5px] uppercase tracking-wider text-gold">{phase}</p>}
          </div>
          <Badge tone={v2.exercise.confidence === 'high' ? 'ok' : v2.exercise.confidence === 'medium' ? 'cyan' : 'gold'}>
            {conf}
          </Badge>
        </div>
        {summary && <p className="mt-2 text-[13px] leading-snug text-frost/90">{summary}</p>}
      </div>

      {/* Slide filter tabs */}
      <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1" role="tablist" data-testid="bd-tabs">
        {tabs.map((tb) => (
          <button
            key={tb.id}
            role="tab"
            aria-selected={tab === tb.id}
            data-testid={`bd-tab-${tb.id}`}
            onClick={() => setTab(tb.id)}
            className={`shrink-0 rounded-xl border px-2.5 py-1.5 font-mono text-[10.5px] font-bold uppercase tracking-wider transition ${tab === tb.id ? 'border-cyan/60 bg-cyan/15 text-white' : 'border-white/10 bg-white/[0.03] text-muted'}`}
          >
            {tb.label}
          </button>
        ))}
      </div>

      {/* 01 · Muscle Activation Map (% / High·Med·Low) */}
      {show('muscles') && grouped.length > 0 && (
        <section className="mt-3 rounded-2xl border border-white/10 bg-[#080c14] p-3.5" data-testid="bd-muscles">
          <div className="mb-2.5 flex items-center gap-1.5 font-mono text-[10.5px] font-bold uppercase tracking-[0.16em] text-white">
            <Activity size={13} className="text-gold" /> <span>01 · {t('bdActivationTitle')}</span>
          </div>
          <div className="space-y-3">
            {grouped.map((g) => (
              <div key={g.role}>
                <div className="mb-1.5 flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider" style={{ color: VC_COLORS[g.role] }}>
                  <span className="h-2 w-2 rounded-full" style={{ background: VC_COLORS[g.role] }} />
                  {g.title}
                </div>
                <div className="space-y-2">
                  {g.items.map((m) => (
                    <div key={m.id}>
                      <div className="flex items-baseline justify-between gap-2 text-[12.5px]">
                        <span className="truncate font-semibold text-frost">{m.name}</span>
                        <span className="shrink-0 font-mono text-[11px] font-bold" style={{ color: VC_COLORS[g.role] }}>
                          {m.load}% · {lvlLabel(m.load)}
                        </span>
                      </div>
                      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                        <div className="h-full rounded-full" style={{ width: `${Math.max(4, m.load)}%`, background: VC_COLORS[g.role] }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <p className="mt-2.5 text-[10.5px] text-dim">{t('v2EstimateNote')}</p>
        </section>
      )}

      {/* 02 · Anchor Point, Force Vector, Stability & Mechanics */}
      {show('mechanics') && (
        <section className="mt-3 rounded-2xl border border-white/10 bg-[#080c14] p-3.5" data-testid="bd-mechanics">
          <div className="mb-2.5 flex items-center gap-1.5 font-mono text-[10.5px] font-bold uppercase tracking-[0.16em] text-white">
            <Zap size={13} className="text-cyan" /> <span>02 · {t('vcMechanics')}</span>
          </div>
          <div className="space-y-2.5 text-[13px] leading-snug">
            {mechanics && <p className="text-frost/95">{mechanics}</p>}
            <div className="rounded-xl border border-cyan/25 bg-cyan/[0.06] p-2.5">
              <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-cyan">
                <Anchor size={12} /> {t('bdAnchor')}
              </div>
              <p className="mt-1 text-[12.5px] text-frost/95">{anchor}</p>
            </div>
            <div className="rounded-xl border border-gold/25 bg-gold/[0.06] p-2.5">
              <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-gold">
                <ArrowRight size={12} /> {t('bdForceVector')}
              </div>
              <p className="mt-1 text-[12.5px] text-frost/95">{forceVector}</p>
            </div>
            <div className="rounded-xl border border-ok/25 bg-ok/[0.06] p-2.5">
              <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-ok">
                <Shield size={12} /> {t('bdStability')}
              </div>
              <p className="mt-1 text-[12.5px] text-frost/95">{stability}</p>
            </div>
          </div>
        </section>
      )}

      {/* 03 · Form Check & Detected Faults */}
      {show('faults') && (
        <section className="mt-3 rounded-2xl border border-white/10 bg-[#080c14] p-3.5" data-testid="bd-faults">
          <div className="mb-2.5 flex items-center gap-1.5 font-mono text-[10.5px] font-bold uppercase tracking-[0.16em] text-white">
            <AlertTriangle size={13} className="text-gold" /> <span>03 · {t('bdFaultsTitle')}</span>
          </div>
          {v2.form.appreciation.length > 0 && (
            <div className="mb-2.5">
              <div className="mb-1 flex items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-wider text-ok">
                <CheckCircle2 size={12} /> {t('vcGood')}
              </div>
              <ul className="space-y-1 text-[13px] text-frost/95">
                {v2.form.appreciation.map((a, i) => <li key={i}>• {l3v(a, lang)}</li>)}
              </ul>
            </div>
          )}
          {(v2.okay ?? []).length > 0 && (
            <div className="mb-2.5 border-t border-white/10 pt-2">
              <div className="mb-1 font-mono text-[10px] font-bold uppercase tracking-wider text-gold">{t('vcOkay')}</div>
              <ul className="space-y-1 text-[12.5px] text-frost/90">
                {(v2.okay ?? []).map((a, i) => <li key={i}>• {l3v(a, lang)}</li>)}
              </ul>
            </div>
          )}
          <div className="border-t border-white/10 pt-2">
            <div className="mb-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-bad">{t('vcAttention')}</div>
            {v2.form.warnings.length > 0 ? (
              <ul className="space-y-2">
                {v2.form.warnings.map((w, i) => (
                  <li key={i} className="rounded-xl border border-white/10 bg-white/[0.03] p-2.5 text-[12.5px] leading-snug">
                    <div className="flex items-center justify-between gap-2">
                      <span className={w.severity === 'major' ? 'font-semibold text-bad' : 'font-semibold text-warn'}>
                        {l3v(w.issue, lang)}
                      </span>
                      <span className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-[9.5px] font-bold uppercase ${w.severity === 'major' ? 'bg-bad/20 text-bad' : 'bg-gold/20 text-gold'}`}>
                        {w.severity === 'major' ? t('bdMajor') : t('bdMinor')}
                      </span>
                    </div>
                    <p className="mt-1 text-frost/90"><b className="text-cyan">{t('v2Fix')}:</b> {l3v(w.fix, lang)}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[12.5px] text-dim">{t('vcNone')}</p>
            )}
          </div>
        </section>
      )}

      {/* 04 · Programming Protocol & Progression Ladder */}
      {show('program') && (
        <section className="mt-3 rounded-2xl border border-white/10 bg-[#080c14] p-3.5" data-testid="bd-program">
          <div className="mb-2.5 flex items-center gap-1.5 font-mono text-[10.5px] font-bold uppercase tracking-[0.16em] text-white">
            <TrendingUp size={13} className="text-cyan" /> <span>04 · {t('bdProgramTitle')}</span>
          </div>
          <div className="divide-y divide-white/10 overflow-hidden rounded-xl border border-white/10 bg-white/[0.02]">
            {([
              [t('bdStrength'), prog.strength, 'text-bad'],
              [t('bdHypertrophy'), prog.hypertrophy, 'text-gold'],
              [t('bdEndurance'), prog.endurance, 'text-ok'],
            ] as const).map(([label, val, cls]) => (
              <div key={label} className="grid grid-cols-[96px_1fr] items-start gap-2 px-3 py-2 text-[12px] leading-snug">
                <span className={`font-mono text-[10px] font-bold uppercase tracking-wider ${cls}`}>{label}</span>
                <span className="text-frost/95">{val}</span>
              </div>
            ))}
          </div>

          <div className="mt-3">
            <div className="mb-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-muted">{t('bdProgressionTitle')}</div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <div className="rounded-xl border border-ok/25 bg-ok/[0.05] p-2.5">
                <div className="font-mono text-[9.5px] font-bold uppercase tracking-wider text-ok">{t('bdEasier')}</div>
                <p className="mt-1 text-[12px] leading-snug text-frost/90">{progression.easier}</p>
              </div>
              <div className="rounded-xl border border-bad/25 bg-bad/[0.05] p-2.5">
                <div className="font-mono text-[9.5px] font-bold uppercase tracking-wider text-bad">{t('bdHarder')}</div>
                <p className="mt-1 text-[12px] leading-snug text-frost/90">{progression.harder}</p>
              </div>
            </div>
          </div>

          {(v2.next_step ?? []).length > 0 && (
            <div className="mt-3 border-t border-white/10 pt-2.5">
              <div className="mb-1 font-mono text-[10px] font-bold uppercase tracking-wider text-cyan">{t('vcNext')}</div>
              <ul className="space-y-1 text-[12.5px] text-frost/90">
                {(v2.next_step ?? []).map((n, i) => <li key={i}>• {l3v(n, lang)}</li>)}
              </ul>
            </div>
          )}
        </section>
      )}

      {/* Verdict */}
      {verdict && (
        <div className="mt-3 scroll-mt-24 scroll-mb-32 rounded-2xl border border-gold/40 bg-gold/[0.08] p-3.5" data-testid="bd-verdict">
          <div className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-gold">{t('vcVerdict')}</div>
          <p className="mt-1 text-[13.5px] font-semibold leading-snug text-white">{verdict}</p>
        </div>
      )}

      {/* Save HD Breakdown Poster */}
      <div className="mt-3">
        <Button className="w-full" variant="outline" data-testid="bd-save-poster" onClick={saveHdPoster}>
          <Save size={15} /> {t('bdSavePoster')}
        </Button>
        {posterMsg && <p className="mt-1.5 text-center text-[11.5px] text-ok">{posterMsg}</p>}
      </div>

      {/* Footer: AI disclaimer + Report + Remaining quota */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5 text-[10.5px] text-dim">
        <span data-testid="bd-disclaimer">{t('bdDisclaimer')}</span>
        <div className="flex items-center gap-2">
          {left !== null && <Badge tone={left > 0 ? 'violet' : 'bad'} data-testid="vc-left">{t('vcLeft', { n: left })}</Badge>}
          <ReportAnalysis exercise={exName} summary={verdict || summary} />
        </div>
      </div>
    </div>
  )
}

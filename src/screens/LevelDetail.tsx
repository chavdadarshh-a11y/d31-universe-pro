import { RotateCcw } from 'lucide-react'
import { useT } from '../i18n'
import { Badge, Card, Header } from '../components/ui'
import { GateBars, Hexagon, LBadge, PILLAR_LAYER, layerText, useLevel } from '../components/Level'
import { PILLARS, PILLAR_COLOR } from '../data/levels'
import { pillarNext } from '../lib/levels'
import { navigate } from '../lib/router'

/** #/level — My Level: 6-pillar hexagon + one card per pillar with its next upgrade gates. */
export function LevelDetail() {
  const t = useT()
  const lv = useLevel()
  return (
    <div data-testid="level-screen">
      <Header title={t('lvTitle')} back />
      <Card className="p-4">
        <div className="flex items-center gap-3">
          <LBadge n={lv.overall} big />
          <div className="min-w-0 flex-1">
            <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-cyan/85">{t('lvOverall')}</div>
            <div className="text-[13px] leading-snug text-muted">{lv.taken ? t('quizResultSub') : t('lvFindSub')}</div>
          </div>
        </div>
        <div className="mt-2"><Hexagon levels={lv.levels} /></div>
        {!lv.taken && <button data-testid="level-quiz" onClick={() => navigate('/setup?quiz=1')} className="mt-1 w-full rounded-xl border border-gold/40 bg-gold/10 py-2.5 text-[13.5px] font-bold text-gold">{t('lvFind')}</button>}
      </Card>
      <div className="mt-3 space-y-3">
        {PILLARS.map((p) => {
          const next = pillarNext(p, lv.levels[p], lv.ctx)
          return (
            <Card key={p} data-testid={`pillar-${p}`} className="relative overflow-hidden p-4">
              <span className="absolute inset-y-0 left-0 w-[3px]" style={{ background: PILLAR_COLOR[p], boxShadow: `0 0 12px ${PILLAR_COLOR[p]}` }} />
              <div className="flex items-center gap-2">
                <span className="font-ui text-[18px] font-extrabold" style={{ color: PILLAR_COLOR[p] }}>L{lv.levels[p]}</span>
                <span className="title-hud min-w-0 flex-1 truncate text-[14px]">{t(`pl_${p}`)}</span>
                <Badge tone="cyan">{layerText(PILLAR_LAYER[p], t)}</Badge>
              </div>
              <p className="mt-1.5 text-[12.5px] leading-snug text-muted">→ {t(`plc_${p}`)}</p>
              {next.length ? <div className="mt-3"><div className="label mb-1.5">{t('gateLine', { a: lv.levels[p], b: lv.levels[p] + 1, g: '' }).replace(/:\s*$/, '')}</div><GateBars list={next} /></div> : <p className="mt-2 text-[12px] text-gold">{t('lvMax')}</p>}
            </Card>
          )
        })}
      </div>
      <div className="mt-4 flex items-center justify-between gap-2 text-[12.5px]">
        {lv.taken && <button data-testid="level-retake" onClick={() => navigate('/setup?quiz=1')} className="flex items-center gap-1 font-semibold text-cyan"><RotateCcw size={13} /> {t('quizRetake')}</button>}
        <span className="text-dim">{t('testDaySoon')}</span>
      </div>
      <p className="mt-3 text-[11.5px] leading-snug text-dim">{t('lvGuide')}</p>
    </div>
  )
}

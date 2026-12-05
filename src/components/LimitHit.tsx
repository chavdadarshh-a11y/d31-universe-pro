import { Lock } from 'lucide-react'
import { useT } from '../i18n'
import { useApp } from '../store/app'
import { navigate } from '../lib/router'
import { LIMITS } from '../config/limits'
import { nextTier } from '../lib/limits'
import { trialDay } from '../lib/trial'
import { TRIAL } from '../config/plans'
import type { LimitKey } from '../config/limits'
import type { StringKey } from '../i18n/strings'

const MSG: Record<LimitKey, StringKey> = { scans: 'limScans', coach: 'limCoach', clips: 'limClips', pdfs: 'limPdfs', photos: 'limPhotos' }

/** Small, honest card shown ONLY when a daily limit is reached. No timers, no counters, no popups. */
export function LimitHit({ kind, cap, className = '' }: { kind: LimitKey; cap: number; className?: string }) {
  const t = useT()
  useApp((s) => s.membership)
  const nx = nextTier()
  const nxCap = nx ? LIMITS[nx][kind] : null
  return (
    <div data-testid={`limit-${kind}`} className={`card flex items-start gap-2.5 border-gold/30 p-3 text-[12.5px] leading-snug ${className}`}>
      <Lock size={15} className="mt-0.5 shrink-0 text-gold" />
      <div className="min-w-0 flex-1">
        <div className="font-semibold">{t(MSG[kind], { n: cap })}</div>
        <div className="mt-0.5 text-muted">
          {nx ? (nxCap === null ? t('limNextAll', { p: t(`plan_${nx}`) }) : t('limNext', { p: t(`plan_${nx}`), n: nxCap })) + ' ' : ''}{t('limReset')}
        </div>
        {nx && <button data-testid={`limit-${kind}-plans`} onClick={() => navigate('/membership')} className="mt-1.5 min-h-[32px] text-[12px] font-semibold text-gold underline-offset-2 hover:underline">{t('limPlans')} →</button>}
      </div>
    </div>
  )
}

/** "Free trial: X days left" — tiny label, only while the trial runs. */
export function TrialLabel({ className = '' }: { className?: string }) {
  const t = useT()
  useApp((s) => s.membership)
  const d = trialDay()
  if (d === null) return null
  const left = TRIAL.days - d + 1
  return (
    <span data-testid="trial-left" className={`inline-flex items-center rounded-full border border-gold/30 bg-gold/10 px-2 py-0.5 font-mono text-[10.5px] tracking-wide text-gold ${className}`}>
      {left <= 1 ? t('trialLeft1') : t('trialLeft', { n: left })}
    </span>
  )
}

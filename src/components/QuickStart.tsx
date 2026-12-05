import { BookOpen, Camera } from 'lucide-react'
import { useT } from '../i18n'
import { navigate } from '../lib/router'

/** Home: one compact card, two one-tap starts — the Squat Check camera game and the exercise library (existing routes only). */
export function QuickStartCard() {
  const t = useT()
  return (
    <section data-testid="quick-start" className="card mt-3 p-3">
      <div className="font-mono text-[9.5px] uppercase tracking-[0.24em] text-gold/90">{t('qsTitle')}</div>
      <div className="mt-2 grid grid-cols-2 gap-2">
        <button data-testid="qs-squat" onClick={() => navigate('/train/game/squatcheck')} className="flex min-h-[64px] items-center gap-2 rounded-2xl border border-cyan/35 bg-cyan/[0.04] p-2 text-left shadow-[inset_0_0_18px_-10px_rgba(34,211,238,0.6)] hover:border-cyan/70">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl border border-cyan/30 bg-cyan/10 text-cyan"><Camera size={18} /></span>
          <span className="min-w-0 flex-1">
            <span className="block text-[13px] font-bold leading-tight">{t('mg_squatcheck')}</span>
            <span className="mt-0.5 block text-[11px] leading-snug text-muted">{t('qsSquatSub')}</span>
          </span>
        </button>
        <button data-testid="qs-library" onClick={() => navigate('/library')} className="flex min-h-[64px] items-center gap-2 rounded-2xl border border-gold/40 bg-gold/[0.05] p-2 text-left hover:border-gold/70">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl border border-gold/40 bg-gold/10 text-gold"><BookOpen size={18} /></span>
          <span className="min-w-0 flex-1">
            <span className="block text-[13px] font-bold leading-tight">{t('qsLibTitle')}</span>
            <span className="mt-0.5 block text-[11px] leading-snug text-muted">{t('qsLibSub')}</span>
          </span>
        </button>
      </div>
    </section>
  )
}

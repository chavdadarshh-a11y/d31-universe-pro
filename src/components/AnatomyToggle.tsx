import { useState } from 'react'
import { BodyMap } from './BodyMap'
import { useT } from '../i18n'
import type { MuscleId } from '../types'

/** Exercise clip box: small Photo | Anatomy pill. Anatomy = muscle drawing (primary red, secondary yellow) in the same box. */
export function AnatomyToggle({ primary, secondary }: { primary: MuscleId[]; secondary: MuscleId[] }) {
  const t = useT()
  const [anat, setAnat] = useState(false)
  const stop = (e: React.SyntheticEvent) => e.stopPropagation()
  return (
    <>
      {anat && (
        <div data-testid="anatomy-view" onClick={stop} className="absolute inset-0 z-[4] flex items-center bg-[#070b14] px-3 pt-8">
          <BodyMap primary={primary} secondary={secondary} frontLabel={t('front')} backLabel={t('backView')} colors={{ primary: '#ef4444', secondary: '#facc15' }} className="w-full" />
        </div>
      )}
      <div data-testid="anatomy-toggle" role="tablist" onClick={stop} className="absolute left-3 top-3 z-[5] flex overflow-hidden rounded-full border border-white/15 bg-[#0b1220]/85 p-0.5 font-mono text-[10px] font-bold uppercase tracking-wider backdrop-blur">
        {([false, true] as const).map((a) => (
          <button key={String(a)} role="tab" aria-selected={anat === a} data-testid={a ? 'anat-anatomy' : 'anat-photo'} onClick={(e) => { e.stopPropagation(); setAnat(a) }} className={`rounded-full px-2.5 py-1 ${anat === a ? 'bg-cyan text-[#041016]' : 'text-frost/80'}`}>
            {a ? t('anAnatomy') : t('anPhoto')}
          </button>
        ))}
      </div>
    </>
  )
}

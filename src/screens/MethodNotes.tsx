import { ExternalLink, ShieldCheck } from 'lucide-react'
import { Card, Header, Label } from '../components/ui'
import { useApp } from '../store/app'
import { useT } from '../i18n'
import { navigate } from '../lib/router'
import { isOwner } from '../lib/owner'
import { METHOD_NOTES, METHOD_RULES } from '../config/methodNotes'

/** Darshan's own NotebookLM notebooks — shown to the owner only (they are private Google notebooks, not for other users). */
const NB = 'https://notebook.google.com/notebook/'
const OWNER_NOTEBOOKS: { name: string; id: string }[] = [
  { name: 'D31 Product, Launch & AI Blueprint (7 Docs)', id: '94554b5b-bc6c-4eca-b0ee-98dce0f74551' },
  { name: 'D31 Client Programs & PT Plans (10 PDFs)', id: '1125ccf5-b640-4f0b-8f37-7ed2c92d137e' },
  { name: 'D31 Knowledge: Strength, Arms, Back & Legs (10 PDFs)', id: '2f483d4b-49bc-4f15-a503-52cf3d0e96d6' },
  { name: 'D31 Knowledge: Handstand, Inversion & Splits (8 PDFs)', id: '5c258d75-6da0-4d58-bfb2-fdd6d71718c3' },
  { name: 'D31 launch plan', id: '10b27a90-6272-4581-a095-004131f3e564' },
  { name: 'D31. Website photos details', id: 'f5adff11-3902-47d3-b655-7d9b1bdea62a' },
]

/** D31 Method (t275u): the analysis protocol + movement notes from Darshan's NotebookLM notebooks. Opened from the Knowledge screen / Library › Learn. */
export function MethodNotes() {
  const t = useT()
  const lang = useApp((s) => s.lang)
  const user = useApp((s) => s.user)
  return (
    <div data-testid="method-notes">
      <Header title={t('methodTitle')} sub={t('methodSub')} back="#/knowledge" />
      <Card className="p-4">
        <div className="mb-2 flex items-center gap-2"><ShieldCheck size={16} className="text-cyan" /><Label>{t('methodRulesTitle')}</Label></div>
        <ol className="space-y-2 pl-1" data-testid="method-rules">
          {METHOD_RULES.map((r, i) => (
            <li key={i} className="flex gap-2 text-[13.5px] leading-snug text-frost"><span className="mt-[1px] w-5 shrink-0 text-right font-mono text-[11px] font-bold text-gold">{i + 1}</span><span>{r[lang]}</span></li>
          ))}
        </ol>
      </Card>
      <div className="label mb-2 mt-4">{t('methodNotesTitle')}</div>
      <div className="space-y-3" data-testid="method-moves">
        {METHOD_NOTES.map((n) => (
          <Card key={n.post} className="p-4">
            <div className="font-mono text-[11px] font-bold text-gold">#{n.post}</div>
            <div className="text-[15px] font-bold text-frost">{n.title[lang]}</div>
            {n.summary && <p className="mt-1 text-[13px] leading-snug text-muted">{n.summary[lang]}</p>}
            <ul className="mt-2 list-disc space-y-1 pl-5 text-[13px] leading-snug text-frost">
              {n.cues.map((c, i) => <li key={i}>{c[lang]}</li>)}
            </ul>
            <button type="button" data-testid={`method-open-${n.post}`} onClick={() => navigate(`/knowledge/${n.post}`)} className="mt-3 flex min-h-[40px] items-center rounded-xl border border-cyan/30 bg-cyan/[0.06] px-3 text-[12.5px] font-semibold text-cyan">{t('methodOpenPost', { n: n.post })}</button>
          </Card>
        ))}
      </div>
      <p className="mt-3 text-center font-mono text-[10.5px] text-dim">{t('methodSource')} · {t('methodGuide')}</p>
      {isOwner(user) && (
        <Card className="mt-4 p-4" data-testid="method-owner-notebooks">
          <Label>NotebookLM · owner only</Label>
          <ul className="mt-2 space-y-1.5">
            {OWNER_NOTEBOOKS.map((n) => (
              <li key={n.id}><a href={NB + n.id} target="_blank" rel="noreferrer" className="flex min-h-[36px] items-center gap-2 text-[13px] text-cyan"><ExternalLink size={14} className="shrink-0" /><span>{n.name}</span></a></li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  )
}

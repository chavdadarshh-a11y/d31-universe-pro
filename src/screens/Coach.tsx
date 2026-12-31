import { useEffect, useRef, useState } from 'react'
import { Send, Sparkles, CalendarClock, Flag } from 'lucide-react'
import { env } from '../lib/env'
import { useApp } from '../store/app'
import { useT } from '../i18n'
import { Badge, Button, Header, Label } from '../components/ui'
import { isLive } from '../lib/env'
import { canSpend, spend, useLimit } from '../lib/limits'
import { LimitHit } from '../components/LimitHit'
import { exOf, exName } from '../data/exercises'
import { askCoach, buildLogSummary, COACH_CTX_KEY, NEXT_HEADERS, profileLine, suggestNext, type CoachMsg, type CoachReply } from '../lib/ai/coach'

/** Google Play generative-AI policy: every AI reply can be reported. Opens an email to the app's support address with the reply text; nothing is sent by the app itself. */
function ReportReply({ text }: { text: string }) {
  const showToast = useApp((s) => s.showToast)
  const body = `Please review this AI Coach reply:\n\n${text.slice(0, 1500)}`
  return (
    <a
      href={`mailto:${env.supportEmail}?subject=${encodeURIComponent('Report AI Coach reply')}&body=${encodeURIComponent(body)}`}
      data-testid="coach-report"
      onClick={() => showToast('Thanks, reported')}
      className="mt-1 inline-flex items-center gap-1 px-1 text-[11px] text-dim hover:text-muted"
    >
      <Flag size={11} /> Report
    </a>
  )
}

const NEXT_I18N = { FOCUS: 'h_FOCUS', SESSION: 'h_SESSION', PROGRESSION: 'h_PROGRESSION', WHY: 'h_WHY', CONFIDENCE: 'h_CONFIDENCE' } as const

/** AI coach (beta): chat in the user's language + next session from their own log. Server-side Gemini only. */
export default function Coach() {
  const t = useT()
  const s = useApp()
  const [msgs, setMsgs] = useState<CoachMsg[]>([])
  const [text, setText] = useState('')
  const [busy, setBusy] = useState<'' | 'chat' | 'next'>('')
  const [err, setErr] = useState<string | null>(null)
  const [off, setOff] = useState(false)
  const [left, setLeft] = useState<number | null>(null)
  const [next, setNext] = useState<CoachReply | null>(null)
  const [checkCtx, setCheckCtx] = useState<string>('')
  const end = useRef<HTMLDivElement>(null)
  const canAi = isLive && !!s.user
  const qLim = useLimit('coach')
  const [qHit, setQHit] = useState(false)
  const log = buildLogSummary(s.sessions, (id) => exName(exOf(id), 'en'))

  useEffect(() => {
    try { const c = sessionStorage.getItem(COACH_CTX_KEY); if (c) { setCheckCtx(c); sessionStorage.removeItem(COACH_CTX_KEY) } } catch { /* ignore */ }
  }, [])
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }) }, [msgs.length, busy])

  const context = () => [`Profile: ${profileLine(s.profile)}`, log && `Recent workouts:\n${log.split('\n').slice(0, 3).join('\n')}`, checkCtx && `Latest form check result:\n${checkCtx}`].filter(Boolean).join('\n')

  const handle = (r: CoachReply | null) => {
    if (!r) { setOff(true); return null }
    if (r.notConfigured) { setOff(true); return null }
    if (typeof r.remaining === 'number') setLeft(r.remaining)
    return r
  }

  const send = async () => {
    const q = text.trim()
    if (!q || busy || !canAi) return
    if (!canSpend('coach')) { setQHit(true); return } // daily Coach-question limit (config/limits.ts) — checked here, spent only after a successful reply
    const list: CoachMsg[] = [...msgs, { role: 'user', text: q }]
    setMsgs(list); setText(''); setErr(null); setBusy('chat')
    try {
      const r = handle(await askCoach(list, s.lang, context()))
      if (r) { setMsgs([...list, { role: 'coach', text: r.reply }]); void spend('coach') }
    } catch (e) { setErr(e instanceof Error ? e.message : String(e)) } finally { setBusy('') }
  }

  const plan = async () => {
    if (busy || !canAi || !log) return
    if (!canSpend('coach')) { setQHit(true); return }
    setErr(null); setBusy('next'); setNext(null)
    try {
      const r = handle(await suggestNext(log, s.lang, profileLine(s.profile), text.trim() || undefined))
      if (r) { setNext(r); void spend('coach') }
    } catch (e) { setErr(e instanceof Error ? e.message : String(e)) } finally { setBusy('') }
  }

  const signIn = () => void import('../lib/loginAsk').then((m) => m.askLogin('progress', true))

  return (
    <div data-testid="coach">
      <Header title={t('coachTitle')} back="#/analyze" sub={t('coachSub')} />
      {left !== null && <div className="mb-2 flex justify-end"><Badge tone={left > 0 ? 'violet' : 'bad'}>{t('coachLeft', { n: left })}</Badge></div>}
      {!canAi && (
        <div className="glass-panel p-4 text-[13px] text-gold" data-testid="coach-gate">
          {isLive ? t('coachGuest') : t('coachOff')}
          {isLive && <Button className="mt-3 w-full" size="sm" onClick={signIn}>{t('signIn')}</Button>}
        </div>
      )}
      {off && <p className="glass-panel mt-3 p-3 text-[13px] text-gold" data-testid="coach-off">{t('coachOff')}</p>}

      {/* guests: no disabled-looking buttons or text box — just the clear sign-in card above */}
      {canAi && <>
      <section className="glass-panel mt-3 p-4">
        <div className="flex items-center gap-2"><CalendarClock size={16} className="text-gold" /><Label>{t('coachNext')}</Label></div>
        <p className="mt-1 text-[12px] text-muted">{log ? t('coachNextSub') : t('coachNextNeedLog')}</p>
        <Button className="mt-3 w-full" data-testid="coach-next" disabled={!canAi || !log || !!busy} onClick={() => void plan()}>
          <Sparkles size={16} /> {busy === 'next' ? t('coachThinking') : t('coachNext')}
        </Button>
        {next && (
          <div className="mt-3 space-y-2" data-testid="coach-next-result">
            {next.sections && NEXT_HEADERS.some((h) => next.sections?.[h]) ? NEXT_HEADERS.filter((h) => next.sections?.[h]).map((h) => (
              <div key={h} className="card p-3">
                <div className="label text-cyan">{t(NEXT_I18N[h])}</div>
                <p className="mt-1 whitespace-pre-line text-[14px] leading-relaxed text-frost/95">{next.sections![h]!.replace(/^\s*[-*]\s*/gm, '• ').replace(/\*\*/g, '')}</p>
              </div>
            )) : <div className="card whitespace-pre-line p-3 text-[14px] leading-relaxed">{next.reply}</div>}
            <ReportReply text={next.reply} />
          </div>
        )}
      </section>

      <section className="glass-panel mt-3 p-4">
        {checkCtx && <p className="mb-2 rounded-xl border border-cyan/20 bg-cyan/[0.05] px-3 py-2 text-[12px] text-cyan" data-testid="coach-ctx">{t('coachFromCheck')}</p>}
        <div className="space-y-2" data-testid="coach-msgs">
          {msgs.map((m, i) => (
            <div key={i} className={`max-w-[88%] ${m.role === 'user' ? 'ml-auto' : ''}`}>
              <div className={`whitespace-pre-line rounded-2xl px-3 py-2 text-[14px] leading-relaxed ${m.role === 'user' ? 'border border-gold/30 bg-gold/10 text-frost' : 'card text-frost/95'}`}>
                {m.text.replace(/\*\*/g, '')}
              </div>
              {m.role === 'coach' && <ReportReply text={m.text} />}
            </div>
          ))}
          {busy === 'chat' && <p className="text-[12.5px] text-muted">{t('coachThinking')}</p>}
          <div ref={end} />
        </div>
        <div className="mt-3 flex items-end gap-2">
          <textarea className="field min-h-[48px] flex-1 resize-none" data-testid="coach-input" placeholder={t('coachPh')} value={text} maxLength={1500}
            onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void send() } }} />
          <Button aria-label={t('coachSend')} data-testid="coach-send" disabled={!canAi || !text.trim() || !!busy} onClick={() => void send()}><Send size={16} /></Button>
        </div>
        {qHit && qLim.cap !== null && <LimitHit kind="coach" cap={qLim.cap} className="mt-3" />}
        {err && <p className="mt-2 text-[13px] text-bad" data-testid="coach-err">{err}</p>}
        <p className="mt-3 text-[11.5px] leading-snug text-dim">{t('coachNote')}</p>
      </section>
      </>}
      {!canAi && <p className="mt-3 px-1 text-[11.5px] leading-snug text-dim">{t('coachNote')}</p>}
    </div>
  )
}

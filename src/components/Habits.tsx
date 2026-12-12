import { useEffect, useMemo, useRef, useState } from 'react'
import { Bell, BellOff, Check, Flame, Play, Share2, Download, Sparkles, ChevronRight, ChevronDown, ChevronUp, Settings2 } from 'lucide-react'
import { useApp } from '../store/app'
import { useSettings } from '../store/settings'
import { useT } from '../i18n'
import { Button, Sheet } from './ui'
import { openClip } from './hud'
import { navigate } from '../lib/router'
import { exOf, exName } from '../data/exercises'
import { estimateMinutes } from '../lib/plan'
import { startWorkout } from '../lib/workout'
import { dayKey } from '../lib/util'
import { bestStreak, dailyPlan, isDoneOn, streak, weekStrip } from '../lib/habits'
import { cloud } from '../lib/cloud'
import { askLogin } from '../lib/loginAsk'
import { askNotificationPermission, reminderSupport } from '../lib/reminders'
import { drawShareCard, shareOrDownload } from '../lib/shareCard'
import { useKnowledge, visiblePosts, kImg, postLabel, realTitle } from '../lib/knowledge'
import { APP_URL, SITE_URL } from '../config/site'
import { PostImg } from './PostPhoto'
import { igPoster } from './IgLoop'
import { useSeesBlurredPhotos } from '../lib/postBlur'
import { DeloadCard, LevelCard, useLevel } from './Level'

const SEEN = 'd31-new-seen'

/** Newest D31 post (highest number with real files) — on Today, below the hero and the daily plan. */
export function NewPostCard() {
  const t = useT()
  const seenAi = useSeesBlurredPhotos()
  const lang = useApp((s) => s.lang)
  const { data } = useKnowledge()
  const post = useMemo(() => {
    const list = visiblePosts(data).filter((p) => !p.locked).sort((a, b) => b.number - a.number)
    // Darshan's newest Instagram post (#501–#509 block, e.g. #509) leads; Drive-only numbers above it (#544+) are older posts renumbered for display
    const ig = list.find((p) => p.ig && !p.coach && realTitle(p, lang))
    if (ig) return ig
    // newest post that already has a title; an untitled Drive folder ("599. ...") never shows as "#599 · #599"
    return list.find((p) => realTitle(p, lang)) ?? list[0]
  }, [data, lang])
  const [seen] = useState(() => { try { return localStorage.getItem(SEEN) } catch { return null } })
  if (!post) return null
  const isNew = seen !== post.id
  const open = () => { try { localStorage.setItem(SEEN, post.id) } catch { /* ignore */ } navigate(`/knowledge/${post.number}`) }
  const vids = Object.values(post.videos).reduce((n, xs) => n + xs.length, 0)
  return (
    <button data-testid="new-post" data-post={post.number} onClick={open} className="neon-border relative mt-4 flex w-full items-center gap-3 overflow-hidden rounded-2xl bg-[#0b1420]/90 p-2.5 text-left">
      <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-gold/40 bg-white/5">
        {post.ig?.loop ? <img src={igPoster(post.number)} alt="" className="h-full w-full object-cover" /> : post.cover && <PostImg fileId={post.cover.id} seen={seenAi} tag={false} src={kImg(post.cover.id, 200)} alt="" referrerPolicy="no-referrer" className="h-full w-full object-cover" />}
        {(vids > 0 || post.ig?.video) && <span className="absolute inset-0 grid place-items-center bg-black/25"><Play size={18} fill="currentColor" className="text-white drop-shadow" /></span>}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5">
          {isNew ? <span className="rounded-md bg-gold px-1.5 py-0.5 font-mono text-[9.5px] font-bold text-black">{t('newLbl')}</span> : null}
          <span className="truncate font-mono text-[10px] uppercase tracking-[0.18em] text-cyan/85">{t('latestLbl')}</span>
        </span>
        <span className="mt-1 block truncate text-[15px] font-bold">{postLabel(post, lang)}</span>
      </span>
      <span className="flex items-center gap-0.5 text-[12px] font-semibold text-gold">{t('newPostOpen')} <ChevronRight size={15} /></span>
    </button>
  )
}

/** First-visit hint: personalising is optional (no wall). */
/** Today smart slot (t268u blueprint) — one state at a time in the same card slot:
 *  (a) level quiz not taken → "Find your level · 60 sec"; (b) deload due → Accept / Skip; (c) Level card. */
export function SetupCard({ compact = false }: { compact?: boolean } = {}) {
  const onboarded = useApp((s) => s.onboarded)
  const lv = useLevel()
  const st = useStreak()
  const [share, setShare] = useState(false)
  if (onboarded && lv.taken && !compact) return (
    <>
      {lv.due ? <DeloadCard /> : <LevelCard streakN={st.now} onShare={() => setShare(true)} />}
      <ShareSheet open={share} onClose={() => setShare(false)} focus={'L' + lv.overall + ' · D31.UNIVERSE'} />
    </>
  )
  return <QuizPrompt compact={compact} onboarded={onboarded} />
}

function QuizPrompt({ compact, onboarded }: { compact: boolean; onboarded: boolean }) {
  const t = useT()
  if (compact && onboarded) return null
  if (compact) return (
    <div data-testid="setup-card" data-compact="1" className="card flex flex-col justify-between gap-1.5 p-3">
      <div className="flex items-start gap-2">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl border border-cyan/30 bg-cyan/10 text-cyan"><Settings2 size={15} /></span>
        <div className="min-w-0"><div className="text-[13px] font-bold leading-tight">{t('setupTitle')}</div><div className="mt-0.5 line-clamp-2 text-[10.5px] leading-snug text-muted">{t('setupSub')}</div></div>
      </div>
      <Button size="sm" variant="outline" className="w-full" onClick={() => navigate('/setup')} data-testid="setup-open">{t('setupBtn')}</Button>
    </div>
  )
  return (
    <div data-testid={onboarded ? 'level-quiz-card' : 'setup-card'} className="card mt-3 flex items-center gap-3 p-3">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-cyan/30 bg-cyan/10 text-cyan"><Settings2 size={18} /></span>
      <div className="min-w-0 flex-1"><div className="text-[14px] font-bold">{t('lvFind')}</div><div className="text-[12px] leading-snug text-muted">{t('lvFindSub')}</div></div>
      <Button size="sm" variant="outline" onClick={() => navigate(onboarded ? '/setup?quiz=1' : '/setup')} data-testid="setup-open">{t('lvFindBtn')}</Button>
    </div>
  )
}

export function useStreak() {
  const sessions = useApp((s) => s.sessions)
  const doneDays = useApp((s) => s.doneDays)
  return useMemo(() => ({ now: streak(sessions, doneDays ?? []), best: bestStreak(sessions, doneDays ?? []), week: weekStrip(sessions, doneDays ?? []), today: isDoneOn(dayKey(), sessions, doneDays ?? []) }), [sessions, doneDays])
}

/** Today: 10–15 min plan + one-tap Workout done + streak + reminder + share. All works as a guest. */
/** compact = the small Today tile (half width beside the setup tile; wide → one slim row). It grows to the full card while the exercises / confirm question are open. */
export function DailyPlanCard({ compact = false, wide = false }: { compact?: boolean; wide?: boolean } = {}) {
  const t = useT()
  const s = useApp()
  const st = useStreak()
  const [share, setShare] = useState(false)
  const [open, setOpen] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const plan = useMemo(() => dailyPlan(new Date(), s.profile.goal, s.profile.level), [s.profile.goal, s.profile.level])
  const mins = estimateMinutes(plan.items)
  const doneTap = s.doneDays?.includes(dayKey())
  const focusName = t(`focus_${plan.focus}`)
  const streakTxt = (n: number) => (n === 1 ? t('streakDay1') : t('streakDays', { n }))

  const start = () => {
    if (!s.active) startWorkout(`D31 · ${focusName} · ${mins} ${t('min')}`, plan.items)
    navigate('/player')
  }
  const done = () => {
    setConfirm(false)
    s.markDone()
    void cloud.workoutDone(dayKey(), mins, plan.focus)
    const n = streak(useApp.getState().sessions, useApp.getState().doneDays)
    s.showToast(n === 1 ? t('dpDoneToast1') : t('dpDoneToast', { n }))
    void cloud.habits({ ...habitRow(), best_streak: bestStreak(useApp.getState().sessions, useApp.getState().doneDays) })
    // soft login only once there is a real streak worth keeping (3+ days) — never on the first tap
    if (n >= 3) setTimeout(() => askLogin('streak'), 900)
  }
  const undo = () => { s.unmarkDone(); void cloud.undoWorkoutDone(dayKey()) }

  const full = !compact || open || confirm
  const half = compact && !full && !wide // half-width tile
  const row = compact && !full && wide // slim full-width row
  const streakChip = (small: boolean) => (
    <div data-testid="streak-chip" className={`flex shrink-0 items-center rounded-xl border border-gold/40 bg-gold/10 ${small ? 'gap-1 px-2 py-1' : 'flex-col rounded-2xl px-3 py-1.5'}`}>
      <span className={`flex items-center gap-1 font-ui font-bold tabular-nums text-gold ${small ? 'text-[15px]' : 'text-[22px]'}`}><Flame size={small ? 13 : 17} /><span data-testid="streak-n">{st.now}</span></span>
      {small ? <span className="sr-only">{t('streakLbl')}</span> : <span className="text-[10px] uppercase tracking-wider text-gold/80">{t('streakLbl')}</span>}
    </div>
  )
  const doneChip = (small: boolean) => <div data-testid="done-today" className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-lime/40 bg-lime/10 font-bold text-lime ${small ? 'h-8 text-[12px]' : 'h-11 rounded-2xl text-[14px] gap-2'}`}><Check size={small ? 14 : 17} strokeWidth={3} /> {t('dpDoneToday')}</div>
  const btns = (small: boolean) => (st.today ? (
    <>
      {doneChip(small)}
      <Button variant="gold" size={small ? 'sm' : undefined} onClick={() => setShare(true)} data-testid="share-open" aria-label={t('dpShare')}><Share2 size={small ? 14 : 16} />{small ? null : <> {t('dpShare')}</>}</Button>
    </>
  ) : (
    <>
      <Button className="flex-1" variant="outline" size={small ? 'sm' : undefined} onClick={start} data-testid="dp-start"><Play size={small ? 13 : 16} fill="currentColor" /> {t('dpStart')}</Button>
      <Button className="flex-1" size={small ? 'sm' : undefined} onClick={() => setConfirm(true)} data-testid="dp-done"><Check size={small ? 14 : 17} strokeWidth={3} /> {t('dpDone')}</Button>
    </>
  ))

  return (
    <section data-testid="daily-plan" data-compact={half ? 'half' : row ? 'row' : undefined} className={`card neon-shadow relative overflow-hidden ${compact ? (full || wide ? 'col-span-2' : '') : 'mt-4'} ${half || row ? 'p-3' : 'p-4'}`}>
      <span aria-hidden className="absolute inset-x-0 top-0 h-[2px] bg-[linear-gradient(90deg,#f7c548,#22d3ee)]" />
      {half ? (
        <>
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 font-mono text-[8.5px] uppercase leading-snug tracking-[0.16em] text-gold/90">{t('dpTitle')}</div>
            {streakChip(true)}
          </div>
          <h2 className="mt-1 text-[16px] font-bold leading-tight">{focusName} <span className="block text-[12.5px] font-semibold text-cyan">~{mins} {t('min')}</span></h2>
          <div className="mt-2 flex flex-col gap-1.5">{st.today ? <div className="flex gap-1.5">{btns(true)}</div> : btns(true)}</div>
        </>
      ) : row ? (
        <>
          <div className="flex items-center gap-2.5">
            <div className="min-w-0 flex-1">
              <div className="truncate font-mono text-[9px] uppercase tracking-[0.2em] text-gold/90">{t('dpTitle')}</div>
              <h2 className="mt-0.5 truncate text-[16px] font-bold leading-tight">{focusName} <span className="text-cyan">· ~{mins} {t('min')}</span></h2>
            </div>
            {streakChip(true)}
          </div>
          <div className="mt-2 flex gap-2">{btns(true)}</div>
        </>
      ) : (
        <>
          <div className="flex items-start gap-3">
            <div className="min-w-0 flex-1">
              <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold/90">{t('dpTitle')}</div>
              <h2 className="mt-1 text-[19px] font-bold leading-tight">{focusName} <span className="text-cyan">· ~{mins} {t('min')}</span></h2>
            </div>
            {streakChip(false)}
          </div>
          <div className="mt-3 flex gap-2">{btns(false)}</div>
        </>
      )}
      {confirm && !st.today && (
        <div data-testid="dp-confirm" className="mt-2 rounded-2xl border border-gold/30 bg-gold/[0.06] p-3">
          <p className="text-[13px] font-semibold text-frost">{t('dpConfirmQ')} <span className="text-cyan">({focusName} · ~{mins} {t('min')})</span></p>
          <div className="mt-2 flex gap-2">
            <Button className="flex-1" size="sm" variant="ghost" onClick={() => setConfirm(false)} data-testid="dp-confirm-no">{t('dpConfirmNo')}</Button>
            <Button className="flex-1" size="sm" onClick={done} data-testid="dp-confirm-yes"><Check size={15} strokeWidth={3} /> {t('dpConfirmYes')}</Button>
          </div>
        </div>
      )}
      {doneTap && <button onClick={undo} data-testid="dp-undo" className="mt-1.5 w-full text-center text-[11.5px] text-dim underline">{t('dpUndo')}</button>}
      <button type="button" data-testid="dp-toggle" aria-expanded={open} onClick={() => setOpen((v) => !v)} className={`${half || row ? 'mt-1' : 'mt-2'} flex w-full items-center justify-center gap-1 py-1 text-[12px] font-semibold text-cyan`}>
        {open ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
        {t('dpToggle', { n: plan.items.length })}
      </button>
      {open && (
        <div data-testid="dp-details">
          <p className="mt-1 text-[12px] text-muted">{t('dpSub')}</p>
          <ul className="mt-1.5 space-y-1.5">
            {plan.items.map((it) => { const ex = exOf(it.exId); return (
              <li key={it.exId} className="flex items-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.03] px-3 py-2 text-[13.5px]">
                {ex.clip ? <button aria-label={t('playClip')} onClick={() => openClip({ name: ex.clip!, title: exName(ex, s.lang), exId: ex.id })} className="text-gold">▶</button> : <span className="h-1.5 w-1.5 rounded-full bg-cyan" />}
                <button className="min-w-0 flex-1 truncate text-left" onClick={() => navigate(`/library/${ex.id}`)}>{exName(ex, s.lang)}</button>
                <span className="font-mono text-[12px] text-cyan/90">{it.sets}×{it.reps ?? `${it.secs}s`}</span>
              </li>
            ) })}
          </ul>
          <div className="mt-3 flex items-center gap-2">
            <span className="text-[11px] text-dim">{t('weekLbl')}</span>
            <div className="flex flex-1 justify-end gap-1.5" data-testid="week-strip">
              {st.week.map((d) => <span key={d.day} title={d.day} className={`h-5 w-5 rounded-md ${d.done ? 'bg-cyan shadow-[0_0_8px_rgba(34,211,238,0.7)]' : 'border border-white/15'}`} />)}
            </div>
          </div>
          <p className="mt-1 text-right text-[11px] text-muted">{st.now ? `${streakTxt(st.now)} · ${t('bestStreak', { n: st.best })}` : t('streakNone')}</p>
          <ReminderRow />
        </div>
      )}
      <ShareSheet open={share} onClose={() => setShare(false)} focus={focusName} mins={mins} />
    </section>
  )
}

const habitRow = () => { const r = useSettings.getState().reminder; return { reminder_enabled: r.enabled, reminder_time: r.time, reminder_days: r.days } }

function ReminderRow() {
  const t = useT()
  const r = useSettings((s) => s.reminder)
  const set = useSettings((s) => s.set)
  const toast = useApp((s) => s.showToast)
  const [sup, setSup] = useState(() => reminderSupport())
  const save = (p: Partial<typeof r>) => {
    const next = { ...r, ...p }
    set({ reminder: next })
    void cloud.habits({ reminder_enabled: next.enabled, reminder_time: next.time, reminder_days: next.days, best_streak: bestStreak(useApp.getState().sessions, useApp.getState().doneDays) })
  }
  const turnOn = async () => {
    const p = await askNotificationPermission()
    setSup(reminderSupport())
    if (p === 'granted') save({ enabled: true })
    else toast(p === 'unsupported' ? t('remUnsupported') : t('remDenied'))
  }
  const note = sup === 'ios-browser' ? t('remIos') : sup === 'unsupported' ? t('remUnsupported') : sup === 'denied' ? t('remDenied') : t('remHonest')
  return (
    <div data-testid="reminder-row" className="mt-3 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-3">
      <div className="flex items-center gap-2">
        <span className={r.enabled ? 'text-gold' : 'text-muted'}>{r.enabled ? <Bell size={17} /> : <BellOff size={17} />}</span>
        <span className="flex-1 text-[13.5px] font-semibold">{t('remTitle')}{r.enabled ? <span className="ml-1 font-normal text-cyan"> {t('remOnAt', { t: r.time })}</span> : null}</span>
        <input aria-label={t('timeLbl')} data-testid="reminder-time" type="time" value={r.time} onChange={(e) => e.target.value && save({ time: e.target.value })} className="field !h-9 w-[124px] shrink-0 !px-2 text-[13px]" />
        {sup === 'ok' || r.enabled ? (
          <Button size="sm" variant={r.enabled ? 'ghost' : 'primary'} data-testid="reminder-btn" onClick={() => (r.enabled ? save({ enabled: false }) : void turnOn())}>{r.enabled ? t('remTurnOff') : t('remTurnOn')}</Button>
        ) : null}
      </div>
      <p data-testid="reminder-note" className="mt-1.5 text-[11px] leading-snug text-dim">{note}</p>
    </div>
  )
}

export function ShareSheet({ open, onClose, focus, mins }: { open: boolean; onClose: () => void; focus: string; mins?: number }) {
  const t = useT()
  const lang = useApp((s) => s.lang)
  const st = useStreak()
  const toast = useApp((s) => s.showToast)
  const box = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement | null>(null)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    if (!open) { setReady(false); return }
    let live = true
    const locale = lang === 'en' ? 'en-IN' : `${lang}-IN`
    void drawShareCard({
      headline: t('scHeadline'),
      streakText: st.now === 1 ? t('scStreak1') : t('scStreak', { n: st.now }),
      sub: mins ? `${focus} · ${mins} ${t('min')}` : focus,
      dateText: new Date().toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
      site: SITE_URL.replace(/^https?:\/\//, '').replace(/\/$/, ''),
      week: st.week.map((d) => d.done),
    }).then((c) => {
      if (!live || !box.current) return
      c.className = 'mx-auto block h-auto w-full max-w-[260px] rounded-2xl border border-gold/30'
      c.setAttribute('data-testid', 'share-canvas')
      box.current.replaceChildren(c)
      canvas.current = c
      setReady(true)
    })
    return () => { live = false }
  }, [open, lang, st.now, focus, mins]) // eslint-disable-line react-hooks/exhaustive-deps
  const go = async () => {
    if (!canvas.current) return
    const r = await shareOrDownload(canvas.current, t('scText'), SITE_URL || APP_URL)
    if (r === 'downloaded') toast(t('scSaved'))
  }
  return (
    <Sheet open={open} onClose={onClose} title={t('scTitle')}>
      <div data-testid="share-card">
        <div ref={box} className="min-h-[200px]" />
        <Button className="mt-4 w-full" disabled={!ready} onClick={() => void go()} data-testid="share-go"><Share2 size={16} /> {t('scShareBtn')}</Button>
        <p className="mt-2 flex items-center justify-center gap-1.5 text-[11.5px] text-dim"><Download size={12} /> {t('scDownload')} · <Sparkles size={12} /> D31.UNIVERSE</p>
      </div>
    </Sheet>
  )
}

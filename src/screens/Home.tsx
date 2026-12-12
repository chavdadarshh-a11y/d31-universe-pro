import { Lock, Play, Plus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useApp, effectivePlan } from '../store/app'
import { HERO_ROTATION } from '../data/gallery'
import { useT } from '../i18n'
import { Button, Badge } from '../components/ui'
import { LogoMark, Wordmark } from '../components/Brand'
import { HudTitle, Photo, mediaUrl, openClip } from '../components/hud'
import { programWeekLocked } from '../lib/limits'
import { navigate } from '../lib/router'
import { PROGRAM_BY_ID } from '../data/programs'
import { exOf, exName } from '../data/exercises'
import { estimateMinutes } from '../lib/plan'
import { startEmpty, startWorkout } from '../lib/workout'
import { canProgram } from '../lib/entitlements'
import { useKnowledge, visiblePosts } from '../lib/knowledge'
import { PostPanels } from './Knowledge'
import { clientPosts, isClientPost, mainPosts } from '../lib/clientLibrary'
import { IN_APP } from '../lib/appMode'
import { OfferBanner } from '../components/OfferBanner'
import { SetupCard } from '../components/Habits'

/** Darshan's Knowledge posts (auto-fed from Drive) as expanding panels — ONLY his own posts #501–#600. Client coaching videos #601+ live in the CLIENT section below (t277u). */
function HomeKnowledge() {
  const t = useT()
  const { data, loading } = useKnowledge()
  const posts = mainPosts(visiblePosts(data)).filter((p) => !isClientPost(p))
  if (loading && !posts.length) return <div className="mt-6 h-[380px] animate-pulse rounded-[22px] border border-white/5 bg-white/[0.03]" />
  if (!posts.length) return null
  return (
    <section data-testid="home-knowledge">
      <HudTitle action={<button className="text-[11px] font-semibold text-cyan" onClick={() => navigate('/knowledge')}>{t('seeAll')}</button>}>{t('knowledge')}</HudTitle>
      <PostPanels posts={posts} />
    </section>
  )
}

/** Client library on Today (t277u): the client coaching videos #601–#627 only, same sideways mosaic, directly below D31 KNOWLEDGE. */
function HomeClient() {
  const t = useT()
  const { data } = useKnowledge()
  const posts = clientPosts(visiblePosts(data))
  if (!posts.length) return null
  return (
    <section data-testid="home-client">
      <HudTitle action={<button className="text-[11px] font-semibold text-cyan" onClick={() => navigate('/client')}>{t('seeAll')}</button>}>{t('clientHome')}</HudTitle>
      <PostPanels posts={posts} />
    </section>
  )
}

export function Home() {
  const t = useT()
  const s = useApp()
  const plan = effectivePlan(s.membership)
  const program = s.activeProgramId ? PROGRAM_BY_ID[s.activeProgramId] : undefined
  const dayIdx = program ? (s.programDay[program.id] ?? 0) % program.days.length : 0
  const day = program?.days[dayIdx]
  const locked = program ? !canProgram(program.plan, plan) : false
  const name = s.profile.name || s.user?.name?.trim().split(/\s+/)[0] || t('athleteLbl') // the name typed at sign-up greets a new user too

  const start = () => {
    if (!program || !day) return
    if (locked) return navigate('/membership') // waitlist while buying is off
    if (!s.active && programWeekLocked(program, s.sessions, plan)) return navigate(`/train/program/${program.id}`) // week limit → the program page explains
    if (!s.active) startWorkout(`${program.name} · ${day.name}`, day.items, program.id, dayIdx)
    navigate('/player')
  }
  const free = () => {
    if (!s.active) startEmpty(t('emptyWorkout'))
    navigate('/player')
  }

  return (
    <div className="pt-[calc(env(safe-area-inset-top)+12px)]">
      <div className="flex items-center gap-3">
        <span className="rounded-2xl shadow-[0_0_26px_-6px_rgba(247,197,72,0.65)]"><LogoMark size={42} /></span>
        <div className="min-w-0 flex-1">
          <Wordmark className="block text-[15px]" />
          <div className="mt-0.5 flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.22em] text-cyan/80">
            <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-lime shadow-[0_0_8px_rgba(163,230,53,0.9)]" />
            {t('systemOnline')} · {new Date().toLocaleDateString(s.lang === 'en' ? 'en-IN' : `${s.lang}-IN`, { weekday: 'short', day: 'numeric', month: 'short' })}
          </div>
        </div>
        <button onClick={() => navigate('/membership')}><Badge tone={plan === 'free' ? 'muted' : 'gold'}>{t(`plan_${plan}`)}</Badge></button>
      </div>
      <OfferBanner />

      {/* HERO — first-screen marketing. "Transparent tape" look (t249): frosted see-through glass, gold/cyan edge glow, bold type, one diagonal tape strip. */}
      <section data-testid="today-hero" className="hero-tape relative mt-4 overflow-hidden rounded-[24px]">
        <div className="dark-zone relative min-h-[320px] overflow-hidden rounded-[18px] m-[7px] mb-0">
          <div className="hero-tape-photo absolute inset-0"><HeroRotator first={program?.media} alt={t('photoOf', { x: program?.name ?? 'D31' })} /></div>
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(4,6,12,0.5)_0%,rgba(4,6,12,0)_30%,rgba(4,6,12,0.12)_55%,rgba(4,6,12,0.72)_100%)]" />
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(4,6,12,0.5),transparent_55%)]" />
          <div aria-hidden className="hero-tape-strip"><span>{'D31 // REAL BIOMECHANICS // NO GUESSWORK // '.repeat(4)}</span></div>
          <div className="absolute left-4 top-4 z-[2]">
            <div className="font-mono text-[9.5px] font-bold uppercase tracking-[0.28em] text-gold">{t('scanLabel')} · {t('todayWorkout')}</div>
            <h1 className="hero-savage mt-1.5 text-[29px] leading-[1.02] text-white">{t('hello', { n: name })}</h1>
            <p className="hero-glass-chip mt-2 inline-block max-w-[250px] rounded-md px-2 py-0.5 text-[12px] font-bold text-cyan">{t('heroKicker')}</p>
          </div>
          <div className="absolute inset-x-4 bottom-3 z-[2]">
            {program && day ? (
              <>
                <div className="flex items-center gap-2">
                  <span className="rounded-md border border-gold/60 bg-gold/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-gold shadow-[0_0_10px_-2px_rgba(247,197,72,0.7)]">{dayIdx + 1}/{program.days.length}</span>
                  <span className="truncate text-[12px] font-medium text-frost/85">{program.name} · ~{estimateMinutes(day.items)} {t('min')}</span>
                </div>
                <h2 className="hero-savage-sub mt-1 truncate text-[25px] leading-tight text-white">{day.name}</h2>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {day.items.map((it, k) => { const ex = exOf(it.exId); return ex.clip ? (
                    <button key={k} onClick={() => openClip({ name: ex.clip!, title: exName(ex, s.lang), exId: ex.id })} className="hero-glass-chip shrink-0 rounded-lg !border-gold/55 px-2 py-1 text-[11.5px] font-medium text-frost shadow-[0_0_12px_-4px_rgba(247,197,72,0.75)]">
                      <span className="text-gold">▶</span> {exName(ex, s.lang)} <span className="text-cyan">{it.sets}×{it.target ?? it.reps ?? `${it.secs}s`}</span>
                    </button>
                  ) : (
                    <span key={k} className="hero-glass-chip shrink-0 rounded-lg px-2 py-1 text-[11.5px] font-medium text-frost">
                      {exName(ex, s.lang)} <span className="text-cyan">{it.sets}×{it.target ?? it.reps ?? `${it.secs}s`}</span>
                    </span>
                  ) })}
                </div>
              </>
            ) : (
              <p className="text-[14px] font-medium text-frost">{t('noProgram')}</p>
            )}
          </div>
        </div>
        <div className="relative z-[2] flex gap-2 p-3">
          {program && day ? (
            <Button className="flex-1" onClick={start} variant={locked ? 'gold' : 'primary'}>
              {locked ? <><Lock size={16} /> {IN_APP ? t('memberSoonShort') : t('unlockWith', { p: t(`plan_${program.plan}`) })}</> : <><Play size={16} fill="currentColor" /> {s.active ? t('resume') : t('start')}</>}
            </Button>
          ) : (
            <Button className="flex-1" onClick={() => navigate('/train')}>{t('choose')}</Button>
          )}
          <Button variant="outline" onClick={free} aria-label={t('emptyWorkout')}><Plus size={16} /> {t('emptyWorkout')}</Button>
        </div>
      </section>

      {/* optional setup prompt (shown only until set up) — full width on its own */}
      <SetupCard />

      {/* Darshan's posts — the main content of Today */}
      <HomeKnowledge />

      {/* Client coaching videos — their own library, below D31 KNOWLEDGE */}
      <HomeClient />

      <footer className="mt-8 flex items-center justify-center gap-2 pb-2 font-mono text-[9.5px] uppercase tracking-[0.3em] text-dim">
        <span className="h-px w-8 bg-gradient-to-r from-transparent to-gold/50" />D31.UNIVERSE · {t('byDarshan')}<span className="h-px w-8 bg-gradient-to-l from-transparent to-gold/50" />
      </footer>
    </div>
  )
}

const BAR_END: Record<string, string> = { '#22d3ee': '#a78bfa', '#f5b942': '#fb923c', '#f7c548': '#fb923c', '#34d399': '#a3e635', '#a78bfa': '#f472d0', '#f87171': '#f472d0' }

export function Bar({ label, value, max, unit, color }: { label: string; value: number; max: number; unit: string; color: string }) {
  return (
    <div>
      <div className="flex justify-between text-[13px]">
        <span className="text-muted">{label}</span>
        <span className="font-semibold tabular-nums">{Math.round(value)}<span className="text-dim">/{max}{unit}</span></span>
      </div>
      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/[0.08]">
        <div className="h-full rounded-full" style={{ width: `${Math.min(100, (value / Math.max(1, max)) * 100)}%`, background: `linear-gradient(90deg, ${color}, ${BAR_END[color] ?? color})`, boxShadow: `0 0 10px ${color}88` }} />
      </div>
    </div>
  )
}

/** Crossfading hero of Darshan's shoot. Only the current and next photo are mounted; static under reduced motion. */
function HeroRotator({ first, alt }: { first?: string; alt: string }) {
  const list = [...new Set([first, ...HERO_ROTATION].filter(Boolean) as string[])]
  const [i, setI] = useState(0)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = setInterval(() => { if (!document.hidden) setI((x) => (x + 1) % list.length) }, 6000)
    return () => clearInterval(id)
  }, [list.length])
  useEffect(() => { new Image().src = mediaUrl(list[(i + 1) % list.length]) }, [i, list])
  return (
    <>
      {list.map((name, k) => (k === i || k === (i - 1 + list.length) % list.length) && (
        <div key={name} className={`absolute inset-0 transition-opacity duration-[1400ms] ${k === i ? 'opacity-100' : 'opacity-0'}`}>
          <Photo smart name={name} alt={k === i ? alt : ''} eager={k === 0} className={k === i ? 'hero-drift' : ''} />
        </div>
      ))}
      <div className="absolute right-3 top-3 z-[3] flex gap-1">
        {list.map((n, k) => <button key={n} aria-label={`${k + 1}`} onClick={() => setI(k)} className={`h-1.5 rounded-full transition-all ${k === i ? 'w-5 bg-gold' : 'w-1.5 bg-white/35'}`} />)}
      </div>
    </>
  )
}

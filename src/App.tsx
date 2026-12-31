import { Component, lazy, Suspense, useEffect, useState, type ReactNode } from 'react'
import { LevelDetail } from './screens/LevelDetail'
import { Beam } from './components/Beam'
import { useUnlocks } from './lib/unlocks'
import { usePostPasses } from './lib/postPasses'
import { useWallet } from './lib/wallet'
import { useReferral } from './lib/referral'
import { Referral } from './screens/Referral'
import { Home as HomeIcon, Dumbbell, ScanLine, BookOpen, LineChart, User, Play, Pause, Square } from 'lucide-react'
import { useRoute, navigate } from './lib/router'
import { useApp } from './store/app'
import { useT } from './i18n'
import { isLive } from './lib/env'
import { Onboarding } from './screens/Onboarding'
import { Home } from './screens/Home'
import { Train } from './screens/Train'
import { RunScreen } from './screens/Run'
import { GameHub, GamePlay } from './screens/Game'
import { ProgramDetail } from './screens/ProgramDetail'
import { Builder } from './screens/Builder'
import { Player } from './screens/Player'
import { Library } from './screens/Library'
import { ExerciseDetail } from './screens/ExerciseDetail'
import { Progress } from './screens/Progress'
import { Fuel } from './screens/Fuel'
import { Profile } from './screens/Profile'
import { Membership } from './screens/Membership'
import { Legal } from './screens/Legal'
import { Auth } from './screens/Auth'
import { PathDetail } from './screens/PathDetail'
import { Cosmos } from './components/Cosmos'
import { Settings } from './screens/Settings'
import { Knowledge, KnowledgePost } from './screens/Knowledge'
import { ClientLibrary } from './screens/ClientLibrary'
import { MethodNotes } from './screens/MethodNotes'
import { NotFound } from './screens/NotFound'
import { NeonInputs } from './components/NeonInputs'
import { Downloads } from './screens/Downloads'
import { Stats } from './screens/Stats'
import { useDownloads, onWifi, persistStorage } from './lib/downloads'
import { trustedNow } from './lib/plans'
import { downloadAccess } from './lib/entitlements'
import { InstallPrompt } from './components/InstallPrompt'
import { LoginSheet } from './components/LoginSheet'
import { useSettings, applyTheme } from './store/settings'
import { useReminders } from './lib/reminders'
import { mountGoatCounter, trackPageView } from './lib/analytics'
import { ClipViewer, GradDefs } from './components/hud'
import { EndWorkoutSheet, SessionClock } from './components/EndWorkout'

/**
 * Lazy screens are separate JS files. Offline, a screen that was never opened can't download its file and React
 * would unmount the whole app (blank page). This boundary keeps the header/bottom navigation and shows a short
 * message instead. Changing route resets it.
 */
class ScreenBoundary extends Component<{ resetKey: string; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidUpdate(prev: { resetKey: string }) {
    if (prev.resetKey !== this.props.resetKey && this.state.failed) this.setState({ failed: false })
  }
  render() {
    if (!this.state.failed) return this.props.children
    const offline = typeof navigator !== 'undefined' && navigator.onLine === false
    return (
      <div className="glass-panel mt-6 p-5 text-center" data-testid="screen-load-failed" role="alert">
        <p className="text-[15px] font-semibold text-frost">{offline ? 'You are offline' : 'This screen could not load'}</p>
        <p className="mt-1.5 text-[13px] leading-snug text-muted">
          {offline ? 'This screen has not been saved on this phone yet. Connect to the internet and try again, or use the menu below.' : 'Check your connection and try again, or use the menu below.'}
        </p>
        <button type="button" onClick={() => window.location.reload()} className="mt-4 rounded-xl border border-gold/45 px-4 py-2 text-[13px] font-bold text-gold">Try again</button>
      </div>
    )
  }
}

const Analyze = lazy(() => import('./screens/Analyze'))
const VideoMoments = lazy(() => import('./screens/VideoMoments'))
const AskImage = lazy(() => import('./screens/AskImage'))
const Coach = lazy(() => import('./screens/Coach'))
const MediaSearch = lazy(() => import('./screens/MediaSearch'))
const Aura = lazy(() => import('./screens/Aura'))

const NAV = [
  { id: 'home', icon: HomeIcon, key: 'navHome' },
  { id: 'train', icon: Dumbbell, key: 'navTrain' },
  { id: 'analyze', icon: ScanLine, key: 'navAnalyze' },
  { id: 'library', icon: BookOpen, key: 'navLibrary' },
  { id: 'progress', icon: LineChart, key: 'navProgress' },
  { id: 'profile', icon: User, key: 'navProfile' },
] as const

function BottomNav({ current }: { current: string }) {
  const t = useT()
  return (
    <nav className="nav-bar safe-bottom fixed inset-x-0 bottom-0 z-40 bg-[#04060c]/85 backdrop-blur-xl" aria-label="Main">
      <span aria-hidden className="absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,#f7c548,#22d3ee,transparent)] opacity-60" />
      <div className="relative mx-auto grid max-w-lg grid-cols-6 px-1">
        {NAV.map(({ id, icon: Icon, key }) => {
          const active = current === id
          return (
            <button key={id} onClick={() => navigate('/' + id)} aria-current={active ? 'page' : undefined} className="relative flex h-[62px] flex-col items-center justify-center gap-1">
              <span className={`relative z-[1] grid h-7 w-12 place-items-center rounded-full transition-all duration-300 ${active ? 'text-gold drop-shadow-[0_0_6px_rgba(247,197,72,0.55)]' : 'text-dim'}`}>
                <Icon size={19} strokeWidth={active ? 2.4 : 2} />
              </span>
              <span className={`relative z-[1] font-ui text-[10px] font-semibold uppercase leading-none tracking-[0.06em] transition-colors duration-300 ${active ? 'text-gold' : 'text-dim'}`}>{t(key)}</span>
            </button>
          )
        })}
        <Beam dep={current} variant="nav" />
      </div>
    </nav>
  )
}

function ResumeBar() {
  const active = useApp((s) => s.active)
  const t = useT()
  const [end, setEnd] = useState(false)
  if (!active) return null
  return (
    <>
      <div data-testid="resume-bar" className={`neon-border neon-shadow fixed inset-x-3 bottom-[calc(72px+env(safe-area-inset-bottom))] z-40 mx-auto flex max-w-[480px] items-center gap-2 rounded-2xl bg-[#0b1420]/95 py-2 pl-3 pr-2 backdrop-blur-xl`}>
        <button onClick={() => navigate('/player')} className="flex min-w-0 flex-1 items-center gap-3 py-1 text-left">
          <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${active.pausedAt ? 'border border-gold/50 bg-gold/10 text-gold' : 'bg-neon-static text-[#060a14]'}`}>{active.pausedAt ? <Pause size={15} /> : <Play size={16} fill="currentColor" />}</span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold">{active.name}</span>
            <span className={`text-xs ${active.pausedAt ? 'text-gold' : 'text-muted'}`}>{active.pausedAt ? t('timerPaused') : t('resume')}</span>
          </span>
          <SessionClock a={active} className="font-mono text-sm tabular-nums text-cyan" />
        </button>
        <button aria-label={t('endWorkout')} data-testid="resume-end" onClick={() => setEnd(true)} className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-bad/30 bg-bad/10 text-bad"><Square size={14} fill="currentColor" /></button>
      </div>
      <EndWorkoutSheet open={end} onClose={() => setEnd(false)} onFinished={(r) => {
        if (r) { { const n = r.session.exercises.reduce((m, e) => m + e.sets.length, 0); useApp.getState().showToast(t(n === 1 ? 'workoutSaved1' : 'workoutSaved', { n })) }; navigate('/progress') }
      }} />
    </>
  )
}

function Toast() {
  const toast = useApp((s) => s.toast)
  if (!toast) return null
  return (
    <div role="status" className="rise fixed inset-x-4 top-[calc(env(safe-area-inset-top)+12px)] z-[60] mx-auto max-w-sm rounded-2xl border border-white/10 bg-[#121822] px-4 py-3 text-center text-sm font-medium shadow-2xl">
      {toast}
    </div>
  )
}

export default function App() {
  const parts = useRoute()
  const hasActive = useApp((s) => !!s.active)
  const lang = useApp((s) => s.lang)
  const [root, a, b] = parts
  const t = useT()

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const theme = useSettings((s) => s.theme)
  const units = useSettings((s) => `${s.weightUnit}${s.lengthUnit}`)
  const accountKey = useApp((s) => s.user?.id ?? 'guest')
  // clock tick: passes + grace periods end on time (and the trusted clock keeps moving forward)
  const [, setTick] = useState(0)
  useEffect(() => {
    trustedNow()
    const id = setInterval(() => { trustedNow(); setTick((x) => x + 1) }, 60_000)
    return () => clearInterval(id)
  }, [])
  // in-app downloads: load this account's list; after a reinstall, re-download on Wi-Fi if allowed
  useEffect(() => {
    void useUnlocks.getState().refresh()
    void usePostPasses.getState().refresh()
    void useWallet.getState().refresh()
    void useReferral.getState().refresh()
    void useReferral.getState().attachPending()
    void useDownloads.getState().refresh().then(() => {
      const { list, present, restoreMissing } = useDownloads.getState()
      const missing = list.some((x) => !present[x.item_id])
      if (missing && useSettings.getState().dlAutoWifi && onWifi() && downloadAccess(useApp.getState().membership).state !== 'locked') void restoreMissing()
      if (list.length) void persistStorage()
    })
  }, [accountKey])
  useEffect(() => {
    applyTheme(theme)
    if (theme !== 'system') return
    const mq = window.matchMedia('(prefers-color-scheme: light)')
    const on = () => applyTheme('system')
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [theme])
  useReminders()
  useEffect(() => { mountGoatCounter(); void trackPageView() }, [root, a, b])

  // guest-first: a visitor from Google lands straight in the app (no account, no setup wall)
  useEffect(() => {
    if (!root) navigate('/home')
  }, [root])

  if (root === 'setup') return (<><Cosmos /><GradDefs /><Onboarding key={accountKey} start={1} onDone={() => navigate('/home')} /><Toast /><NeonInputs /><LoginSheet /></>)

  let screen: React.ReactNode
  let showNav = true
  switch (root) {
    case 'train':
      if (a === 'program' && b) screen = <ProgramDetail id={b} />
      else if (a === 'builder') screen = <Builder editId={b} />
      else if (a === 'run') screen = <RunScreen />
      else if (a === 'game') screen = b ? <GamePlay id={b} /> : <GameHub />
      else if (a === 'aura') screen = <ScreenBoundary resetKey={window.location.hash}><Suspense fallback={<div className="h-64 w-full animate-pulse rounded-[22px] border border-white/10 bg-white/[0.04]" />}><Aura id={b} /></Suspense></ScreenBoundary>
      else screen = <Train />
      break
    case 'player': screen = <Player />; showNav = false; break
    case 'analyze': {
      const fallback = (
        <div className="space-y-3 pt-4">
          <div className="h-8 w-40 animate-pulse rounded-xl bg-white/[0.06]" />
          <div className="h-11 w-full animate-pulse rounded-2xl bg-white/[0.05]" />
          <div className="h-64 w-full animate-pulse rounded-[22px] border border-white/10 bg-white/[0.04]" />
        </div>
      )
      const page = a === 'moments' ? <VideoMoments /> : a === 'ask' ? <AskImage /> : a === 'search' ? <MediaSearch /> : a === 'coach' ? <Coach /> : <Analyze />
      screen = <ScreenBoundary resetKey={window.location.hash}><Suspense fallback={fallback}>{page}</Suspense></ScreenBoundary>
      break
    }
    case 'library': screen = a ? <ExerciseDetail id={a} /> : <Library />; break
    case 'progress': screen = <Progress />; break
    case 'fuel': screen = <Fuel />; break
    case 'profile': screen = <Profile />; break
    case 'membership': screen = <Membership />; break
    case 'referral': screen = <Referral />; break
    case 'legal': screen = <Legal doc={a ?? 'privacy'} />; break
    case 'path': screen = <PathDetail id={a ?? ''} />; break
    case 'level': screen = <LevelDetail />; break
    case 'auth': screen = <Auth />; showNav = false; break
    case 'settings': screen = <Settings />; break
    case 'downloads': screen = <Downloads />; break
    case 'stats': screen = <Stats />; showNav = true; break
    case 'knowledge': screen = a ? <KnowledgePost id={decodeURIComponent(a)} /> : <Knowledge />; break
    case 'client': screen = <ClientLibrary />; break
    case 'method': screen = <MethodNotes />; break
    case 'home': case undefined: case '': screen = <Home />; break
    default: screen = <NotFound />
  }
  const navId = NAV.some((n) => n.id === root) ? root : root === 'fuel' ? 'home' : root === 'path' ? 'library' : root === 'level' ? 'progress' : root === 'membership' || root === 'settings' ? 'profile' : root === 'knowledge' || root === 'client' || root === 'method' ? 'library' : ''

  return (
    <div className="relative z-[1] mx-auto min-h-dvh max-w-lg px-4">
      <Cosmos />
      <GradDefs />
      {!isLive && (
        <div className="-mx-4 flex items-center justify-center gap-2 bg-[linear-gradient(90deg,rgba(245,185,66,0.12),rgba(251,146,60,0.12))] px-4 py-1.5 text-center text-[11px] font-medium leading-tight text-gold">
          <span className="rounded bg-gold px-1 font-mono text-[9px] font-bold text-black">{t('demo')}</span>
          <span>{t('demoBanner')}</span>
        </div>
      )}
      {showNav && <InstallPrompt />}
      <main className={showNav ? (hasActive ? 'pb-nav-resume' : 'pb-nav') : 'pb-8'}>
        <div key={`${window.location.hash}|${units}|${accountKey}`} className="rise">{screen}</div>
      </main>
      {showNav && root !== 'player' && <ResumeBar />}
      {showNav && <BottomNav current={navId} />}
      <ClipViewer />
      <Toast />
      <NeonInputs />
      <LoginSheet />
    </div>
  )
}

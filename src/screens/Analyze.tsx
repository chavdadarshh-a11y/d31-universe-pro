import { useEffect, useMemo, useRef, useState } from 'react'
import { GateNote } from '../components/Level'
import { Upload, Eye, Film, Images, Search, CheckCircle2, AlertTriangle, Wrench, Target, ArrowRight, X, Camera, Square, RotateCcw, Save, Volume2, VolumeX, SwitchCamera, Zap, ChevronRight, Info, ScanLine, Gauge, MessageCircle, Sparkles, ShieldCheck } from 'lucide-react'
import { useApp } from '../store/app'
import { useT } from '../i18n'
import { SearchBox } from '../components/SearchBox'
import { Badge, Button, Card, Chip, Header, Label, Sheet, Stepper, Tabs } from '../components/ui'
import { BodyMap } from '../components/BodyMap'
import { hashQuery, navigate } from '../lib/router'
import { runAnalysis, HEADER_KEYS, D31_ANALYSIS_HEADERS } from '../lib/analyze'
import { isLive } from '../lib/env'
import { spend, useLimit } from '../lib/limits'
import { LimitHit } from '../components/LimitHit'
import { COACH_CTX_KEY } from '../lib/ai/coach'
import { fmtDate, speak, uid } from '../lib/util'
import { detectPhoto, drawPose, getLandmarker, isWasmAbort, maskToPng, pngToMask, RepCounter, type RawMask, type RepKind } from '../lib/pose'
import { cloud } from '../lib/cloud'
import type { AnalysisRecord, Lang, MuscleId, WorkoutSession } from '../types'
import {
  analysisEx, buildPose, evaluateRules, exerciseSetup, exLabel, guessExercise, insights, l3, musclesFor, MUSCLE_NAMES,
  type CheckResult, type Guess, type Mode, type Pose,
} from '../lib/formCheck'
import { renderAnalysis } from '../lib/analysisDraw'
import { loadWatermark, watermarkReady } from '../lib/watermark'
import { RomEstimate } from '../components/RomLevels'
import { artView, fitMuscles, type FitResult, type Mask } from '../lib/muscleAnatomy'
import { anchorDebug } from '../lib/muscleArt'
import { fineName, roleWord, rolesOrDefault, ROLE_ORDER } from '../lib/muscleRoles'
import { faceCue, ROLE_COLOR, skinSampler } from '../lib/muscleDraw'
import { matchExercises, mentionedExercise, parseQuery, resolveExercise, type Grip } from '../lib/exerciseMatch'
import { hudData, renderFeedPoster, renderPoster, sharePoster, svgToImage, ROLE_LEVEL, type Hud } from '../lib/poster'
import { anglesForAi, exportFileName, hudWithV2, l3v, loadsFromV2, rolesFromV2, type ExportFormat } from '../lib/formV2Core'
import { FormV2Error, requestAnatomyRender, requestFormV2 } from '../lib/formV2'
import { composeVisual, type FallbackAnatomy } from '../lib/visualCoach'
import { BiomechanicsBreakdown } from '../components/BiomechanicsBreakdown'
import { sanitizeAnalysis, type FormV2Analysis, type RoleV2 } from '../../supabase/functions/_shared/formV2.ts'
import type { Fine, Role } from '../lib/muscleAnatomy'

const SECTION_STYLE: Record<string, { icon: typeof Eye; color: string }> = {
  'WHAT I SEE': { icon: Eye, color: '#8b93a3' },
  'QUICK VERDICT': { icon: Zap, color: '#22d3ee' },
  "WHAT'S GOOD": { icon: CheckCircle2, color: '#34d399' },
  'FIX THIS': { icon: AlertTriangle, color: '#f87171' },
  TECHNIQUE: { icon: Wrench, color: '#f5b942' },
  'NEXT MOVE': { icon: Target, color: '#a78bfa' },
  CONFIDENCE: { icon: Gauge, color: '#8b93a3' },
}

export default function Analyze() {
  const t = useT()
  const q = hashQuery()
  const [tab, setTab] = useState<'form' | 'live'>(q.get('tab') === 'live' ? 'live' : 'form')
  return (
    <div>
      <Header title={t('navAnalyze')} />
      <p className="mb-2 text-[11.5px] uppercase tracking-[0.16em] text-gold/80">{t('aiTools')}</p>
      <div className="mb-3 grid grid-cols-3 gap-2">
        {([
          ['moments', '/analyze/moments', Film, 'aiMoments', 'aiMomentsSub', 'analyze-ai-moments'],
          ['ask', '/analyze/ask', Images, 'aiAsk', 'aiAskSub', 'analyze-ai-ask'],
          ['search', '/analyze/search', Search, 'aiSearch', 'aiSearchSub', 'analyze-ai-search'],
        ] as const).map(([, to, Icon, title, sub, tid]) => (
          <button key={tid} type="button" data-testid={tid} onClick={() => navigate(to)} className="card holo-sweep p-2.5 text-left">
            <span className="grid h-8 w-8 place-items-center rounded-lg border border-cyan/40 bg-cyan/10 text-cyan"><Icon size={15} /></span>
            <span className="title-hud mt-1.5 block text-[11.5px] leading-tight text-frost">{t(title)}</span>
            <span className="mt-0.5 block text-[10px] leading-snug text-muted">{t(sub)}</span>
          </button>
        ))}
      </div>
      <Card onClick={() => navigate('/analyze/coach')} data-testid="analyze-coach" className="mb-3 flex items-center gap-3 p-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-cyan/30 bg-cyan/10 text-cyan"><MessageCircle size={18} /></span>
        <span className="min-w-0 flex-1">
          <span className="block text-[14px] font-semibold">{t('coachOpen')}</span>
          <span className="block text-[12px] text-muted">{t('coachOpenSub')}</span>
        </span>
        <ChevronRight size={18} className="text-dim" />
      </Card>
      <Tabs value={tab} onChange={setTab} items={[{ id: 'form', label: t('formCheck') }, { id: 'live', label: t('liveReps') }]} />
      <div className="mt-4">{tab === 'form' ? <FormCheck initialEx={q.get('ex') ?? ''} /> : <LiveReps />}</div>
    </div>
  )
}



function AiCards({ sections, raw }: { sections: Record<string, string>; raw: string }) {
  const t = useT()
  const has = D31_ANALYSIS_HEADERS.some((h) => sections[h])
  if (!has && !raw) return null
  return (
    <div className="space-y-2.5">
      {has ? (
        D31_ANALYSIS_HEADERS.filter((h) => sections[h]).map((h) => {
          const st = SECTION_STYLE[h]
          const Icon = st.icon
          return (
            <div key={h} className="card relative overflow-hidden p-4 pl-5">
              <span className="absolute inset-y-0 left-0 w-1" style={{ background: st.color }} />
              <div className="flex items-center gap-2" style={{ color: st.color }}><Icon size={16} /><span className="label" style={{ color: st.color }}>{t(HEADER_KEYS[h])}</span></div>
              <p className="mt-2 whitespace-pre-line text-[14.5px] leading-relaxed text-frost/95">{sections[h].replace(/^\s*[-*]\s*/gm, '• ').replace(/\*\*/g, '')}</p>
            </div>
          )
        })
      ) : (
        <div className="card whitespace-pre-line p-4 text-[14px] leading-relaxed">{raw}</div>
      )}
    </div>
  )
}

/**
 * Decode a photo already downscaled (long side ≤ 2048) so a 12–48 MP phone JPEG never sits in memory at full size.
 * Falls back to the plain <img> decode when createImageBitmap / resize options are unavailable.
 */
async function loadPhotoSafe(file: File, url: string): Promise<HTMLImageElement | HTMLCanvasElement> {
  if (typeof createImageBitmap === 'function') {
    try {
      const probe = await createImageBitmap(file, { imageOrientation: 'from-image' })
      const long = Math.max(probe.width, probe.height)
      if (long <= 2048) {
        const c = document.createElement('canvas'); c.width = probe.width; c.height = probe.height
        c.getContext('2d')!.drawImage(probe, 0, 0); probe.close()
        return c
      }
      const k = 2048 / long
      const w = Math.round(probe.width * k), h = Math.round(probe.height * k)
      probe.close()
      let bmp: ImageBitmap
      try { bmp = await createImageBitmap(file, { imageOrientation: 'from-image', resizeWidth: w, resizeHeight: h, resizeQuality: 'high' }) }
      catch { bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }) }
      const c = document.createElement('canvas'); c.width = w; c.height = h
      const x = c.getContext('2d')!; x.imageSmoothingQuality = 'high'
      x.drawImage(bmp, 0, 0, w, h); bmp.close()
      return c
    } catch { /* fall back */ }
  }
  return loadImg(url)
}

function safeThumb(...args: Parameters<typeof makeThumb>): string {
  try { return makeThumb(...args) } catch { try { return toCanvas(args[0], 200).toDataURL('image/jpeg', 0.7) } catch { return '' } }
}

/** Draw a media file (image, or the current frame of a video element) onto a canvas, long side ≤ max. */
function toCanvas(src: HTMLImageElement | HTMLVideoElement | HTMLCanvasElement, max: number): HTMLCanvasElement {
  const w0 = src instanceof HTMLVideoElement ? src.videoWidth : src instanceof HTMLCanvasElement ? src.width : src.naturalWidth
  const h0 = src instanceof HTMLVideoElement ? src.videoHeight : src instanceof HTMLCanvasElement ? src.height : src.naturalHeight
  const k = Math.min(1, max / Math.max(w0, h0))
  const c = document.createElement('canvas')
  c.width = Math.round(w0 * k)
  c.height = Math.round(h0 * k)
  const ctx = c.getContext('2d')!
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(src, 0, 0, c.width, c.height)
  return c
}
const loadImg = (url: string) => new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url })
const lmToPts = (lm?: number[][]) => lm?.map(([x, y, v, z]) => ({ x, y, z, visibility: v, presence: v }))
/** raw mask → Mask in the coordinate space of a W×H image */
const scaleMask = (m: RawMask | null | undefined, W: number, H: number): Mask | null => (m && W && H ? { w: m.w, h: m.h, data: m.data, sx: m.w / W, sy: m.h / H } : null)
const ROLE_SWATCH = { primary: '#ff2d26', secondary: '#ffce2e' }

const STATUS_COLOR: Record<CheckResult['status'], string> = { ok: '#34d399', warn: '#f5b942', fix: '#ff3b30', info: '#8b93a3' }
const MODE_SUB: Record<Mode, 'subAngles' | 'subMuscles' | 'subTechnique'> = { angles: 'subAngles', muscles: 'subMuscles', technique: 'subTechnique' }

function useResult(rec: AnalysisRecord, lang: Lang, src: HTMLCanvasElement | HTMLImageElement | null, raw: RawMask | null) {
  const W = src ? (src instanceof HTMLCanvasElement ? src.width : src.naturalWidth) : 0
  const H = src ? (src instanceof HTMLCanvasElement ? src.height : src.naturalHeight) : 0
  const pose = useMemo<Pose | null>(() => (src && rec.lm ? buildPose(lmToPts(rec.lm), W, H) : src ? buildPose(null, W, H) : null), [src, rec.lm, W, H])
  const exId = rec.exId
  const setup = exerciseSetup(exId)
  const muscles = musclesFor(exId)
  const evals = useMemo(() => (pose ? evaluateRules(pose, exId, lang) : { checks: [], skipped: [] }), [pose, exId, lang])
  // v2: the AI verdict's roles (same 29 anatomy.json ids) drive the existing fitted-muscle overlay; otherwise the typical roles
  const roles = useMemo(() => (rolesFromV2(rec.v2) as Partial<Record<Fine, Role>> | null) ?? rolesOrDefault(exId, rec.grip), [exId, rec.grip, rec.v2])
  const face = useMemo(() => (src && pose ? faceCue(src, pose) : undefined), [src, pose])
  const skinAt = useMemo(() => (src && pose?.ok ? skinSampler(src, W, H) : undefined), [src, pose, W, H])
  const anatomy = useMemo<FitResult>(() => (pose ? fitMuscles(pose, scaleMask(raw, W, H), roles, face, skinAt) : { drawn: [], notDrawn: [], occluders: [] }), [pose, raw, W, H, roles, face, skinAt])
  return { pose, setup, muscles, roles, anatomy, mask: scaleMask(raw, W, H), face, ...evals }
}

function specRows(t: ReturnType<typeof useT>, pose: Pose, exName: string, focus: string, mode: Mode, muscles: { primary: MuscleId[] }, lang: Lang, face?: 'skin' | 'dark'): [string, string][] {
  // the confirmed body view (z-depth + face cue) wins over the landmark-spread guess: a wide-grip back photo is BACK, not SIDE
  const view = (pose.ok ? artView(pose, face) : null) ?? pose.view
  const body = [11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28]
  const n = body.filter((i) => pose.pts[i]).length
  const f = mode === 'muscles' && muscles.primary.length ? muscles.primary.map((m) => l3(MUSCLE_NAMES[m], lang)).join(' / ') : focus
  return [
    [t('specSubject'), exName || '—'],
    [t('specFocus'), f || '—'],
    [t('specView'), t(view === 'front' ? 'viewFront' : view === 'back' ? 'viewBack' : 'viewSide')],
    [t('specPoints'), `${n}/12`],
  ]
}

/** Result "slide": overlay canvas + mode tabs + insights + checks + body map. Works for new and saved results. */
const GRIP_KEY: Record<Grip, 'gripWide' | 'gripClose' | 'gripReverse' | 'gripNeutral'> = { wide: 'gripWide', close: 'gripClose', reverse: 'gripReverse', neutral: 'gripNeutral' }
/** "Lat Pulldown · Wide grip" */
function exTitle(exId: string | undefined, grip: string | undefined, lang: Lang, t: ReturnType<typeof useT>): string {
  const ex = analysisEx(exId)
  if (!ex) return ''
  return exLabel(ex, lang) + (grip && GRIP_KEY[grip as Grip] ? ` · ${t(GRIP_KEY[grip as Grip])}` : '')
}

/** upscale (never downscale) so the long side is ≥ 1920 px; returns the source itself when it is already that big */
function hdCanvas(src: HTMLCanvasElement | HTMLImageElement | null): HTMLCanvasElement | HTMLImageElement | null {
  if (!src) return src
  const w = src instanceof HTMLImageElement ? src.naturalWidth : src.width, h = src instanceof HTMLImageElement ? src.naturalHeight : src.height
  const k = Math.min(3, 1920 / Math.max(w, h, 1))
  if (k <= 1.05) return src
  const c = document.createElement('canvas')
  c.width = Math.round(w * k); c.height = Math.round(h * k)
  const x = c.getContext('2d')!
  x.imageSmoothingQuality = 'high'
  x.drawImage(src, 0, 0, c.width, c.height)
  return c
}

function ResultView({ rec, src, mask, onChangeEx, guesses, aiImage, aiLeft }: { rec: AnalysisRecord; src?: HTMLCanvasElement | null; mask?: RawMask | null; onChangeEx?: (id: string, grip?: Grip) => void; guesses?: Guess[]; aiImage?: string | null; aiLeft?: number | null }) {
  const t = useT()
  const lang = useApp((s) => s.lang)
  const [img, setImg] = useState<HTMLCanvasElement | HTMLImageElement | null>(src ?? null)
  useEffect(() => {
    if (src) { setImg(src); return }
    if (rec.photo) loadImg(rec.photo).then(setImg).catch(() => setImg(null))
  }, [src, rec.photo])
  // HD: small photos are drawn on a ≥1920 px canvas so lines, outlines and text stay crisp on high-DPI screens and in the poster
  const hdImg = useMemo(() => hdCanvas(img), [img])
  const [raw, setRaw] = useState<RawMask | null>(mask ?? null)
  useEffect(() => {
    if (mask) { setRaw(mask); return }
    setRaw(null)
    if (rec.mask) pngToMask(rec.mask).then(setRaw).catch(() => setRaw(null))
  }, [mask, rec.mask])
  const { pose, setup, muscles, roles, anatomy, mask: maskS, checks, skipped, face } = useResult(rec, lang, hdImg, raw)
  const [mode, setMode] = useState<Mode>(rec.mode ?? setup.mode)
  useEffect(() => setMode(rec.mode ?? exerciseSetup(rec.exId).mode), [rec.exId, rec.mode])
  const [posterMsg, setPosterMsg] = useState('')
  const [vcCanvas, setVcCanvas] = useState<HTMLCanvasElement | null>(null)
  const [gravity, setGravity] = useState(true)
  const bodyMapRef = useRef<HTMLDivElement>(null)
  const roleKinds = useMemo(() => ROLE_ORDER.filter((r) => Object.values(roles).includes(r)), [roles])
  const canvas = useRef<HTMLCanvasElement>(null)
  const name = exTitle(rec.exId, rec.grip, lang, t)
  useEffect(() => {
    const c = canvas.current
    if (!c || !img || !pose) return
    const draw = () => {
      renderAnalysis(c, img, pose, {
        mode, lang, title: name || t('formCheck'), subtitle: t(MODE_SUB[mode]), profile: setup.profile, muscles, gravity,
        spec: pose.ok ? specRows(t, pose, name, l3(setup.profile.focus, lang), mode, muscles, lang, face) : [],
        anatomy: { drawn: anatomy.drawn, mask: maskS, roles: roleKinds, occluders: anatomy.occluders, hairZone: anatomy.hairZone, clothBottom: anatomy.clothBottom },
      })
      // test hook: the exact outlines that were drawn (checked by the anti-primitive e2e test)
      ;(window as unknown as { __d31MuscleShapes?: unknown }).__d31MuscleShapes = mode === 'muscles' && maskS ? anatomy.drawn.map((m) => ({ id: m.id, role: m.role, polys: m.polys, apo: m.apo })) : []
      ;(window as unknown as { __d31MuscleDebug?: unknown }).__d31MuscleDebug = { clothBottom: anatomy.clothBottom, view: pose.view, artView: pose.ok ? artView(pose, face) : null, face, notDrawn: anatomy.notDrawn, log: anchorDebug.map((d) => d.msg) }
    }
    draw()
    // redraw once the condensed font is ready
    document.fonts?.load('700 40px Oswald').then(draw).catch(() => {})
    // redraw once the D31 logo watermark has loaded (t264u)
    if (!watermarkReady()) loadWatermark().then((w) => { if (w) draw() }).catch(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [img, pose, mode, lang, rec.exId, rec.grip, anatomy, maskS, gravity])
  const hud: Hud = useMemo(() => hudWithV2(hudData(pose, checks, setup.profile, anatomy.drawn, anatomy.notDrawn, lang), rec.v2, lang), [pose, checks, setup.profile, anatomy, lang, rec.v2])
  const savePoster = async (format: ExportFormat = 'story') => {
    if (!img || !pose) return
    setPosterMsg('')
    try {
      await loadWatermark()
      const ov = document.createElement('canvas')
      renderAnalysis(ov, img, pose, {
        mode, lang, title: '', subtitle: '', profile: setup.profile, muscles, spec: [], chrome: false, labels: true, gravity,
        anatomy: { drawn: anatomy.drawn, mask: maskS, roles: roleKinds, occluders: anatomy.occluders, hairZone: anatomy.hairZone, clothBottom: anatomy.clothBottom },
      })
      const bm = await svgToImage(bodyMapRef.current?.querySelector('svg') ?? null)
      // v2: an AI illustration (step 2) replaces the photo and is labelled by the app; loads = AI estimate (never measured)
      const aiPhoto = aiImage ? await loadImg(aiImage).then((im) => toCanvas(im, 2048)).catch(() => null) : null
      const loads = rec.v2 ? Object.fromEntries(loadsFromV2(rec.v2).map((m) => [m.id, m.load])) : undefined
      const input = { overlay: aiPhoto ?? ov, bodyMap: bm, hud, title: name || t('formCheck'), lang, t: (k: string) => t(k as never), date: fmtDate(rec.date, lang), aiLabel: aiPhoto ? t('aiIllustration') : undefined, loads }
      const poster = format === 'feed' ? renderFeedPoster(input) : renderPoster(input)
      ;(window as unknown as { __d31Poster?: string }).__d31Poster = poster.toDataURL('image/png')
      ;(window as unknown as { __d31PosterSize?: number[] }).__d31PosterSize = [poster.width, poster.height]
      const how = await sharePoster(poster, exportFileName(format, rec.exId, rec.id))
      setPosterMsg(how === 'downloaded' ? t('posterReady') : '')
    } catch (e) {
      setPosterMsg(t('posterFail', { e: e instanceof Error ? e.message : String(e) }))
    }
  }
  const top = insights(checks)
  const [picking, setPicking] = useState(false)
  const alts = (guesses ?? []).filter((g) => g.id !== rec.exId)
  const unsure = !rec.exId && !!guesses?.length
  return (
    <div className="space-y-3" data-testid="od-result">
      <div className="overflow-hidden rounded-[22px] border border-white/10 bg-[#05070b]">
        <canvas ref={canvas} className="block w-full" data-testid="od-canvas" />
      </div>
      <div className="flex gap-1.5" role="tablist" data-testid="mode-tabs">
        {(['angles', 'muscles', 'technique'] as Mode[]).map((m) => (
          <button key={m} role="tab" data-testid={`mode-${m}`} aria-selected={mode === m} onClick={() => setMode(m)}
            className={`flex-1 rounded-xl border px-2 py-2 font-mono text-[11.5px] font-bold uppercase tracking-wider transition ${mode === m ? 'border-[#ff3b30]/60 bg-[#ff3b30]/12 text-white' : 'border-white/10 bg-white/[0.03] text-muted'}`}>
            {t(m === 'angles' ? 'modeAngles' : m === 'muscles' ? 'modeMuscles' : 'modeTechnique')}
          </button>
        ))}
      </div>

      {pose?.ok && (
        <div className="flex flex-wrap items-center gap-2">
          <Chip active={gravity} onClick={() => setGravity(!gravity)}>{t('gravityLine')}</Chip>
          <button data-testid="save-feed" onClick={() => savePoster('feed')} className="ml-auto flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
            <Save size={13} /> {t('exportFeed')}
          </button>
          <button data-testid="save-poster" onClick={() => savePoster('story')} className="flex items-center gap-1.5 rounded-xl border border-[#ff3b30]/50 bg-[#ff3b30]/10 px-3 py-2 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
            <Save size={13} /> {t('exportStory')}
          </button>
        </div>
      )}
      {posterMsg && <p className="px-1 text-[12px] text-cyan" data-testid="poster-msg">{posterMsg}</p>}
      {pose?.ok && rec.exId && <RomEstimate exId={rec.exId} metrics={pose.metrics} />}
      {pose?.ok && rec.exId && <GateNote exId={rec.exId} mode="counts" />}
      {mode === 'muscles' && pose?.ok && rec.exId && anatomy.drawn.length === 0 && (
        <div className="flex items-start gap-2 rounded-2xl border border-gold/25 bg-gold/[0.07] p-3 text-[13px] leading-snug text-gold" data-testid="no-muscles">
          <AlertTriangle size={15} className="mt-0.5 shrink-0" /> <span>{t('musclesNoneDrawn')}</span>
        </div>
      )}

      {onChangeEx && (unsure || rec.detected || picking) && (
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3" data-testid="detect-box">
          {rec.exId && rec.detected ? (
            <div className="flex items-center gap-2 text-[13px]"><ScanLine size={15} className="text-cyan" /> <span>{t('detectedAs', { x: name })}</span></div>
          ) : (
            <div className="flex items-start gap-2 text-[13px] text-gold"><AlertTriangle size={15} className="mt-0.5 shrink-0" /> <span>{t('pickExQ')}</span></div>
          )}
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            {rec.exId && rec.detected && <span className="text-[11.5px] text-dim">{t('changeQ')}</span>}
            {alts.map((g) => <Chip key={g.id} onClick={() => onChangeEx(g.id)}>{exLabel(analysisEx(g.id), lang)}</Chip>)}
            <Chip active={picking} onClick={() => setPicking(!picking)}>{t('otherEx')}</Chip>
          </div>
          {picking && <div className="mt-2"><ExercisePickerField value="" onPick={(id, g) => { setPicking(false); onChangeEx(id, g) }} /></div>}
        </div>
      )}

      {pose && !pose.ok ? (
        <div className="flex items-start gap-2 rounded-2xl border border-gold/25 bg-gold/[0.07] p-3 text-[13px] leading-snug text-gold" data-testid="no-pose">
          <AlertTriangle size={15} className="mt-0.5 shrink-0" /> <span>{t('noPose')}</span>
        </div>
      ) : (
        <div className="rounded-[22px] border border-white/10 bg-[#07090d] p-4" data-testid="insights">
          <div className="font-mono text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#ff3b30]">{t('odTitle')} · {t('keyPoints')}</div>
          <div className="mt-1 text-[26px] font-bold uppercase leading-none tracking-tight" style={{ fontFamily: 'Oswald, "Noto Sans Devanagari", "Noto Sans Gujarati", sans-serif' }}>{name || t('formCheck')}</div>
          {!rec.exId ? (
            <p className="mt-3 text-[13.5px] text-muted">{t('pickExercise')}</p>
          ) : top.length ? (
            <ul className="mt-3 space-y-2.5">
              {top.map((c) => (
                <li key={c.metric} className="flex gap-2 text-[14px] leading-snug">
                  <ChevronRight size={18} strokeWidth={3} className="mt-[1px] shrink-0 text-[#ff3b30]" />
                  <span><b className="text-white">{c.label}:</b> <span className="text-frost/90">{c.msg}</span></span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-[13.5px] text-muted">{setup.profile.checks.length ? t('angleNotMeasurable') : t('noRules')}</p>
          )}
          {rec.exId && setup.profile.cues.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">{setup.profile.cues.map((c, i) => <span key={i} className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-1 font-mono text-[10.5px] uppercase tracking-wide text-frost/80">{l3(c, lang)}</span>)}</div>
          )}
        </div>
      )}

      {pose?.ok && checks.length > 0 && (
        <div className="card p-3.5" data-testid="checks">
          <div className="label mb-2">{t('checksTitle')}</div>
          <div className="space-y-2">
            {checks.map((c) => (
              <div key={c.metric} className="flex items-start gap-2.5">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full" style={{ background: STATUS_COLOR[c.status] }} />
                <div className="min-w-0 flex-1 text-[13px] leading-snug">
                  <div className="flex items-baseline justify-between gap-2"><span className="font-semibold">{c.label}</span><span className="font-mono text-[12.5px] text-cyan">{c.value}</span></div>
                  {c.msg && <div className="text-muted">{c.msg}</div>}
                </div>
              </div>
            ))}
          </div>
          {skipped.length > 0 && <p className="mt-2.5 text-[11.5px] text-dim">{t('skippedNote', { x: skipped.join(', ') })}</p>}
        </div>
      )}

      {rec.exId && pose?.ok && <HudPanels hud={hud} t={t} />}

      {rec.exId && muscles.primary.length > 0 && (
        <div className="card p-3.5" data-testid="bodymap">
          <div className="label mb-2">{t('musclesWorked')}</div>
          <div ref={bodyMapRef}>
            <BodyMap primary={muscles.primary} secondary={muscles.secondary} frontLabel={t('viewFront')} backLabel={t('viewBack')} colors={{ primary: ROLE_SWATCH.primary, secondary: ROLE_SWATCH.secondary }} />
          </div>
          <div className="mt-3 grid grid-cols-1 gap-1.5" data-testid="muscle-list">
            {hud.muscles.map((m) => (
              <div key={m.id} className="flex items-center gap-2 text-[12.5px]">
                <span className="h-3 w-3 shrink-0" style={{ background: ROLE_COLOR[m.role].fill }} />
                <span className="font-semibold">{m.name}</span>
                <span className="text-dim">· {roleWord(m.role, lang)}</span>
                {pose?.ok && <span className={`ml-auto text-[11px] ${m.drawn ? 'text-cyan' : 'text-dim'}`}>{m.drawn ? t('drawnOnPhoto') : t('notInPhoto')}</span>}
              </div>
            ))}
          </div>
          {pose?.ok && anatomy.notDrawn.length > 0 && (
            <p className="mt-2.5 text-[11.5px] leading-snug text-dim" data-testid="not-drawn">
              {t('notDrawnTitle')}: {anatomy.notDrawn.map((m) => fineName(m.id, lang) + (m.reason === 'noArt' ? ` (${t('noArt')})` : '')).join(', ')}
            </p>
          )}
          <p className="mt-1.5 text-[11px] text-dim">{t('typicalRole')}</p>
        </div>
      )}

      {rec.v2 && (
        <>
          <VisualCoachView
            v2={rec.v2}
            base={hdImg}
            aiImage={aiImage ?? null}
            pose={pose}
            fallback={{ drawn: anatomy.drawn, mask: maskS, occluders: anatomy.occluders, hairZone: anatomy.hairZone, clothBottom: anatomy.clothBottom, srcW: hdImg?.width, srcH: hdImg?.height }}
            title={l3v(rec.v2.exercise.name, 'en') || name}
            fileId={rec.id}
            onCanvas={setVcCanvas}
          />
          <BiomechanicsBreakdown v2={rec.v2} left={aiLeft ?? null} composite={vcCanvas} fileId={rec.id} />
        </>
      )}
      {aiImage && !rec.v2?.mechanics && (
        <div className="card overflow-hidden p-0" data-testid="v2-ai-image">
          <div className="relative">
            <img src={aiImage} alt={t('aiIllustration')} className="block w-full" />
            <span className="absolute left-2 top-2 rounded-md border border-violet/60 bg-black/75 px-2 py-1 font-mono text-[10.5px] font-bold uppercase tracking-wider text-frost">{t('aiIllustration')}</span>
          </div>
          <p className="px-3 py-2 text-[11.5px] leading-snug text-dim">{t('v2RenderNote')}</p>
        </div>
      )}

      <p className="flex gap-1.5 px-1 text-[11.5px] leading-snug text-dim"><Info size={13} className="mt-[1px] shrink-0" /> {t('honestNote')}</p>

      {(rec.raw || Object.keys(rec.sections ?? {}).length > 0) && (
        <div>
          <div className="label mb-2 mt-2">{t('aiTitle')}</div>
          <AiCards sections={rec.sections} raw={rec.raw} />
        </div>
      )}
    </div>
  )
}

const V2_STATUS: Record<FormV2Analysis['form']['status'], { key: 'v2Good' | 'v2NeedsFix' | 'v2Warning'; color: string; Icon: typeof Eye }> = {
  good: { key: 'v2Good', color: '#34d399', Icon: CheckCircle2 },
  needs_fix: { key: 'v2NeedsFix', color: '#f7c548', Icon: AlertTriangle },
  warning: { key: 'v2Warning', color: '#f87171', Icon: AlertTriangle },
}
const CONF_KEY = { low: 'v2ConfLow', medium: 'v2ConfMedium', high: 'v2ConfHigh' } as const

/** v2 structured AI verdict: ✅ appreciation, ⚠️ warnings + exact fix, estimated load per muscle (never a measured %). */
export function FormV2Card({ v2 }: { v2: FormV2Analysis }) {
  const t = useT()
  const lang = useApp((s) => s.lang)
  const st = V2_STATUS[v2.form.status]
  const loads = loadsFromV2(v2)
  if (!v2.person_visible) return <div className="card p-3.5 text-[13px] text-gold" data-testid="v2-verdict">{t('v2NoPerson')}</div>
  return (
    <div className="card relative overflow-hidden p-4 pl-5" data-testid="v2-verdict">
      <span className="absolute inset-y-0 left-0 w-1" style={{ background: st.color }} />
      <div className="flex items-center gap-2" style={{ color: st.color }}><st.Icon size={16} /><span className="label" style={{ color: st.color }}>{t('v2Title')} · {t(st.key)}</span></div>
      {l3v(v2.exercise.name, lang) && <div className="title-hud mt-1.5 text-[15px] text-frost">{l3v(v2.exercise.name, lang)}</div>}
      <div className="mt-0.5 font-mono text-[10.5px] uppercase tracking-wider text-dim">{t('v2Confidence', { c: t(CONF_KEY[v2.exercise.confidence]) })}</div>
      {v2.form.appreciation.length > 0 && (
        <div className="mt-3">
          <div className="label mb-1 !text-ok">✅ {t('v2Appreciation')}</div>
          <ul className="space-y-1">{v2.form.appreciation.map((a, i) => <li key={i} className="text-[13.5px] leading-snug text-frost/95">• {l3v(a, lang)}</li>)}</ul>
        </div>
      )}
      {v2.form.warnings.length > 0 && (
        <div className="mt-3">
          <div className="label mb-1 !text-warn">⚠️ {t('v2Warnings')}</div>
          <ul className="space-y-2">{v2.form.warnings.map((w, i) => (
            <li key={i} className="text-[13.5px] leading-snug">
              <span className={w.severity === 'major' ? 'text-bad' : 'text-warn'}>{l3v(w.issue, lang)}</span>
              <span className="mt-0.5 block text-frost/90"><b className="text-cyan">{t('v2Fix')}:</b> {l3v(w.fix, lang)}</span>
            </li>
          ))}</ul>
        </div>
      )}
      {loads.length > 0 && (
        <div className="mt-3" data-testid="v2-loads">
          <div className="label mb-1.5">{t('v2Load')}</div>
          <div className="space-y-1.5">
            {loads.map((m) => (
              <div key={m.id} className="grid grid-cols-[1fr_1.1fr_auto] items-center gap-2 font-mono text-[10.5px] uppercase">
                <span className="truncate text-frost">{fineName(m.id as Fine, lang)}</span>
                <span className="h-1.5 bg-white/10"><span className="block h-full" style={{ width: Math.max(2, m.load) + '%', background: ROLE_COLOR[m.role as Role].text }} /></span>
                <span style={{ color: ROLE_COLOR[m.role as Role].text }}>{m.load} {t('v2Est')}</span>
              </div>
            ))}
          </div>
          <p className="mt-2 text-[10.5px] text-dim">{t('v2EstimateNote')}</p>
        </div>
      )}
      {l3v(v2.movement_path_cue, lang) && <p className="mt-3 text-[12.5px] leading-snug text-muted"><b className="text-frost">{t('v2Path')}:</b> {l3v(v2.movement_path_cue, lang)}</p>}
      {l3v(v2.coaching_summary, lang) && <p className="mt-1.5 text-[12.5px] leading-snug text-muted"><b className="text-frost">{t('v2Summary')}:</b> {l3v(v2.coaching_summary, lang)}</p>}
      {l3v(v2.exercise.visibility_note, lang) && <p className="mt-1.5 text-[11px] leading-snug text-dim">{l3v(v2.exercise.visibility_note, lang)}</p>}
    </div>
  )
}

/** Visual Exercise Coach composite (Gem-style): AI-painted muscle photo (or the original photo) + app-drawn title, cyan
 *  alignment lines, leader-line callouts, FORM CUE, legend and the D31 emblem. Save / Download HD exports this canvas. */
function VisualCoachView({ v2, base, aiImage, pose, fallback, title, fileId, onCanvas }: { v2: FormV2Analysis; base: HTMLCanvasElement | HTMLImageElement | null; aiImage: string | null; pose: Pose | null; fallback?: FallbackAnatomy | null; title: string; fileId: string; onCanvas?: (c: HTMLCanvasElement | null) => void }) {
  const t = useT()
  const box = useRef<HTMLDivElement>(null)
  const [cv, setCv] = useState<HTMLCanvasElement | null>(null)
  const [msg, setMsg] = useState('')
  useEffect(() => {
    let stop = false
    ;(async () => {
      await loadWatermark().catch(() => null)
      try { await (document as unknown as { fonts?: { load: (f: string) => Promise<unknown> } }).fonts?.load('700 40px Oswald') } catch { /* system font */ }
      const aiLoaded = aiImage ? await loadImg(aiImage).catch(() => null) : null
      const src = aiLoaded ?? base
      if (stop || !src) return
      const c = composeVisual(src as HTMLCanvasElement, { title, v2, pose, name: (id) => fineName(id as Fine, 'en'), aiPainted: !!aiLoaded, fallback })
      c.className = 'block w-full'
      c.setAttribute('data-testid', 'vc-canvas')
      box.current?.replaceChildren(c)
      setCv(c)
      onCanvas?.(c)
      ;(window as unknown as { __d31Visual?: string }).__d31Visual = c.toDataURL('image/jpeg', 0.92)
    })()
    return () => { stop = true }
  }, [v2, base, aiImage, pose, title])
  const saveHd = async () => {
    if (!cv) return
    try { const how = await sharePoster(cv, 'd31-visual-' + fileId.slice(0, 6) + '.png'); setMsg(how === 'downloaded' ? t('vcSaved') : '') } catch (e) { setMsg(t('posterFail', { e: e instanceof Error ? e.message : String(e) })) }
  }
  return (
    <div className="card overflow-hidden p-0" data-testid="vc-visual">
      <div ref={box} className="bg-[#05070b]" />
      <div className="px-3 py-2.5">
        <Button className="w-full" variant="outline" data-testid="vc-save" disabled={!cv} onClick={saveHd}><Save size={15} /> {t('vcSave')}</Button>
        <p className="mt-1.5 text-center text-[11px] leading-snug text-dim">{aiImage ? t('vcAiPaint') : t('bdFallbackPaint')}</p>
      </div>
      {msg && <p className="px-3 pb-2 text-[11.5px] text-ok">{msg}</p>}
    </div>
  )
}

/** Exact D31.UNIVERSE VISUAL ANALYSIS card (Darshan's Gem layout). Confidence is only High / Medium / Low — never a %. */
export function VisualAnalysisCard({ v2, left }: { v2: FormV2Analysis; left: number | null }) {
  const t = useT()
  const lang = useApp((s) => s.lang)
  if (!v2.person_visible) return <div className="card p-3.5 text-[13px] text-gold" data-testid="vc-card">{t('v2NoPerson')}</div>
  const confRaw = t(CONF_KEY[v2.exercise.confidence])
  const conf = confRaw.charAt(0).toUpperCase() + confRaw.slice(1)
  const Row = ({ k, children }: { k: string; children: React.ReactNode }) => (
    <div className="border-t border-white/10 py-2.5">
      <div className="font-mono text-[10.5px] font-bold uppercase tracking-[0.16em] text-cyan">{k}</div>
      <div className="mt-1 text-[13.5px] leading-snug text-frost/95">{children}</div>
    </div>
  )
  const list = (xs: string[]) => xs.length ? <ul className="space-y-1">{xs.map((x, i) => <li key={i}>• {x}</li>)}</ul> : <span className="text-dim">{t('vcNone')}</span>
  return (
    <div className="card p-4" data-testid="vc-card">
      <div className="flex items-center gap-2"><span className="h-px flex-1 bg-white/25" /><span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-white">{t('vcHeader')}</span><span className="h-px flex-1 bg-white/25" /></div>
      <div className="mt-2">
        <Row k={t('vcExercise')}><b className="title-hud text-[15px] text-white">{l3v(v2.exercise.name, lang)}</b></Row>
        <Row k={t('vcConfidence')}>{conf}</Row>
        <Row k={t('vcPhase')}>{l3v(v2.movement_phase_label, lang) || v2.phase}</Row>
        <Row k={t('vcMechanics')}>{l3v(v2.mechanics, lang)}</Row>
        <Row k={t('vcGood')}>{list(v2.form.appreciation.map((a) => l3v(a, lang)))}</Row>
        <Row k={t('vcOkay')}>{list((v2.okay ?? []).map((a) => l3v(a, lang)))}</Row>
        <Row k={t('vcAttention')}>{v2.form.warnings.length ? <ul className="space-y-1.5">{v2.form.warnings.map((w, i) => <li key={i}><span className={w.severity === 'major' ? 'text-bad' : 'text-warn'}>• {l3v(w.issue, lang)}</span><span className="block text-frost/90"><b className="text-cyan">{t('v2Fix')}:</b> {l3v(w.fix, lang)}</span></li>)}</ul> : <span className="text-dim">{t('vcNone')}</span>}</Row>
        <Row k={t('vcNext')}>{list((v2.next_step ?? []).map((a) => l3v(a, lang)))}</Row>
        <Row k={t('vcVerdict')}><b className="text-gold">{l3v(v2.verdict, lang)}</b></Row>
      </div>
      <div className="mt-1 flex items-center justify-between border-t border-white/10 pt-2 text-[10.5px] text-dim">
        <span>{t('v2EstimateNote')}</span>
        {left !== null && <Badge tone={left > 0 ? 'violet' : 'bad'} data-testid="vc-left">{t('vcLeft', { n: left })}</Badge>}
      </div>
    </div>
  )
}

/** v2 controls under the result: consent note, step 1 (AI verdict) and step 2 (AI illustration). Guest / offline / not configured
 *  → a friendly note; the on-device check keeps working and nothing can crash the screen. */
function FormV2Panel({ rec, base, aiImage, onAiImage, onAiLeft }: { rec: AnalysisRecord; base: HTMLCanvasElement; aiImage: string | null; onAiImage: (u: string | null) => void; onAiLeft?: (n: number | null) => void }) {
  const t = useT()
  const lang = useApp((s) => s.lang)
  const user = useApp((s) => s.user)
  const [busy, setBusy] = useState<'' | 'form' | 'render' | 'vc1' | 'vc2'>('')
  const [note, setNote] = useState('')
  const [left, setLeft] = useState<number | null>(null)
  const save = (v2: FormV2Analysis) => useApp.setState((st) => ({ analyses: st.analyses.map((a) => (a.id === rec.id ? { ...a, v2 } : a)) }))
  // QA hook (same family as __d31Poster): lets the e2e test show a verdict without a Gemini call; input is sanitised
  useEffect(() => {
    const w = window as unknown as { __d31SetV2?: (a: unknown) => void }
    w.__d31SetV2 = (a) => save(sanitizeAnalysis(a))
    return () => { delete w.__d31SetV2 }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rec.id])
  const errText = (e: unknown) => {
    const c = e instanceof FormV2Error ? e.code : 'error'
    if (c === 'offline_build') return t('v2Offline')
    if (c === 'offline') return t('v2OfflineNet')
    if (c === 'auth') return t('v2SignIn')
    if (c === 'ai_not_configured') return t('v2NotOn')
    if (c === 'limit') return t('v2Limit')
    if (c === 'ai_quota') return t('vcQuota')
    return t('aiFailed', { e: e instanceof Error ? e.message : String(e) })
  }
  const photo = () => toCanvas(base, 1024).toDataURL('image/jpeg', 0.85)
  const pose = () => buildPose(lmToPts(rec.lm), base.width, base.height)
  const runForm = async () => {
    if (busy) return
    setNote('')
    if (!isLive) { setNote(t('v2Offline')); return }
    if (!user) { setNote(t('v2SignIn')); return }
    setBusy('form')
    try {
      const p = pose()
      const ex = analysisEx(rec.exId)
      const r = await requestFormV2({ image: photo(), mimeType: 'image/jpeg', lang, angles: p.ok ? anglesForAi(p.metrics) : {}, exerciseHint: ex ? exLabel(ex, 'en') : undefined, view: p.ok ? p.view : undefined, exerciseId: rec.exId })
      save(r.analysis)
      onAiImage(null)
      if (typeof r.remaining === 'number') setLeft(r.remaining)
    } catch (e) { setNote(errText(e)) } finally { setBusy('') }
  }
  // 1-tap Visual Exercise Coach: analyze-form (1/2) → render-anatomy (2/2); the app draws every label on top
  const photoHD = () => toCanvas(base, 1536).toDataURL('image/jpeg', 0.9)
  const runAll = async () => {
    if (busy) return
    setNote('')
    if (!isLive) { setNote(t('v2Offline')); return }
    if (!user) { setNote(t('v2SignIn')); return }
    let v2 = rec.v2 && rec.v2.mechanics ? rec.v2 : null
    try {
      if (!v2) {
        setBusy('vc1')
        const p = pose()
        const ex = analysisEx(rec.exId)
        const r = await requestFormV2({ image: photo(), mimeType: 'image/jpeg', lang, angles: p.ok ? anglesForAi(p.metrics) : {}, exerciseHint: ex ? exLabel(ex, 'en') : undefined, view: p.ok ? p.view : undefined, exerciseId: rec.exId })
        save(r.analysis); onAiImage(null); v2 = r.analysis
        if (typeof r.remaining === 'number') setLeft(r.remaining)
      }
      if (!v2.person_visible || (!v2.muscles.primary.length && !v2.muscles.secondary.length)) return
      setBusy('vc2')
      const nm = (r: RoleV2) => v2!.muscles[r].map((m) => ({ id: m.id, load: m.load, name: fineName(m.id as Fine, 'en') }))
      const ex = analysisEx(rec.exId)
      const r = await requestAnatomyRender({ image: photoHD(), mimeType: 'image/jpeg', aspect: base.width / base.height, exerciseName: l3v(v2.exercise.name, 'en') || (ex ? exLabel(ex, 'en') : ''), view: v2.view, muscles: { primary: nm('primary'), secondary: nm('secondary'), stabilizer: nm('stabilizer') } })
      onAiImage(r.dataUrl)
      if (typeof r.remaining === 'number') onAiLeft?.(r.remaining)
    } catch (e) { setNote(errText(e)) } finally { setBusy('') }
  }
  const runRender = async () => {
    if (busy || !rec.v2) return
    setNote('')
    setBusy('render')
    try {
      const nm = (r: RoleV2) => rec.v2!.muscles[r].map((m) => ({ id: m.id, load: m.load, name: fineName(m.id as Fine, 'en') }))
      const ex = analysisEx(rec.exId)
      const r = await requestAnatomyRender({ image: photo(), mimeType: 'image/jpeg', exerciseName: ex ? exLabel(ex, 'en') : l3v(rec.v2.exercise.name, 'en'), view: rec.v2.view, muscles: { primary: nm('primary'), secondary: nm('secondary'), stabilizer: nm('stabilizer') } })
      onAiImage(r.dataUrl)
    } catch (e) { setNote(errText(e)) } finally { setBusy('') }
  }
  return (
    <div className="glass-panel mt-3 p-4" data-testid="v2-panel">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="label flex items-center gap-1.5"><Sparkles size={13} className="text-gold" /> {t('v2Title')}</div>
          <p className="mt-0.5 text-[12px] leading-snug text-muted">{t('v2Sub')}</p>
        </div>
        {left !== null && <Badge tone={left > 0 ? 'violet' : 'bad'}>{t('v2Left', { n: left })}</Badge>}
      </div>
      <Button className="mt-3 w-full" size="lg" data-testid="vc-run" disabled={!!busy} onClick={runAll}>
        {busy === 'vc1' || busy === 'vc2'
          ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-black/30 border-t-black" /> {t(busy === 'vc1' ? 'vcStep1' : 'vcStep2')}</>
          : <><Sparkles size={16} /> {t('vcRun')}</>}
      </Button>
      <p className="mt-1 px-1 text-[11px] leading-snug text-dim">{t('vcRunSub')}</p>
      <p className="mt-3 flex gap-1.5 rounded-xl border border-cyan/20 bg-cyan/[0.05] px-3 py-2 text-[11.5px] leading-snug text-frost/85" data-testid="v2-consent">
        <ShieldCheck size={14} className="mt-[1px] shrink-0 text-cyan" /> <span>{t('v2Consent')}</span>
      </p>
      <Button className="mt-3 w-full" variant="outline" data-testid="v2-run" disabled={!!busy} onClick={runForm}>
        {busy === 'form' ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" /> {t('v2Running')}</> : <><Sparkles size={15} /> {t('v2Run')}</>}
      </Button>
      {rec.v2 && rec.v2.person_visible && (rec.v2.muscles.primary.length > 0 || rec.v2.muscles.secondary.length > 0) && (
        <>
          <Button className="mt-2 w-full" variant="ghost" data-testid="v2-render" disabled={!!busy} onClick={runRender}>
            {busy === 'render' ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" /> {t('v2Rendering')}</> : <><Sparkles size={15} /> {t('v2Render')}{aiImage ? ' ✓' : ''}</>}
          </Button>
          <p className="mt-1 px-1 text-[11px] leading-snug text-dim">{t('v2RenderSub')} · {t('aiIllustration')}</p>
        </>
      )}
      {note && (
        <div className="mt-3 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-[12px] leading-snug text-muted" data-testid="v2-note">
          {note}
          {isLive && !user && <Button size="sm" variant="outline" className="mt-2 w-full" onClick={() => navigate('/auth')}>{t('v2SignInBtn')}</Button>}
        </div>
      )}
    </div>
  )
}

function HudPanels({ hud, t }: { hud: Hud; t: ReturnType<typeof useT> }) {
  const head = (n: string, k: string) => (
    <div className="mb-2 flex items-center gap-2 font-mono text-[10.5px] font-bold uppercase tracking-[0.16em]"><span className="text-[#ff3b30]">{n}</span><span className="text-white">{t(k as never)}</span></div>
  )
  const box = 'relative rounded-xl border border-white/10 bg-[#0a0e15] p-3 before:absolute before:left-0 before:top-0 before:h-3 before:w-3 before:border-l-2 before:border-t-2 before:border-[#ff3b30]'
  const g = hud.gauge
  const v = g ? Math.max(0, Math.min(180, g.value)) : 0
  const R = 46, cx = 60, cy = 58
  const end = { x: cx + Math.cos(Math.PI + (v / 180) * Math.PI) * R, y: cy + Math.sin(Math.PI + (v / 180) * Math.PI) * R }
  return (
    <div className="grid grid-cols-2 gap-2" data-testid="hud">
      <div className={box}>
        {head('01', 'hudTarget')}
        <ul className="space-y-1">
          {hud.muscles.filter((m) => m.role === 'primary').slice(0, 4).map((m) => (
            <li key={m.id} className="flex items-center gap-1.5 font-mono text-[10.5px] uppercase leading-tight text-frost"><span className="h-2 w-2 shrink-0" style={{ background: ROLE_COLOR.primary.fill }} />{m.name}</li>
          ))}
        </ul>
      </div>
      <div className={box} data-testid="hud-gauge">
        {head('02', 'hudAngles')}
        {g ? (
          <div className="flex flex-col items-center">
            <svg viewBox="0 0 120 70" className="w-full max-w-[150px]">
              <path d={`M${cx - R},${cy} A${R},${R} 0 0 1 ${cx + R},${cy}`} stroke="rgba(255,255,255,0.14)" strokeWidth="9" fill="none" />
              {v > 0 && <path d={`M${cx - R},${cy} A${R},${R} 0 0 1 ${end.x.toFixed(1)},${end.y.toFixed(1)}`} stroke="#ff3b30" strokeWidth="9" fill="none" />}
              <line x1={cx} y1={cy} x2={cx + (end.x - cx) * 0.78} y2={cy + (end.y - cy) * 0.78} stroke="#fff" strokeWidth="2.5" />
            </svg>
            <div className="-mt-1 text-[24px] font-bold leading-none" style={{ fontFamily: 'Oswald, sans-serif' }}>{Math.round(g.value)}°</div>
            <div className="mt-0.5 font-mono text-[9.5px] uppercase text-dim">{g.label} · EST.</div>
          </div>
        ) : <p className="text-[11.5px] text-dim">{t('hudNoAngle')}</p>}
      </div>
      <div className={box}>
        {head('03', 'hudPath')}
        <ul className="space-y-1.5">{hud.path.map((c, i) => <li key={i} className="flex gap-1.5 font-mono text-[10.5px] uppercase leading-snug text-frost/90"><span className="text-[#ff3b30]">↻</span>{c}</li>)}</ul>
      </div>
      <div className={box} data-testid="hud-form">
        {head('04', 'hudForm')}
        {hud.form.length ? (
          <ul className="space-y-1.5">{hud.form.map((f, i) => <li key={i} className="flex gap-1.5 text-[11px] leading-snug"><span className={f.ok ? 'text-[#34d399]' : 'text-gold'}>{f.ok ? '✓' : '!'}</span><span className="text-frost/90">{f.text}</span></li>)}</ul>
        ) : <p className="text-[11.5px] text-dim">{t('hudNoForm')}</p>}
      </div>
      <div className={`${box} col-span-2`} data-testid="hud-activation">
        {head('05', 'hudActivation')}
        <div className="space-y-1.5">
          {hud.muscles.slice(0, 6).map((m) => (
            <div key={m.id} className="grid grid-cols-[1fr_1.1fr_auto] items-center gap-2 font-mono text-[10.5px] uppercase">
              <span className="truncate text-frost">{m.name}</span>
              <span className="h-1.5 bg-white/10"><span className="block h-full" style={{ width: `${ROLE_LEVEL[m.role] * 100}%`, background: ROLE_COLOR[m.role].text }} /></span>
              <span style={{ color: ROLE_COLOR[m.role].text }}>{roleWordShort(m.role, t)}</span>
            </div>
          ))}
        </div>
        <p className="mt-2 text-[10.5px] text-dim">{t('typicalRole')}</p>
      </div>
    </div>
  )
}
const roleWordShort = (r: 'primary' | 'secondary' | 'stabilizer', t: ReturnType<typeof useT>) => (r === 'primary' ? t('primaryM') : r === 'secondary' ? t('secondaryM') : roleWord('stabilizer', useApp.getState().lang))

function ExercisePickerField({ value, onPick, onText, placeholder }: { value: string; onPick: (id: string, grip?: Grip) => void; onText?: (q: string) => void; placeholder?: string }) {
  const t = useT()
  const lang = useApp((s) => s.lang)
  const [q, setQ] = useState(value)
  const [open, setOpen] = useState(false)
  useEffect(() => setQ(value), [value])
  const list = useMemo(() => matchExercises(q, 8).map((m) => analysisEx(m.id)!).filter(Boolean), [q])
  const resolved = useMemo(() => (q.trim() ? resolveExercise(q) : null), [q])
  const grip = parseQuery(q).grip
  const choose = (id: string) => {
    const label = exLabel(analysisEx(id), lang) + (grip ? ` ${t(GRIP_KEY[grip])}` : '')
    setQ(label); setOpen(false); onText?.(label); onPick(id, grip)
  }
  return (
    <div className="relative">
      <SearchBox testid="ex-input" placeholder={placeholder ?? t('exSearchPh')} value={q} onFocus={() => setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 150)}
        onValue={(v) => { setQ(v); setOpen(true); onText?.(v) }}
        onKeyDown={(e) => { if (e.key === 'Enter' && resolved) { e.preventDefault(); choose(resolved.id) } }} />
      {q.trim() && (
        <p className={`mt-1 px-1 text-[11.5px] ${resolved ? 'text-cyan' : 'text-gold'}`} data-testid="ex-resolved">
          {resolved ? t('exResolved', { x: exTitle(resolved.id, resolved.grip, lang, t) }) : t('exNotFound', { x: q.trim() })}
        </p>
      )}
      {open && list.length > 0 && (
        <div className="absolute inset-x-0 top-full z-30 mt-1 overflow-hidden rounded-2xl border border-white/10 bg-[#0b0f17] shadow-xl" data-testid="ex-suggest">
          {list.map((e) => (
            <button key={e.id} type="button" className="block w-full px-3 py-2.5 text-left text-[13.5px] hover:bg-white/[0.06]" onMouseDown={(ev) => ev.preventDefault()}
              onClick={() => choose(e.id)}>
              {exLabel(e, lang)}{grip ? ` · ${t(GRIP_KEY[grip])}` : ''}{lang !== 'en' && <span className="ml-1.5 text-[11.5px] text-dim">{e.name}</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function makeThumb(base: HTMLCanvasElement, lm: number[][] | undefined, exId: string | undefined, mode: Mode, lang: Lang, mask?: RawMask | null, grip?: string): string {
  const small = document.createElement('canvas')
  const k = Math.min(1, 200 / Math.max(base.width, base.height))
  const w = Math.round(base.width * k), h = Math.round(base.height * k)
  // fit at full resolution (precise contour), then draw scaled down
  const full = buildPose(lmToPts(lm), base.width, base.height)
  const mk = scaleMask(mask, base.width, base.height)
  const fit: Pick<FitResult, 'drawn' | 'occluders' | 'clothBottom'> = full.ok && mode === 'muscles' ? fitMuscles(full, mk, rolesOrDefault(exId, grip), faceCue(base, full), skinSampler(base, base.width, base.height)) : { drawn: [], occluders: [] }
  const sc = (p: { x: number; y: number }) => ({ x: p.x * k, y: p.y * k })
  const drawn = fit.drawn.map((m) => ({ ...m, anchor: sc(m.anchor), polys: m.polys.map((q) => q.map(sc)), fibers: m.fibers.map((q) => q.map(sc)), partFibers: m.partFibers?.map((g) => g.map((q) => q.map(sc))), partBands: m.partBands?.map((g) => g.map((q) => q.map(sc))) }))
  const pose = buildPose(lmToPts(lm), w, h)
  const setup = exerciseSetup(exId)
  renderAnalysis(small, base, pose, { mode, lang, title: '', subtitle: '', profile: setup.profile, muscles: musclesFor(exId), spec: [], chrome: false, anatomy: { drawn, mask: scaleMask(mask, w, h), roles: [], occluders: fit.occluders.map((q) => q.map(sc)), clothBottom: fit.clothBottom ? fit.clothBottom * k : undefined } })
  return small.toDataURL('image/jpeg', 0.72)
}

function FormCheck({ initialEx }: { initialEx: string }) {
  const t = useT()
  const s = useApp()
  const [files, setFiles] = useState<File[]>([])
  const [exText, setExText] = useState(() => (initialEx && analysisEx(initialEx) ? exLabel(analysisEx(initialEx), useApp.getState().lang) : ''))
  const [prompt, setPrompt] = useState('')
  const [busy, setBusy] = useState<'' | 'model' | 'ai'>('')
  const [err, setErr] = useState<string | null>(null)
  const [aiNote, setAiNote] = useState<string | null>(null)
  const [remaining, setRemaining] = useState<number | null>(null)
  const scanLim = useLimit('scans')
  const [scanHit, setScanHit] = useState(false)
  const [current, setCurrent] = useState<{ id: string; base: HTMLCanvasElement; guesses: Guess[]; mask: RawMask | null } | null>(null)
  const [aiImage, setAiImage] = useState<string | null>(null)
  const [aiLeft, setAiLeft] = useState<number | null>(null)
  const [view, setView] = useState<AnalysisRecord | null>(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const media = files[0]
  const isVideo = !!media?.type.startsWith('video/')
  const rec = current ? s.analyses.find((a) => a.id === current.id) ?? null : null
  // history thumbnails made before v4.4.4 were greyscale: re-draw them once from the stored full-colour photo
  useEffect(() => {
    const old = s.analyses.filter((a) => a.kind === 'ondevice' && a.photo && !a.thumbColor)
    if (!old.length) return
    let stop = false
    ;(async () => {
      for (const a of old) {
        if (stop) return
        try {
          const im = await loadImg(a.photo!)
          const base = document.createElement('canvas'); base.width = im.naturalWidth; base.height = im.naturalHeight
          base.getContext('2d')!.drawImage(im, 0, 0)
          const mk = a.mask ? await pngToMask(a.mask).catch(() => null) : null
          const thumb = makeThumb(base, a.lm, a.exId, a.mode ?? exerciseSetup(a.exId).mode, s.lang, mk, a.grip)
          useApp.setState((st) => ({ analyses: st.analyses.map((x) => (x.id === a.id ? { ...x, thumb, thumbColor: true } : x)) }))
        } catch { useApp.setState((st) => ({ analyses: st.analyses.map((x) => (x.id === a.id ? { ...x, thumb: x.photo, thumbColor: true } : x)) })) }
      }
    })()
    return () => { stop = true }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  // clean out any legacy fake demo entries that are still in memory
  useEffect(() => {
    if (s.analyses.some((a) => a.demo)) useApp.setState({ analyses: s.analyses.filter((a) => !a.demo) })
  }, [s.analyses])
  useEffect(() => {
    if (!media) { setPreviewUrl(''); return }
    const u = URL.createObjectURL(media)
    setPreviewUrl(u)
    return () => URL.revokeObjectURL(u)
  }, [media])

  const pick = (list: FileList | null) => {
    if (!list) return
    const arr = [...list].filter((f) => f.type.startsWith('image/') || f.type.startsWith('video/')).slice(0, 3)
    const big = arr.find((f) => f.size > 20 * 1024 * 1024)
    setErr(big ? `${big.name}: max 20 MB` : null)
    setFiles(arr.filter((f) => f.size <= 20 * 1024 * 1024))
    setCurrent(null)
    setAiNote(null)
    setAiImage(null)
  }

  const update = (id: string, patch: Partial<AnalysisRecord>) =>
    useApp.setState({ analyses: useApp.getState().analyses.map((a) => (a.id === id ? { ...a, ...patch } : a)) })

  const run = async () => {
    if (!media || !previewUrl || busy) return
    // the typed exercise ALWAYS wins over auto-detect; an unrecognised name stops here instead of guessing
    const typed = exText.trim()
    const want = typed ? resolveExercise(typed) : null
    if (typed && !want) { setErr(t('exNotFound', { x: typed })); return }
    if (!(await spend('scans'))) { setScanHit(true); return } // daily form-scan limit (config/limits.ts)
    setScanHit(false)
    const exId = want?.id ?? ''
    const grip = want?.grip
    setBusy('model')
    setErr(null)
    setAiNote(null)
    setCurrent(null)
    setAiImage(null)
    try {
      let srcEl: HTMLImageElement | HTMLVideoElement | HTMLCanvasElement
      if (isVideo) {
        const v = video.current!
        if (v.readyState < 2) await new Promise((r) => v.addEventListener('loadeddata', r, { once: true }))
        if (v.currentTime === 0) { v.currentTime = Math.min(0.5, (v.duration || 1) / 2); await new Promise((r) => v.addEventListener('seeked', r, { once: true })) }
        v.pause()
        srcEl = v
      } else srcEl = isVideo ? await loadImg(previewUrl) : await loadPhotoSafe(media, previewUrl)
      const base = toCanvas(srcEl, 1080)
      // display / poster capped at 2048 px (a 12–48 MP phone photo decoded at 4096 px can exhaust memory on phones)
      const full = toCanvas(srcEl, 2048)
      const det = await detectPhoto(base)
      const raw = det.lm
      const lm = raw?.map((p) => [+p.x.toFixed(4), +p.y.toFixed(4), +(Math.min(p.visibility ?? 0, p.presence ?? 1)).toFixed(3), +(p.z ?? 0).toFixed(4)])
      const pose = buildPose(lmToPts(lm), base.width, base.height)
      const guesses = exId ? [] : guessExercise(pose)
      const chosen = exId || (guesses[0]?.sure ? guesses[0].id : '')
      const photoC = toCanvas(base, 720)
      const mode = exerciseSetup(chosen || undefined).mode
      const id = uid()
      const record: AnalysisRecord = {
        id, date: new Date().toISOString(), exId: chosen || undefined, prompt, sections: {}, raw: '', kind: 'ondevice',
        photo: photoC.toDataURL('image/jpeg', 0.86), lm: pose.ok ? lm : undefined, poseFound: pose.ok, detected: !exId && !!chosen,
        mask: pose.ok && det.mask ? maskToPng(det.mask) : undefined, grip: exId ? grip : undefined, imgHash: det.hash,
        thumb: safeThumb(base, pose.ok ? lm : undefined, chosen || undefined, mode, s.lang, det.mask, exId ? grip : undefined), thumbColor: true,
      }
      s.addAnalysis(record)
      setCurrent({ id, base: full, guesses, mask: det.mask })
      setTimeout(() => document.getElementById('result')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60)
      // AI coach in addition (only when the backend is really configured + signed in)
      if (isLive && s.user) {
        setBusy('ai')
        try {
          const ai = await runAnalysis({ files, prompt, exercise: chosen ? (analysisEx(chosen) as never) : undefined, lang: s.lang, question: prompt })
          if (ai) {
            update(id, { sections: ai.sections as Record<string, string>, raw: ai.raw })
            // Gemini vision as a tie-break when the on-device check was unsure: only among the plausible candidates
            if (!chosen && guesses.length) {
              const pickId = mentionedExercise(((ai.sections as Record<string, string>)['WHAT I SEE'] ?? '') + ' ' + ai.raw.slice(0, 600), guesses.map((g) => g.id))
              if (pickId) {
                update(id, { exId: pickId, detected: true, mode: undefined, thumb: makeThumb(base, pose.ok ? lm : undefined, pickId, exerciseSetup(pickId).mode, s.lang, det.mask) })
                setAiNote(t('aiTiebreak', { x: exLabel(analysisEx(pickId), s.lang) }))
              }
            }
            if (typeof ai.remaining === 'number') setRemaining(ai.remaining)
          }
        } catch (e) {
          setAiNote(t('aiFailed', { e: e instanceof Error ? e.message : String(e) }))
        }
      } else if (!isLive) setAiNote(t('aiNotConnected'))
    } catch (e) {
      // never show raw engine text such as "Aborted(). Build with -sASSERTIONS for more info."
      const raw = e instanceof Error ? e.message : String(e)
      setErr(isWasmAbort(e) || /Aborted|RuntimeError|wasm/i.test(raw) ? t('poseEngineFail') : raw)
    } finally {
      setBusy('')
    }
  }

  const changeEx = (newId: string, grip?: Grip) => {
    if (!current || !rec) return
    const mode = exerciseSetup(newId || undefined).mode
    update(rec.id, { exId: newId || undefined, grip, detected: false, mode: undefined, thumb: makeThumb(current.base, rec.lm, newId || undefined, mode, s.lang, current.mask, grip) })
  }
  const past = s.analyses.filter((a) => !a.demo && a.id !== current?.id)

  return (
    <div>
      <section className="glass-panel p-4">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <Label>{t('uploadTitle')}</Label>
          <div className="flex flex-wrap gap-1.5">
            {scanLim.left !== null && <Badge tone={scanLim.left > 0 ? 'cyan' : 'bad'}>{t('odUnlimited', { n: scanLim.left })}</Badge>}
            {remaining !== null && <Badge tone={remaining > 0 ? 'violet' : 'bad'}>{t('aiLeft', { n: remaining })}</Badge>}
          </div>
        </div>
        <input ref={input} type="file" accept="image/*,video/*" multiple className="hidden" data-testid="file-input" onChange={(e) => pick(e.target.files)} />

        {!media ? (
          <button onClick={() => input.current?.click()} className="glass-drop mt-3 flex w-full flex-col items-center gap-3 rounded-[20px] px-6 py-9 text-center">
            <span className="grid h-14 w-14 place-items-center rounded-2xl border border-cyan/30 bg-cyan/10 text-cyan shadow-[0_0_28px_-6px_rgba(34,211,238,0.7)]"><Upload size={24} /></span>
            <span className="text-[15px] font-semibold">{t('pickFiles')}</span>
            <span className="max-w-[260px] text-[12.5px] text-muted">{t('uploadSub')}</span>
          </button>
        ) : (
          <div className="mt-2 space-y-2">
            {!current && previewUrl && (isVideo ? (
              <>
                <video ref={video} src={previewUrl} controls playsInline muted preload="auto" className="w-full rounded-2xl bg-black" />
                <p className="text-[11.5px] text-muted">{t('pickFrame')}</p>
              </>
            ) : (
              <img src={previewUrl} alt="" className="w-full rounded-2xl bg-black" />
            ))}
            <div className="flex flex-wrap items-center gap-2">
              {files.map((f, i) => (
                <span key={i} className="flex h-8 items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] pl-3 pr-1 text-[12px]">
                  <span className="max-w-[140px] truncate">{f.name}</span>
                  <button aria-label={t('delete')} className="grid h-6 w-6 place-items-center rounded-full hover:bg-white/10" onClick={() => { setFiles(files.filter((_, j) => j !== i)); setCurrent(null) }}><X size={13} /></button>
                </span>
              ))}
              {files.length < 3 && <Chip onClick={() => input.current?.click()}>+ {t('add')}</Chip>}
            </div>
          </div>
        )}

        <label className="mt-4 block">
          <span className="label">{t('forExercise')}</span>
          <div className="mt-1.5"><ExercisePickerField value={exText} onText={setExText} onPick={(id, g) => { if (current) changeEx(id, g) }} /></div>
        </label>
        {isLive && s.user && (
          <label className="mt-3 block">
            <span className="label">{t('yourQuestion')}</span>
            <textarea className="field mt-1.5 min-h-[70px] resize-none" placeholder={t('questionPh')} value={prompt} onChange={(e) => setPrompt(e.target.value)} />
          </label>
        )}

        {err && <p className="mt-3 rounded-xl border border-bad/30 bg-bad/[0.08] px-3 py-2 text-[13px] text-bad">{err}</p>}

        {isLive && s.user && <p className="mt-3 flex gap-1.5 px-1 text-[11px] leading-snug text-dim" data-testid="ai-consent"><ShieldCheck size={13} className="mt-[1px] shrink-0 text-cyan" /> {t('v2Consent')}</p>}
        {scanHit && scanLim.cap !== null && <LimitHit kind="scans" cap={scanLim.cap} className="mt-3" />}
        <Button className="mt-4 w-full" size="lg" data-testid="run-check" disabled={!media || !!busy} onClick={run}>
          {busy === 'model' ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-black/30 border-t-black" /> {t('poseLoading')}</> : <>{t('checkForm')} <ArrowRight size={17} /></>}
        </Button>
      </section>

      {rec && current && (
        <div id="result" className="mt-6 scroll-mt-24">
          <ResultView key={rec.id} rec={rec} src={current.base} mask={current.mask} guesses={current.guesses} onChangeEx={changeEx} aiImage={aiImage} aiLeft={aiLeft} />
          <FormV2Panel rec={rec} base={current.base} aiImage={aiImage} onAiImage={setAiImage} onAiLeft={setAiLeft} />
          {busy === 'ai' && <p className="mt-3 text-[12.5px] text-muted">{t('aiRunning')}</p>}
          {aiNote && <p className="mt-3 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-[12px] text-muted" data-testid="ai-note">{aiNote}</p>}
          {rec.raw && (
            <button type="button" data-testid="coach-followup" className="mt-3 flex items-center gap-1.5 text-[13px] font-semibold text-cyan"
              onClick={() => { try { sessionStorage.setItem(COACH_CTX_KEY, Object.entries(rec.sections).map(([k, v]) => `${k}: ${v}`).join('\n').slice(0, 1400) || rec.raw.slice(0, 1400)) } catch { /* ignore */ } navigate('/analyze/coach') }}>
              <MessageCircle size={15} /> {t('coachFollowUp')} <ChevronRight size={15} />
            </button>
          )}
        </div>
      )}

      {past.length > 0 && (
        <>
          <div className="label mb-2 mt-7 !text-frost/80">{t('pastAnalyses')}</div>
          <div className="space-y-2" data-testid="past">
            {past.slice(0, 10).map((a) => {
              const ex = analysisEx(a.exId)
              return (
                <Card key={a.id} onClick={() => setView(a)} className="flex items-center gap-3 p-2.5">
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-panel-2">{a.thumb && <img src={a.thumb} alt="" className="h-full w-full object-cover" />}</div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[14px] font-semibold">{ex ? exLabel(ex, s.lang) : t('formCheck')}</div>
                    <div className="truncate text-[12px] text-muted">{a.kind === 'ondevice' ? (a.poseFound ? t('odTitle') : t('noPose')) : a.sections['QUICK VERDICT'] ?? a.prompt}</div>
                  </div>
                  <span className="text-[11px] text-dim">{fmtDate(a.date, s.lang)}</span>
                </Card>
              )
            })}
          </div>
        </>
      )}
      <Sheet open={!!view} onClose={() => setView(null)} title={view?.exId ? exLabel(analysisEx(view.exId), s.lang) : t('formCheck')}>
        {view && (view.kind === 'ondevice' ? <ResultView key={view.id} rec={view} /> : <AiCards sections={view.sections} raw={view.raw} />)}
      </Sheet>
    </div>
  )
}

function LiveReps() {
  const t = useT()
  const s = useApp()
  const [kind, setKind] = useState<RepKind>('squat')
  const [target, setTarget] = useState(12)
  const [state, setState] = useState<'idle' | 'loading' | 'running' | 'denied' | 'error'>('idle')
  const [reps, setReps] = useState(0)
  const [phase, setPhase] = useState<'up' | 'down'>('up')
  const [ang, setAng] = useState<number | null>(null)
  const [visible, setVisible] = useState(true)
  const [facing, setFacing] = useState<'user' | 'environment'>('user')
  const [voice, setVoice] = useState(s.voice)
  const [errMsg, setErrMsg] = useState('')
  const video = useRef<HTMLVideoElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const counter = useRef(new RepCounter('squat'))
  const raf = useRef(0)
  const stream = useRef<MediaStream | null>(null)
  const startedAt = useRef<string>('')
  const voiceRef = useRef(voice)
  voiceRef.current = voice

  const stop = () => {
    cancelAnimationFrame(raf.current)
    stream.current?.getTracks().forEach((tr) => tr.stop())
    stream.current = null
    setState('idle')
  }
  useEffect(() => () => stop(), [])

  const start = async () => {
    setState('loading')
    counter.current = new RepCounter(kind)
    setReps(0)
    startedAt.current = new Date().toISOString()
    try {
      const [pl, media] = await Promise.all([
        getLandmarker('VIDEO'),
        navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false }),
      ])
      stream.current = media
      const v = video.current!
      v.srcObject = media
      await v.play()
      setState('running')
      let last = -1
      const loop = () => {
        if (!stream.current) return
        if (v.readyState >= 2 && v.currentTime !== last) {
          last = v.currentTime
          const c = canvas.current!
          if (c.width !== v.videoWidth) { c.width = v.videoWidth; c.height = v.videoHeight }
          const ctx = c.getContext('2d')!
          ctx.clearRect(0, 0, c.width, c.height)
          const r = pl.detectForVideo(v, performance.now())
          const lm = r.landmarks[0]
          if (lm) {
            const res = counter.current.update(lm)
            setVisible(res.angle !== null)
            setAng(res.angle)
            setPhase(counter.current.phase)
            if (res.counted) {
              setReps(counter.current.reps)
              if (voiceRef.current) speak(String(counter.current.reps), s.lang)
              if (navigator.vibrate) navigator.vibrate(40)
            }
            drawPose(ctx, lm, c.width, c.height, { mirror: false })
          } else setVisible(false)
        }
        raf.current = requestAnimationFrame(loop)
      }
      loop()
    } catch (e) {
      const name = (e as { name?: string })?.name
      stream.current?.getTracks().forEach((tr) => tr.stop())
      stream.current = null
      if (name === 'NotAllowedError' || name === 'SecurityError') setState('denied')
      else {
        setErrMsg(e instanceof Error ? e.message : String(e))
        setState('error')
      }
    }
  }

  const save = () => {
    if (reps === 0) return
    const exId = kind === 'squat' ? 'bodyweight-squat' : 'push-up'
    const session: WorkoutSession = {
      id: uid(), name: `${t(kind === 'squat' ? 'camSquat' : 'camPushup')} · ${t('liveReps')}`, startedAt: startedAt.current || new Date().toISOString(),
      durationSec: Math.round((Date.now() - new Date(startedAt.current || Date.now()).getTime()) / 1000), volumeKg: 0,
      exercises: [{ exId, sets: [{ reps, kg: 0, done: true }] }], source: 'camera',
    }
    s.addSession(session)
    void cloud.session(session)
    s.showToast(t('camSaved'))
    counter.current.reset()
    setReps(0)
  }

  const running = state === 'running'
  const mirror = facing === 'user'

  return (
    <div className="glass-panel mb-6 p-4">
      <div className="flex items-center gap-2">
        <Chip active={kind === 'squat'} onClick={() => !running && setKind('squat')}>{t('camSquat')}</Chip>
        <Chip active={kind === 'pushup'} onClick={() => !running && setKind('pushup')}>{t('camPushup')}</Chip>
        <button onClick={() => setVoice(!voice)} className="ml-auto grid h-8 w-8 place-items-center rounded-full border border-white/10 text-muted" aria-label={t('camVoice')}>{voice ? <Volume2 size={15} /> : <VolumeX size={15} />}</button>
        <button onClick={() => !running && setFacing(facing === 'user' ? 'environment' : 'user')} disabled={running} className="grid h-8 w-8 place-items-center rounded-full border border-white/10 text-muted disabled:opacity-30" aria-label="Flip camera"><SwitchCamera size={15} /></button>
      </div>

      <div className="relative mt-3 aspect-[3/4] overflow-hidden rounded-[22px] border border-white/10 bg-[#05070a]">
        <video ref={video} playsInline muted className={`absolute inset-0 h-full w-full object-cover ${mirror ? '-scale-x-100' : ''} ${running ? '' : 'opacity-0'}`} />
        <canvas ref={canvas} className={`absolute inset-0 h-full w-full object-cover ${mirror ? '-scale-x-100' : ''}`} />
        {!running && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-8 text-center">
            <span className="grid h-16 w-16 place-items-center rounded-2xl bg-violet/12 text-violet"><Camera size={28} /></span>
            <p className="max-w-[250px] text-[13.5px] leading-relaxed text-muted">{state === 'denied' ? t('camDenied') : state === 'error' ? errMsg : state === 'loading' ? t('camLoading') : t('camTip')}</p>
          </div>
        )}
        {running && (
          <>
            <div className="absolute left-3 top-3 rounded-2xl border border-white/10 bg-black/70 px-4 py-2 backdrop-blur">
              <div className="label">{t('camReps')}</div>
              <div className="font-mono text-5xl font-bold tabular-nums leading-none">{reps}<span className="text-xl text-dim">/{target}</span></div>
            </div>
            <div className="absolute right-3 top-3 space-y-1.5 text-right">
              <div className={`rounded-lg px-2.5 py-1 font-mono text-xs font-bold ${phase === 'down' ? 'bg-gold text-black' : 'bg-cyan text-black'}`}>{phase === 'down' ? t('camDown') : t('camUp')}</div>
              {ang !== null && <div className="rounded-lg bg-black/70 px-2.5 py-1 font-mono text-xs">{t('camAngle')} {Math.round(ang)}°</div>}
            </div>
            {!visible && <div className="absolute inset-x-3 bottom-3 rounded-xl bg-black/75 px-3 py-2 text-center text-[13px] text-gold">{t('camNoBody')}</div>}
            {reps >= target && <div className="absolute inset-x-3 bottom-3 rounded-xl bg-ok px-3 py-2 text-center text-sm font-bold text-black">✓ {target} {t('reps').toLowerCase()}</div>}
          </>
        )}
      </div>

      <div className="mt-3 flex items-center gap-3">
        <div className="w-36"><div className="label mb-1">{t('target')}</div><Stepper value={target} onChange={setTarget} min={1} max={100} /></div>
        <div className="flex-1 pt-5">
          {running ? (
            <Button variant="danger" className="w-full" onClick={stop}><Square size={15} /> {t('camStop')}</Button>
          ) : (
            <Button className="w-full" onClick={start} disabled={state === 'loading'}><Camera size={16} /> {state === 'loading' ? t('camLoading') : t('camStart')}</Button>
          )}
        </div>
      </div>
      {reps > 0 && (
        <div className="mt-2 grid grid-cols-2 gap-2">
          <Button variant="ghost" onClick={() => { counter.current.reset(); setReps(0) }}><RotateCcw size={15} /> {t('camReset')}</Button>
          <Button variant="outline" onClick={save}><Save size={15} /> {t('camSave')}</Button>
        </div>
      )}
      <p className="mt-4 text-center text-[11.5px] text-muted">MediaPipe Pose · runs in your browser · video never leaves your phone</p>
    </div>
  )
}

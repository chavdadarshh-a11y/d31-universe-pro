import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ArrowUpRight, ChevronLeft, ChevronRight, Lock, Play, Search, X } from 'lucide-react'
import { navigate } from '../lib/router'
import { kImg, langsWith, postDesc, realTitle, sortPosts, type KLang, type KPost } from '../lib/knowledge'
import { PostImg } from './PostPhoto'
import { igMedia } from './IgLoop'
import { useSeesBlurredPhotos } from '../lib/postBlur'
import { IG_TRUE_ASPECT } from '../config/igPosts'
import { AI_NAME, AR_SEED, CAMERA_NAME, MOSAIC_MEDIA, MOSAIC_TAGS } from '../config/mosaicMedia'
import { postPhotoBlurred } from '../config/postBlur'
import { useT } from '../i18n'

/**
 * Posts mosaic — Knowledge screen only (#/knowledge). Modelled frame by frame on Darshan's reference video:
 *  • every post at its TRUE shape (reels vertical, horizontal posts horizontal; read from the real media — image
 *    naturalWidth/Height, video videoWidth/Height — never guessed), packed like a puzzle: a vertical next to two stacked
 *    posts, or a justified row; thin black gaps, small radius
 *  • the grid keeps gliding upward on its own in slow motion and loops seamlessly; a touch / drag pauses it, it eases
 *    back in a moment after the finger lifts (OS "reduce motion" → no auto-scroll)
 *  • pinch (or − / +) scales the tiles smoothly (two fingers apart → bigger, together → smaller, clamped; the drift keeps running)
 *  • 1st tap: the post grows out of its tile to fill the screen (others fade), bottom gradient with name, number, tags;
 *    swipe ← → glides to the next post in slow motion
 *  • 2nd tap / double tap: open — the post's own video fullscreen (landscape when the video is horizontal), else the post page
 */

// timings measured from the reference video (30 fps, optical flow): tile → fullscreen ≈ 0.55 s, details fade in staggered
// over ≈ 0.8 s, post-to-post glide ≈ 1.1–1.3 s with a long soft tail (peak ≈ 1.3 screen-heights/s, then exponential slow-down),
// grid drift in the tail of its motion ≈ 0.03–0.1 screen-heights/s → auto-scroll at 0.045 screen-heights/s.
const OPEN_MS = 560
const OPEN_EASE = 'cubic-bezier(.32,0,.15,1)'
const GLIDE_MS = 1200
const GLIDE_EASE = 'cubic-bezier(.22,1,.36,1)'
const CLOSE_MS = 480
const AUTO_SPEED = 0.045 // × screen height, px per second — same slow-motion speed as before, now sideways
const AUTO_RAMP_S = 0.7 // ease-in when the drift starts / resumes (reference: ≈ 0.7 s acceleration)
const RESUME_MS = 1800 // pause after the finger lifts

type Media = { key: string; still: string | null; hi: string | null; loop: string | null; full: string | null; fileId: string | null }
const MOSAIC = `${import.meta.env.BASE_URL}media/mosaic/`
/** The tile's REAL media (config/mosaicMedia.ts), or null when the post has no real photo / video of his → not in the mosaic. */
function mediaOf(p: KPost, _lang: KLang): Media | null {
  const n = p.number
  const full = p.ig?.video ? igMedia(`${n}-full.mp4`) : null
  const pick = MOSAIC_MEDIA[n]
  if (pick === 'hide') return null
  if (pick === 'clip') return { key: `m${n}`, still: `${MOSAIC}${n}-m.jpg`, hi: `${MOSAIC}${n}-m.jpg`, loop: `${MOSAIC}${n}-m.mp4`, full, fileId: null }
  if (pick && typeof pick === 'object') return { key: pick.photo, still: kImg(pick.photo, 640), hi: kImg(pick.photo, 1400), loop: null, full, fileId: pick.photo }
  if ((pick === 'reel' || !pick) && p.ig && IG_TRUE_ASPECT.includes(n)) return { key: `ig${n}`, still: igMedia(`${n}-t.jpg`), hi: igMedia(`${n}-t.jpg`), loop: igMedia(`${n}-t.mp4`), full, fileId: null }
  if (pick) return null
  // a new post nobody has checked yet: only a camera photo of his, never an AI-flagged / poster file
  const f = [p.cover, ...p.photos].find((x) => x && CAMERA_NAME.test(x.name) && !AI_NAME.test(x.name) && !postPhotoBlurred(x.id))
  return f ? { key: f.id, still: kImg(f.id, 640), hi: kImg(f.id, 1400), loop: null, full, fileId: f.id } : null
}
const tagText = (p: KPost, lang: KLang) => `${realTitle(p, lang)} ${p.rawName} ${postDesc(p, lang)}`

// ---- real aspect ratios (w / h), remembered so the grid doesn't jump on the next visit ----
const AR_KEY = 'd31-mosaic-ar'
const arMem: Record<string, number> = (() => { try { return JSON.parse(localStorage.getItem(AR_KEY) || '{}') as Record<string, number> } catch { return {} } })()
let saveT = 0
function rememberAr(key: string, w: number, h: number): boolean {
  if (!(w > 8 && h > 8)) return false
  const ar = w / h
  if (Math.abs((arMem[key] ?? 0) - ar) < 0.005) return false
  arMem[key] = ar
  clearTimeout(saveT)
  saveT = window.setTimeout(() => { try { localStorage.setItem(AR_KEY, JSON.stringify(arMem)) } catch { /* quota */ } }, 400)
  return true
}
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x))
const seedAr = (key: string) => AR_SEED[key] ?? (/^(ig|m)\d/.test(key) ? 0.562 : undefined)
const arOf = (m: Media) => clamp(arMem[m.key] ?? seedAr(m.key) ?? 1, 0.45, 2.4)
const orient = (ar: number) => (ar > 1.05 ? 'h' : ar < 0.95 ? 'v' : 's')
const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Varied-size packing at TRUE ratios. The strip is cut into blocks along x; every block is a small tree of rows and
 * columns that fills the strip height exactly, with each post keeping its real shape. A block is a "spiral": the first
 * post is big, the next ones get smaller and smaller (a big one beside two stacked, beside a row of …) — so big and small
 * posts always alternate, and the number of posts per block keeps changing so neighbouring blocks never match in size.
 */
type Box = { x: number; y: number; w: number; h: number }
type Node = { k: 'leaf'; i: number; a: number } | { k: 'h' | 'v'; c: Node[]; a: number; b: number }
// size of a node: width = a·height + b
const leafN = (i: number, ar: number): Node => ({ k: 'leaf', i, a: ar })
const bOf = (n: Node) => (n.k === 'leaf' ? 0 : n.b)
function join(k: 'h' | 'v', c: Node[], gap: number): Node {
  if (k === 'h') return { k, c, a: c.reduce((s, n) => s + n.a, 0), b: c.reduce((s, n) => s + bOf(n), 0) + gap * (c.length - 1) }
  const cc = c.reduce((s, n) => s + 1 / n.a, 0)
  const d = c.reduce((s, n) => s - bOf(n) / n.a, 0) + gap * (c.length - 1) // height = cc·width + d
  return { k, c, a: 1 / cc, b: -d / cc }
}
function build(ids: number[], ars: number[], dir: 'h' | 'v', gap: number): Node {
  const n = ids.length
  const flip = dir === 'h' ? 'v' : 'h'
  if (n === 1) return leafN(ids[0], ars[ids[0]])
  if (n === 2) return join(dir, ids.map((i) => leafN(i, ars[i])), gap)
  if (n <= 4) return join(dir, [leafN(ids[0], ars[ids[0]]), build(ids.slice(1), ars, flip, gap)], gap) // spiral: big, then smaller…
  const n1 = Math.max(2, Math.floor(n * 0.4)) // two unequal halves, never twins
  return join(dir, [build(ids.slice(0, n1), ars, flip, gap), build(ids.slice(n1), ars, flip, gap)], gap)
}
function place(n: Node, x: number, y: number, w: number, h: number, out: Box[]) {
  if (n.k === 'leaf') { out[n.i] = { x, y, w, h }; return }
  if (n.k === 'h') {
    let cx = x
    for (const c of n.c) { const cw = c.a * h + bOf(c); place(c, cx, y, cw, h, out); cx += cw + GAP }
  } else {
    let cy = y
    for (const c of n.c) { const ch = (w - bOf(c)) / c.a; place(c, x, cy, w, ch, out); cy += ch + GAP }
  }
}
const COL_MIN = 52 // smallest average tile width (px) a pinch / − can reach
const COL_MAX = 260 // biggest
const COL_DEFAULT = 92 // default: smaller tiles → more posts in view, big and small mixed
const GAP = 3
const OFFS = [[0, 2, -1, 3, 1, -2, 2, -1], [1, -1, 3, 0, 2, -2, 1, 3], [2, 0, -1, 1, 3, -2, 0, 2]]

/** Sideways: blocks go left → right, each exactly `H` tall. `level` ≈ posts per block, `variant` picks the rhythm. */
function packVaried(ars: number[], H: number, level: number, variant: number) {
  const out: Box[] = []
  const N = ars.length
  let i = 0, x = 0, j = 0, last = -1
  while (i < N) {
    let n = Math.max(1, Math.min(30, level + OFFS[variant % 3][j++ % 8]))
    if (n === last) n = n >= 30 ? n - 1 : n + 1
    if (n === 1 && ars[i] > 0.95) n = 2 // a wide post alone would be a giant
    n = Math.min(n, N - i)
    if (N - i - n === 1) n = Math.min(N - i, n + 1) // never leave a lonely last post
    const ids = Array.from({ length: n }, (_, k) => i + k)
    const node = build(ids, ars, 'v', GAP)
    const w = node.a * H + bOf(node)
    place(node, x, 0, w, H, out)
    x += w + GAP; i += n; last = n
  }
  return { boxes: out, width: Math.max(0, x - GAP) }
}

/** embed = inside a scrolling page (Today / Library Learn): a fixed-height window instead of filling the screen down to the bottom bar. */
type Props = { posts: KPost[]; lang: KLang; sub: (p: KPost) => string; embed?: boolean; glow?: boolean; reverse?: boolean }

export function PostMosaic({ posts: raw, lang, sub, embed = false, glow = false, reverse = false }: Props) {
  const t = useT()
  const seen = useSeesBlurredPhotos()
  const frame = useRef<HTMLDivElement>(null)
  const [frameH, setFrameH] = useState(560)
  const [colW, setColW] = useState(COL_DEFAULT) // smooth tile size: pinch / − / + move it continuously between COL_MIN and COL_MAX
  const colRef = useRef(COL_DEFAULT)
  const [pinching, setPinching] = useState(false)
  const wrap = useRef<HTMLDivElement>(null)
  const [tag, setTag] = useState('all')
  const [, bump] = useState(0)
  const [focus, setFocus] = useState<{ id: number; i: number; from: DOMRect | null } | null>(null)
  const focusSeq = useRef(0)
  const [active, setActive] = useState<number | null>(null) // post whose tile is lifted into the overlay
  const onAr = useCallback((key: string, w: number, h: number) => { if (rememberAr(key, w, h)) bump((x) => x + 1) }, [])

  // only posts with a REAL photo / video of his; AI posters never reach the mosaic (config/mosaicMedia.ts)
  const real = useMemo(() => sortPosts(raw).filter((p) => mediaOf(p, lang) !== null), [raw, lang])
  const tags = useMemo(() => ['all', ...MOSAIC_TAGS.filter((x) => real.some((p) => x.match.test(tagText(p, lang)))).map((x) => x.tag)], [real, lang])
  const posts = useMemo(() => { const m = tags.includes(tag) ? MOSAIC_TAGS.find((x) => x.tag === tag) : undefined; return m ? real.filter((p) => m.match.test(tagText(p, lang))) : real }, [real, tag, lang, tags])

  // the frame fills the screen down to the bottom bar: ONE place, the posts glide sideways inside it
  useLayoutEffect(() => {
    const el = frame.current
    if (!el) return
    const set = () => {
      const nav = document.querySelector('nav.nav-bar')?.getBoundingClientRect().height ?? 72
      if (embed) { setFrameH(Math.max(380, Math.min(560, Math.round(window.innerHeight - nav - 150)))); return }
      const top = el.getBoundingClientRect().top + window.scrollY
      setFrameH(Math.max(380, Math.round(window.innerHeight - top - nav - 10)))
    }
    set()
    window.addEventListener('resize', set)
    return () => window.removeEventListener('resize', set)
  }, [embed])

  const media = posts.map((p) => mediaOf(p, lang)!)
  // Smooth tile size: the packer builds whole blocks (a whole number of posts each), so it is run for several block sizes
  // and the layout whose real average tile width is closest to colW is scaled by the small remainder → every pinch
  // step changes the tile size a little (never a jump); the posts only regroup when the block size changes.
  const frameW = Math.max(300, (typeof window !== 'undefined' ? window.innerWidth : 412) - 24)
  const ars = media.map(arOf)
  let best: { boxes: Box[]; width: number; r: number; cw: number } | null = null
  let bestScore = Infinity
  for (let level = 1; level <= 22; level++) for (let v = 0; v < 3; v++) {
    const pk = packVaried(ars, frameH, level, v)
    if (!pk.boxes.length) continue
    const cw = pk.boxes.reduce((a, b) => a + b.w, 0) / pk.boxes.length
    const r = Math.max(0.7, Math.min(1.6, colW / cw))
    const short = Math.max(0, frameW - pk.width * r) // a filtered tab with only a few posts must still fill the frame
    const score = Math.abs(Math.log(colW / cw)) + short / 100 + (v ? 0.001 : 0)
    if (score < bestScore) { bestScore = score; best = { ...pk, r, cw } }
  }
  const lay = best ?? { ...packVaried(ars, frameH, 3, 0), r: 1, cw: colW }
  const snapRef = useRef(colW)
  snapRef.current = clamp(lay.cw, COL_MIN, COL_MAX) // the clean size nearest to the current one: at rest the tiles fill the frame exactly
  const gridH = Math.max(frameH, Math.round(frameH * lay.r))
  const oy = lay.r < 1 ? (frameH - frameH * lay.r) / 2 : 0
  const boxes = lay.boxes.map((b) => ({ x: b.x * lay.r, y: b.y * lay.r + oy, w: b.w * lay.r, h: b.h * lay.r }))
  const width = lay.width * lay.r
  const loopW = width + GAP // one full copy; the second copy to the right makes the loop seamless
  const loopRef = useRef(0)
  loopRef.current = loopW
  const gridHRef = useRef(frameH)
  gridHRef.current = gridH
  const loops = loopW > (frame.current?.clientWidth ?? 380) + 20
  const loopsRef = useRef(false)
  loopsRef.current = loops
  // keep the spot under the fingers where it is while the tiles grow / shrink
  const anchor = useRef<{ fx: number; fy: number; cx: number; cy: number } | null>(null)
  useLayoutEffect(() => {
    const a = anchor.current, el = frame.current
    if (!a || !el) return
    let sl = a.fx * loopW - a.cx
    if (loopsRef.current) sl = ((sl % loopW) + loopW) % loopW
    el.scrollLeft = Math.max(0, sl)
    el.scrollTop = Math.max(0, a.fy * gridH - a.cy)
  }, [colW, loopW, gridH])
  // reverse (t341u, Home CLIENT mosaic): drift left → right, so start near the end of the first copy — never at 0, which would stall
  const reverseRef = useRef(reverse)
  reverseRef.current = reverse
  useEffect(() => { const el = frame.current; if (!el) return; el.scrollLeft = reverse && loopsRef.current && loopRef.current > 4 ? loopRef.current - 2 : 2 }, [tag, reverse])
  // first paint (and each tab): start on the clean size nearest the default
  useLayoutEffect(() => { if (Math.abs(snapRef.current - colRef.current) > 0.5) { colRef.current = snapRef.current; setColW(snapRef.current) } }, [tag, frameH, posts.length]) // 2, not 0: 0 would trip the seam-wrap and jump a whole loop

  // ---- slow-motion sideways drift, right → left like a swipe (pauses while touched / while a post is open; OS reduce-motion → off) ----
  const paused = useRef(false)
  paused.current = !!focus
  useEffect(() => {
    const el = frame.current
    if (!el || reduced()) return
    let raf = 0, last = 0, vel = 0, pos = el.scrollLeft, mine = el.scrollLeft, touching = false, resumeAt = performance.now() + 900
    const userMoved = () => { resumeAt = performance.now() + RESUME_MS; vel = 0; pos = el.scrollLeft }
    const tick = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0
      last = now
      const L = loopRef.current
      if (touching || paused.current || now < resumeAt || L < el.clientWidth) { vel = 0; pos = el.scrollLeft }
      else {
        const target = AUTO_SPEED * window.innerHeight
        vel += (target - vel) * Math.min(1, dt / (AUTO_RAMP_S / 3))
        if (reverseRef.current) { pos -= vel * dt; if (pos <= 0) pos += L }
        else { pos += vel * dt; if (pos >= L) pos -= L }
        el.scrollLeft = pos
        mine = el.scrollLeft
        el.dataset.auto = '1'
      }
      if (vel === 0) delete el.dataset.auto
      raf = requestAnimationFrame(tick)
    }
    const onScroll = () => {
      const L = loopRef.current
      if (Math.abs(el.scrollLeft - mine) > 1.5) {
        // the finger moved it: wrap at the seams so a manual drag loops too
        if (L > el.clientWidth && el.scrollLeft >= L + 1) el.scrollLeft -= L
        else if (L > el.clientWidth && el.scrollLeft <= 0 && !touching) el.scrollLeft += L
        mine = el.scrollLeft
        userMoved()
      }
    }
    const down = () => { touching = true; userMoved() }
    const up = () => { touching = false; userMoved() }
    el.addEventListener('scroll', onScroll, { passive: true })
    el.addEventListener('touchstart', down, { passive: true })
    el.addEventListener('touchend', up, { passive: true })
    el.addEventListener('touchcancel', up, { passive: true })
    el.addEventListener('pointerdown', down, { passive: true })
    el.addEventListener('pointerup', up, { passive: true })
    el.addEventListener('wheel', userMoved, { passive: true })
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      el.removeEventListener('scroll', onScroll)
      el.removeEventListener('touchstart', down); el.removeEventListener('touchend', up); el.removeEventListener('touchcancel', up)
      el.removeEventListener('pointerdown', down); el.removeEventListener('pointerup', up); el.removeEventListener('wheel', userMoved)
    }
  }, [])

  // pinch to zoom: two fingers apart → bigger posts, together → smaller; continuous, clamped, never the browser's page zoom
  const lastPinch = useRef(0)
  const zoomTo = useCallback((next: number, cx: number, cy: number) => {
    const el = frame.current
    const n = Math.max(COL_MIN, Math.min(COL_MAX, next))
    if (!el || Math.abs(n - colRef.current) < 0.05) return
    const L = loopRef.current || 1
    const sl = el.scrollLeft + cx
    anchor.current = { fx: (loopsRef.current ? ((sl % L) + L) % L : sl) / L, fy: (el.scrollTop + cy) / (gridHRef.current || 1), cx, cy }
    colRef.current = n
    setColW(n)
  }, [])
  const tween = useRef(0)
  const tweenTo = useCallback((b: number, ms: number, done?: () => void) => { // ease the tile size to b (pinch release, − / +)
    cancelAnimationFrame(tween.current)
    const a = colRef.current, t0 = performance.now()
    const el = frame.current
    const cx = (el?.clientWidth ?? 380) / 2, cy = (el?.clientHeight ?? 500) / 2
    setPinching(true)
    const run = (now: number) => {
      const u = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - u, 3)
      zoomTo(a + (b - a) * e, cx, cy)
      if (u < 1) tween.current = requestAnimationFrame(run); else { setPinching(false); done?.() }
    }
    tween.current = requestAnimationFrame(run)
  }, [zoomTo])
  // after a pinch / button: settle onto the nearest clean size (tiles fill the frame exactly, no empty band or cut-off row)
  const settle = useCallback((tries = 2) => {
    const target = snapRef.current
    if (Math.abs(target - colRef.current) < 0.5) { setPinching(false); return }
    tweenTo(target, 240, () => { if (tries > 1) settle(tries - 1) })
  }, [tweenTo])
  useEffect(() => {
    const w = wrap.current
    if (!w) return
    let g: { d0: number; c0: number; cx: number; cy: number } | null = null
    let raf = 0, want = 0
    const dist = (t: TouchList) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY)
    const end = () => { if (g) { g = null; lastPinch.current = Date.now(); window.setTimeout(() => settle(), 60) } }
    const start = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        cancelAnimationFrame(tween.current)
        const r = frame.current?.getBoundingClientRect()
        g = { d0: Math.max(10, dist(e.touches)), c0: colRef.current, cx: (e.touches[0].clientX + e.touches[1].clientX) / 2 - (r?.left ?? 0), cy: (e.touches[0].clientY + e.touches[1].clientY) / 2 - (r?.top ?? 0) }
        lastPinch.current = Date.now()
        setPinching(true)
      } else if (g) end()
    }
    const move = (e: TouchEvent) => {
      if (!g || e.touches.length !== 2) return
      if (e.cancelable) e.preventDefault() // no browser page zoom
      want = g.c0 * (dist(e.touches) / g.d0)
      lastPinch.current = Date.now()
      if (!raf) raf = requestAnimationFrame(() => { raf = 0; if (g) zoomTo(want, g.cx, g.cy) })
    }
    const noGesture = (e: Event) => e.preventDefault() // iOS Safari pinch gestures
    w.addEventListener('touchstart', start, { passive: true })
    w.addEventListener('touchmove', move, { passive: false })
    w.addEventListener('touchend', end, { passive: true })
    w.addEventListener('touchcancel', end, { passive: true })
    for (const n of ['gesturestart', 'gesturechange', 'gestureend']) w.addEventListener(n, noGesture)
    return () => {
      cancelAnimationFrame(raf)
      w.removeEventListener('touchstart', start); w.removeEventListener('touchmove', move); w.removeEventListener('touchend', end); w.removeEventListener('touchcancel', end)
      for (const n of ['gesturestart', 'gesturechange', 'gestureend']) w.removeEventListener(n, noGesture)
    }
  }, [zoomTo, settle])

  const tile = (p: KPost, i: number, copy: 0 | 1) => {
    const m = media[i], b = boxes[i], ar = arOf(m), known = m.key in arMem || seedAr(m.key) !== undefined
    if (!b) return null
    const hasVideo = !!(m.full || m.loop)
    const img = { alt: '', decoding: 'async' as const, draggable: false, loading: (copy === 0 && i < 12 ? 'eager' : 'lazy') as 'eager' | 'lazy', referrerPolicy: 'no-referrer' as const,
      onLoad: (e: React.SyntheticEvent<HTMLImageElement>) => onAr(m.key, e.currentTarget.naturalWidth, e.currentTarget.naturalHeight), className: `pm-img ${p.locked ? 'pm-soon' : ''}` }
    return (
      <button key={`${copy}-${p.id}`} type="button" className="pm-tile" data-testid={copy ? undefined : `pm-${p.number}`} data-tile={p.number} data-copy={copy || undefined}
        data-orient={known ? orient(ar) : 'unknown'} data-ar={ar.toFixed(3)} data-src={m.still ?? ''} data-active={active === p.number ? '1' : undefined}
        aria-hidden={copy ? true : undefined} tabIndex={copy ? -1 : undefined} aria-label={copy ? undefined : `#${p.number} ${realTitle(p, lang)}`}
        style={{ transform: `translate3d(${b.x + copy * loopW}px,${b.y}px,0)`, width: b.w, height: b.h }}
        onClick={(e) => { if (Date.now() - lastPinch.current < 350) return; setActive(p.number); setFocus({ id: ++focusSeq.current, i, from: e.currentTarget.getBoundingClientRect() }) }}>
        {m.fileId ? <PostImg fileId={m.fileId} seen={seen} tag={false} src={m.still!} {...img} /> : <img src={m.still!} {...img} />}
        {hasVideo && !p.locked && <span className="pm-badge" aria-hidden><Play size={9} fill="currentColor" /></span>}
        {p.locked && <span className="pm-lock" aria-hidden><Lock size={13} /></span>}
      </button>
    )
  }

  return (
    <div ref={wrap} data-testid="post-mosaic" data-embed={embed ? '1' : undefined} data-glow={glow ? '1' : undefined} className="pm-wrap relative">
      <div ref={frame} className="pm-frame dark-zone" data-testid="pm-frame" style={{ height: frameH }}>
        <div className="pm-grid" data-col={Math.round(colW)} data-dim={focus ? '1' : undefined} data-pinch={pinching ? '1' : undefined} style={{ height: gridH, width: loops ? loopW * 2 : width }}>
          {posts.map((p, i) => tile(p, i, 0))}
          {loops && posts.map((p, i) => tile(p, i, 1))}
        </div>
      </div>
      {/* transparent top bar over the posts, like the reference: search + his hashtag tabs (zoom is pinch only; see PinchHint) */}
      <div className="pm-topbar" data-testid="pm-topbar">
        <button type="button" aria-label={t('kSearchPh')} data-testid="pm-search" className="pm-tb-icon"
          onClick={() => { const i = document.querySelector<HTMLInputElement>('[data-testid="k-search"] input, input[data-testid="k-search"]'); if (i) { i.focus(); i.scrollIntoView({ block: 'center', behavior: 'smooth' }) } else navigate('/knowledge') }}><Search size={17} /></button>
        <div className="pm-tabs" data-testid="pm-tabs">
          {tags.map((x) => <button key={x} type="button" data-testid={`pm-tag-${x}`} data-on={tag === x ? '1' : undefined} className="pm-tab" onClick={() => setTag(x)}>#{x}</button>)}
        </div>
      </div>
      <PinchHint gone={pinching || !!focus} />
      {/* keyed per opening: a tap on a tile while the previous overlay is still closing opens the NEW post, and the old one's close timer can no longer shut it */}
      {focus && <Focus key={focus.id} posts={posts} start={focus.i} from={focus.from} lang={lang} sub={sub} onAr={onAr} onIndex={(n) => setActive(n)} onClose={() => { setFocus((f) => (f && f.id === focus.id ? null : f)); setActive((a) => (focusSeq.current === focus.id ? null : a)) }} />}
    </div>
  )
}

// ---------------------------------------------------------------------------------------------------------------

const HINT_KEY = 'd31-pm-hint' // pinched once = never again; otherwise shown on the first few views
/** Classy first-view hint in place of the old − / + buttons: two fingers pinching + "Pinch to zoom • Tap to view". Fades out after a few seconds, or at the first pinch / tap. */
function PinchHint({ gone }: { gone: boolean }) {
  const t = useT()
  const ref = useRef<HTMLDivElement>(null)
  const [show, setShow] = useState(() => { try { const n = Number(localStorage.getItem(HINT_KEY) ?? 0); return n >= 0 && n < 4 } catch { return true } })
  const [seen, setSeen] = useState(false) // the timer starts only once the posts are actually on screen (on Today they sit below the hero)
  const [out, setOut] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!show || seen || !el) return
    if (typeof IntersectionObserver === 'undefined') { setSeen(true); return }
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) setSeen(true) }, { threshold: 1 })
    io.observe(el)
    return () => io.disconnect()
  }, [show, seen])
  useEffect(() => {
    if (!show || !seen) return
    try { const n = Number(localStorage.getItem(HINT_KEY) ?? 0); if (n >= 0) localStorage.setItem(HINT_KEY, String(n + 1)) } catch { /* private mode */ }
    const a = window.setTimeout(() => setOut(true), 6500), b = window.setTimeout(() => setShow(false), 7300)
    return () => { clearTimeout(a); clearTimeout(b) }
  }, [show, seen])
  useEffect(() => {
    if (!gone || !show || !seen) return
    try { localStorage.setItem(HINT_KEY, '-1') } catch { /* private mode */ }
    setOut(true)
    const b = window.setTimeout(() => setShow(false), 700)
    return () => clearTimeout(b)
  }, [gone, show, seen])
  if (!show) return null
  return (
    <div ref={ref} className="pm-hint" data-testid="pm-hint" data-wait={seen ? undefined : '1'} data-out={out ? '1' : undefined} aria-live="polite">
      <svg className="pm-hint-ico" width="30" height="30" viewBox="0 0 32 32" aria-hidden>
        <circle className="pm-hint-ring" cx="16" cy="16" r="13" fill="none" />
        <g className="pm-hint-f1"><circle cx="11" cy="11" r="3.1" /></g>
        <g className="pm-hint-f2"><circle cx="21" cy="21" r="3.1" /></g>
        <path className="pm-hint-arrow" d="M5.5 5.5l3 0M5.5 5.5l0 3M26.5 26.5l-3 0M26.5 26.5l0-3" fill="none" />
      </svg>
      <span>{t('pmHintPinch')}<i aria-hidden>•</i>{t('pmHintTap')}</span>
    </div>
  )
}

function fit(ar: number) {
  const vw = window.innerWidth, vh = window.innerHeight
  let w = Math.min(vw, 560), h = w / ar
  if (h > vh) { h = vh; w = h * ar }
  return { left: (vw - w) / 2, top: (vh - h) / 2, w, h }
}
const BASE = import.meta.env.BASE_URL

type FocusProps = { posts: KPost[]; start: number; from: DOMRect | null; lang: KLang; sub: (p: KPost) => string; onAr: (k: string, w: number, h: number) => void; onIndex: (n: number) => void; onClose: () => void }

function Focus({ posts, start, from, lang, sub, onAr, onIndex, onClose }: FocusProps) {
  const t = useT()
  const seen = useSeesBlurredPhotos()
  const [i, setI] = useState(start)
  const [phase, setPhase] = useState<'enter' | 'in' | 'leave'>(from && !reduced() ? 'enter' : 'in')
  const [back, setBack] = useState<DOMRect | null>(null)
  const [dx, setDx] = useState(0) // finger drag offset
  const [dragging, setDragging] = useState(false)
  const [glide, setGlide] = useState<{ prev: number; dir: 1 | -1; dx0: number; run: boolean } | null>(null)
  const [player, setPlayer] = useState(false)
  const pending = useRef<string | null>(null)
  const pushed = useRef(false)
  const closing = useRef(false)
  const dragEnd = useRef(0)
  const mountAt = useRef(Date.now())
  const p = posts[i]
  const m = mediaOf(p, lang)!

  const finish = useCallback(() => {
    if (closing.current) return
    closing.current = true
    const tiles = Array.from(document.querySelectorAll(`[data-tile="${posts[i].number}"]`))
    const r = tiles.map((el) => el.getBoundingClientRect()).find((b) => b.bottom > 0 && b.top < window.innerHeight)
    const onScreen = !!r && !reduced()
    onIndex(posts[i].number)
    setBack(onScreen ? r! : null)
    setPhase('leave')
    window.setTimeout(onClose, onScreen ? CLOSE_MS : 260)
  }, [i, posts, onClose, onIndex])

  // Android / browser Back closes the overlay instead of leaving the screen
  useEffect(() => {
    if (!pushed.current) { history.pushState({ ...(history.state ?? {}), pm: 1 }, ''); pushed.current = true }
    const onPop = () => {
      if (document.fullscreenElement) void document.exitFullscreen?.().catch(() => {})
      if (pending.current) { const to = pending.current; pending.current = null; onClose(); navigate(to) } else finish()
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [finish, onClose])
  const close = () => { if (history.state?.pm) history.back(); else finish() }
  const go = (to: string) => { if (history.state?.pm) { pending.current = to; history.back() } else { onClose(); navigate(to) } }

  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = prev }
  }, [])
  useEffect(() => {
    if (phase !== 'enter') return
    const a = requestAnimationFrame(() => requestAnimationFrame(() => setPhase('in')))
    return () => cancelAnimationFrame(a)
  }, [phase])

  // slow-motion glide to the next / previous post: both posts move together, long soft ease-out
  const step = useCallback((d: 1 | -1, fromDx = 0) => {
    const j = i + d
    if (j < 0 || j >= posts.length || player || glide) { setDragging(false); setDx(0); return }
    setGlide({ prev: i, dir: d, dx0: fromDx, run: false })
    setI(j); setDx(0); setDragging(false)
    onIndex(posts[j].number)
    requestAnimationFrame(() => requestAnimationFrame(() => setGlide((g) => (g ? { ...g, run: true } : g))))
    window.setTimeout(() => setGlide(null), reduced() ? 0 : GLIDE_MS + 40)
  }, [i, posts, player, glide, onIndex])

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { if (player) closePlayer(); else close() }
      else if (e.key === 'ArrowRight') step(1)
      else if (e.key === 'ArrowLeft') step(-1)
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  })

  // 2nd tap: open. The post's own video plays fullscreen; otherwise the post page.
  const open = () => {
    if (Date.now() - dragEnd.current < 450 || glide) return
    if (p.locked || !m.full) { go(`/knowledge/${p.number}`); return }
    const el = document.documentElement
    if (!document.fullscreenElement && el.requestFullscreen) void el.requestFullscreen().catch(() => {})
    setPlayer(true)
  }
  function closePlayer() {
    try { (screen.orientation as ScreenOrientation & { unlock?: () => void })?.unlock?.() } catch { /* not supported */ }
    if (document.fullscreenElement) void document.exitFullscreen?.().catch(() => {})
    setPlayer(false)
  }

  const touch = useRef<{ x: number; y: number; moved: boolean } | null>(null)
  const onTS = (e: React.TouchEvent) => { if (e.touches.length === 1 && !glide) touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY, moved: false } }
  const onTM = (e: React.TouchEvent) => {
    const s = touch.current
    if (!s) return
    const ddx = e.touches[0].clientX - s.x, ddy = e.touches[0].clientY - s.y
    if (Math.abs(ddx) > 8 || Math.abs(ddy) > 8) s.moved = true
    if (Math.abs(ddx) > Math.abs(ddy)) { setDragging(true); setDx(ddx) }
  }
  const onTE = (e: React.TouchEvent) => {
    const s = touch.current
    touch.current = null
    if (!s) return
    const ddx = e.changedTouches[0].clientX - s.x, ddy = e.changedTouches[0].clientY - s.y
    if (s.moved) { dragEnd.current = Date.now(); if (e.cancelable) e.preventDefault() }
    if (Math.abs(ddx) > 50 && Math.abs(ddx) > Math.abs(ddy)) step(ddx < 0 ? 1 : -1, ddx)
    else if (ddy > 110 && Math.abs(ddy) > Math.abs(ddx)) close()
    else { setDragging(false); setDx(0) }
  }

  const vw = typeof window !== 'undefined' ? window.innerWidth : 412
  const shown = phase === 'in'
  // current post's layer
  const box = fit(arOf(m))
  let tf: string
  let tr: string
  const r = phase === 'enter' ? from : phase === 'leave' ? back : null
  if (r) {
    tf = `translate3d(${r.left - box.left}px,${r.top - box.top}px,0) scale(${r.width / box.w},${r.height / box.h})`
    tr = phase === 'enter' ? 'none' : `transform ${CLOSE_MS}ms ${OPEN_EASE}`
  } else if (glide && !glide.run) { tf = `translate3d(${glide.dir * vw + glide.dx0}px,0,0)`; tr = 'none' }
  else if (dragging) { tf = `translate3d(${dx}px,0,0)`; tr = 'none' }
  else { tf = 'translate3d(0,0,0)'; tr = glide ? `transform ${GLIDE_MS}ms ${GLIDE_EASE}` : `transform ${phase === 'in' && !closing.current ? OPEN_MS : CLOSE_MS}ms ${OPEN_EASE}` }
  if (phase === 'leave' && !back) tr = `opacity 260ms ease`

  const layer = (q: KPost, style: React.CSSProperties, current: boolean) => {
    const mm = mediaOf(q, lang)!
    const b = fit(arOf(mm))
    return (
      <button type="button" key={q.id} data-testid={current ? 'pm-focus-media' : 'pm-focus-prev'} aria-label={current ? t('kOpenPost') : undefined} tabIndex={current ? 0 : -1}
        onClick={current ? open : undefined} className="pm-focus-media" style={{ left: b.left, top: b.top, width: b.w, height: b.h, ...style }}>
        {mm.still
          ? (mm.fileId
            ? <>
                <PostImg fileId={mm.fileId} seen={seen} tag={false} src={mm.still} alt="" draggable={false} referrerPolicy="no-referrer" onLoad={(e) => onAr(mm.key, e.currentTarget.naturalWidth, e.currentTarget.naturalHeight)} className="absolute inset-0 h-full w-full object-cover" />
                {mm.hi && mm.hi !== mm.still && <PostImg fileId={mm.fileId} seen={seen} src={mm.hi} alt="" draggable={false} referrerPolicy="no-referrer" className="absolute inset-0 h-full w-full object-cover" />}
              </>
            : <img src={mm.hi ?? mm.still} alt="" draggable={false} onLoad={(e) => onAr(mm.key, e.currentTarget.naturalWidth, e.currentTarget.naturalHeight)} className="absolute inset-0 h-full w-full object-cover" />)
          : <span className="pm-none readout">{q.number}</span>}
        {current && mm.loop && !q.locked && !reduced() && <video key={mm.loop} src={mm.loop} muted loop autoPlay playsInline preload="auto" aria-hidden disablePictureInPicture data-testid="pm-focus-loop"
          onLoadedMetadata={(e) => onAr(mm.key, e.currentTarget.videoWidth, e.currentTarget.videoHeight)} className="absolute inset-0 h-full w-full object-cover" />}
        {q.locked && <span className="pc-soon" data-testid="pc-soon"><Lock size={12} /> {t('libSoon')}</span>}
      </button>
    )
  }
  const prevPost = glide ? posts[glide.prev] : null
  const prevStyle: React.CSSProperties | null = glide
    ? { transform: `translate3d(${glide.run ? -glide.dir * vw : glide.dx0}px,0,0)`, transition: glide.run ? `transform ${GLIDE_MS}ms ${GLIDE_EASE}` : 'none' }
    : null
  const infoIn = shown && !player && !glide && !dragging
  const langs = Array.from(new Set([...langsWith(p.videos), ...langsWith(p.pdfs)]))
  const title = realTitle(p, lang)
  const desc = postDesc(p, lang)
  const st = (k: number): React.CSSProperties => ({ opacity: infoIn ? 1 : 0, transform: `translate3d(0,${infoIn ? 0 : 12}px,0)`, transition: `opacity 420ms ease ${infoIn ? 260 + k * 90 : 0}ms, transform 520ms ${OPEN_EASE} ${infoIn ? 260 + k * 90 : 0}ms` })

  return createPortal(
    <div className="pm-focus dark-zone" role="dialog" aria-modal="true" aria-label={`#${p.number} ${title}`} data-testid="pm-focus" data-post={p.number} data-orient={orient(arOf(m))} data-glide={glide ? '1' : undefined} data-player={player ? '1' : undefined} style={phase === 'leave' ? { pointerEvents: 'none' } : undefined}
      onClick={(e) => { if (Date.now() - mountAt.current < 500 && !(e.target as HTMLElement).closest('button')) open() /* a quick second tap that misses the media layer still counts as a double tap */ }}>
      <div className="pm-focus-bg" style={{ opacity: shown ? 1 : 0, transition: `opacity ${phase === 'leave' ? CLOSE_MS : OPEN_MS}ms ease` }} />
      {prevPost && mediaOf(prevPost, lang)?.still && <img key={`bg${prevPost.id}`} src={mediaOf(prevPost, lang)!.still!} alt="" aria-hidden className="pm-focus-blur" style={{ opacity: glide?.run ? 0 : 0.6, transition: `opacity ${GLIDE_MS}ms ease` }} referrerPolicy="no-referrer" />}
      {m.still && <img key={`bg${p.id}`} src={m.still} alt="" aria-hidden className="pm-focus-blur" style={{ opacity: shown && !player && (!glide || glide.run) ? 0.6 : 0, transition: `opacity ${glide ? GLIDE_MS : OPEN_MS}ms ease` }} referrerPolicy="no-referrer" />}
      <div className="pm-focus-stage" onTouchStart={onTS} onTouchMove={onTM} onTouchEnd={onTE}>
        {prevPost && prevStyle && layer(prevPost, prevStyle, false)}
        {layer(p, { transform: tf, transition: tr, opacity: player || (phase === 'leave' && !back) ? 0 : 1 }, true)}
      </div>

      <div className="pm-focus-info" data-testid="pm-info" style={{ opacity: shown && !player ? 1 : 0 }}>
        <div className="flex items-center gap-2" style={st(0)}>
          <img src={`${BASE}icons/icon-192.png`} alt="" className="h-8 w-8 rounded-full border border-gold/60 bg-black object-cover" />
          <div className="min-w-0 flex-1 leading-tight">
            <div className="truncate text-[13px] font-bold text-white">Darshan Chavda | D31.UNIVERSE</div>
            <div className="font-mono text-[10.5px] text-white/55">{i + 1} / {posts.length}</div>
          </div>
        </div>
        {title && <h2 className="kp-title mt-2.5" data-testid="pm-title" style={{ ...st(1), fontSize: title.length > 34 ? 19 : title.length > 22 ? 21 : 24 }}>{title}</h2>}
        {desc && <p className="mt-1.5 line-clamp-2 whitespace-pre-line text-[12.5px] leading-snug text-white/75" data-testid="pm-desc" style={st(2)}>{desc}</p>}
        <div className="mt-2 flex flex-wrap items-center gap-1.5" style={st(3)}>
          <span className="pm-num" data-testid="pm-num">#{p.number}</span>
          {langs.map((l) => <span key={l} className="pm-chip">{l.toUpperCase()}</span>)}
          <span className="pm-chip pm-chip-dim">{sub(p)}</span>
        </div>
        <button type="button" onClick={open} data-testid="pm-open" style={st(4)} className="mt-3 flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-neon-static text-[13px] font-bold text-[#05080f]">
          {m.full && !p.locked ? <Play size={14} fill="currentColor" /> : null}{t('kOpenPost')}<ArrowUpRight size={15} />
        </button>
      </div>

      <div className="pm-focus-top" style={{ opacity: shown && !player ? 1 : 0 }}>
        <button type="button" data-testid="pm-close" aria-label="Close" onClick={close} className="pm-round"><X size={18} /></button>
      </div>
      {shown && !player && i > 0 && <button type="button" aria-label="Previous" data-testid="pm-prev" onClick={() => step(-1)} className="pm-round pm-side left-2"><ChevronLeft size={18} /></button>}
      {shown && !player && i < posts.length - 1 && <button type="button" aria-label="Next" data-testid="pm-next" onClick={() => step(1)} className="pm-round pm-side right-2"><ChevronRight size={18} /></button>}

      {player && m.full && (
        <div className="pm-player" data-testid="pm-player">
          <video src={m.full} poster={m.still ?? undefined} controls autoPlay playsInline className="h-full w-full object-contain" data-testid="pm-player-video"
            onLoadedMetadata={(e) => {
              const v = e.currentTarget
              onAr(m.key, v.videoWidth, v.videoHeight)
              if (v.videoWidth > v.videoHeight && document.fullscreenElement) {
                try { void (screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> })?.lock?.('landscape')?.catch(() => {}) } catch { /* not supported */ }
              }
            }} />
          <div className="pm-focus-top">
            <button type="button" data-testid="pm-player-close" aria-label="Close" onClick={closePlayer} className="pm-round"><X size={18} /></button>
            <button type="button" data-testid="pm-player-post" onClick={() => { closePlayer(); go(`/knowledge/${p.number}`) }} className="pm-round !w-auto gap-1 px-3 text-[12px] font-bold">{t('kOpenPost')} <ArrowUpRight size={14} /></button>
          </div>
        </div>
      )}
    </div>,
    document.body,
  )
}

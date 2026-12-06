import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ArrowUpRight, ChevronLeft, ChevronRight, Lock, Minus, Play, Plus, X } from 'lucide-react'
import { navigate } from '../lib/router'
import { kImg, langsWith, postDesc, realTitle, sortPosts, type KLang, type KPost } from '../lib/knowledge'
import { coverFile } from './PostCover'
import { PostImg } from './PostPhoto'
import { igMedia } from './IgLoop'
import { useSeesBlurredPhotos } from '../lib/postBlur'
import { IG_TRUE_ASPECT } from '../config/igPosts'
import { useT } from '../i18n'

/**
 * Posts mosaic (Knowledge / Library "Learn"): every post at its TRUE shape — Instagram reels vertical, horizontal posts
 * horizontal — packed edge to edge in justified rows (2 px gaps, no crop of the shape). The shape is read from the real
 * media once it loads (image naturalWidth/Height, video videoWidth/Height) and remembered, never guessed from the type.
 *  • first view ≈ 8–10 posts, big and close; the rest are added (and their media lazy-loaded) while scrolling
 *  • pinch (or − / +) zooms the grid closer / further
 *  • 1st tap: the post zooms out of its tile to fill the screen — #number, name, files, caption; swipe ← → for the next post
 *  • 2nd tap: open — the post's own video fullscreen (landscape when the video is horizontal and the browser allows), else the post page
 */

type Media = { key: string; still: string | null; hi: string | null; loop: string | null; full: string | null; fileId: string | null }
function mediaOf(p: KPost, lang: KLang): Media {
  const n = p.number
  const full = p.ig?.video ? igMedia(`${n}-full.mp4`) : null
  if (p.ig && IG_TRUE_ASPECT.includes(n)) return { key: `ig${n}`, still: igMedia(`${n}-t.jpg`), hi: igMedia(`${n}-t.jpg`), loop: igMedia(`${n}-t.mp4`), full, fileId: null }
  if (p.ig?.loop) return { key: `igl${n}`, still: igMedia(`${n}.jpg`), hi: igMedia(`${n}.jpg`), loop: igMedia(`${n}.mp4`), full, fileId: null }
  const c = coverFile(p, lang)
  if (c) return { key: c.f.id, still: kImg(c.f.id, 640), hi: kImg(c.f.id, 1400), loop: null, full, fileId: c.f.id }
  return { key: `none${n}`, still: null, hi: null, loop: null, full, fileId: null }
}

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
const arOf = (m: Media) => clamp(arMem[m.key] ?? 1, 0.45, 2.4)
const orient = (ar: number) => (ar > 1.05 ? 'h' : ar < 0.95 ? 'v' : 's')
const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

/** Justified rows: each row is scaled so its items (at their true ratio) exactly fill the width. */
type Box = { x: number; y: number; w: number; h: number }
function justify(ars: number[], W: number, target: number, gap: number) {
  const out: Box[] = []
  let row: number[] = [], sum = 0, y = 0
  const flush = (last: boolean) => {
    let h = (W - gap * (row.length - 1)) / sum
    if (last && h > target * 1.2) h = target
    let x = 0
    for (const i of row) { const w = ars[i] * h; out[i] = { x, y, w, h }; x += w + gap }
    y += h + gap; row = []; sum = 0
  }
  ars.forEach((ar, i) => { row.push(i); sum += ar; if ((W - gap * (row.length - 1)) / sum <= target) flush(false) })
  if (row.length) flush(true)
  return { boxes: out, height: Math.max(0, y - gap) }
}

const ZOOM = [118, 196, 300] // target row height (px): far · default (≈ 8–10 posts on a phone) · close
const GAP = 2
const BATCH = 12

type Props = { posts: KPost[]; lang: KLang; sub: (p: KPost) => string }

export function PostMosaic({ posts: raw, lang, sub }: Props) {
  const t = useT()
  const posts = useMemo(() => sortPosts(raw), [raw])
  const seen = useSeesBlurredPhotos()
  const wrap = useRef<HTMLDivElement>(null)
  const end = useRef<HTMLDivElement>(null)
  const [W, setW] = useState(0)
  const [zoom, setZoom] = useState(1)
  const [shown, setShown] = useState(BATCH)
  const [, bump] = useState(0)
  const [focus, setFocus] = useState<{ i: number; from: DOMRect | null } | null>(null)
  const onAr = useCallback((key: string, w: number, h: number) => { if (rememberAr(key, w, h)) bump((x) => x + 1) }, [])

  useLayoutEffect(() => {
    const el = wrap.current
    if (!el) return
    const set = () => setW(el.clientWidth)
    set()
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(set)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  // the rest of the posts are added as the end of the grid comes near
  useEffect(() => {
    const el = end.current
    if (!el || shown >= posts.length) return
    if (typeof IntersectionObserver === 'undefined') { setShown(posts.length); return }
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) setShown((s) => Math.min(posts.length, s + BATCH)) }, { rootMargin: '300px 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [shown, posts.length])
  // pinch to zoom the grid (the page itself only pans vertically here)
  const pinch = useRef<{ d0: number; d: number } | null>(null)
  const dist = (e: React.TouchEvent) => Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY)
  const onTouchStart = (e: React.TouchEvent) => { if (e.touches.length === 2) { const d = dist(e); pinch.current = { d0: d, d } } }
  const onTouchMove = (e: React.TouchEvent) => { if (e.touches.length === 2 && pinch.current) pinch.current.d = dist(e) }
  const onTouchEnd = () => {
    const p = pinch.current
    if (!p) return
    pinch.current = null
    const r = p.d / p.d0
    if (r > 1.15) setZoom((z) => Math.min(ZOOM.length - 1, z + 1))
    else if (r < 0.87) setZoom((z) => Math.max(0, z - 1))
  }

  const list = posts.slice(0, shown)
  const media = list.map((p) => mediaOf(p, lang))
  const { boxes, height } = W ? justify(media.map(arOf), W, ZOOM[zoom], GAP) : { boxes: [] as Box[], height: 0 }

  return (
    <div data-testid="post-mosaic">
      <div className="mb-2 flex items-center gap-2">
        <span className="min-w-0 flex-1 truncate text-[11.5px] text-dim">{t('kTapHint')}</span>
        <button type="button" aria-label="Zoom out" data-testid="pm-zoom-out" disabled={zoom === 0} onClick={() => setZoom((z) => Math.max(0, z - 1))} className="grid h-8 w-8 place-items-center rounded-full border border-cyan/30 bg-cyan/[0.06] text-cyan disabled:opacity-35"><Minus size={15} /></button>
        <button type="button" aria-label="Zoom in" data-testid="pm-zoom-in" disabled={zoom === ZOOM.length - 1} onClick={() => setZoom((z) => Math.min(ZOOM.length - 1, z + 1))} className="grid h-8 w-8 place-items-center rounded-full border border-cyan/30 bg-cyan/[0.06] text-cyan disabled:opacity-35"><Plus size={15} /></button>
      </div>
      <div ref={wrap} className="pm-grid" style={{ height }} data-zoom={zoom} onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEnd} onTouchCancel={onTouchEnd}>
        {W > 0 && list.map((p, i) => {
          const m = media[i], b = boxes[i], ar = arOf(m), known = m.key in arMem
          const hasVideo = !!(m.full || m.loop || Object.values(p.videos).some((v) => v.length))
          const img = { alt: '', decoding: 'async' as const, draggable: false, loading: (i < 10 ? 'eager' : 'lazy') as 'eager' | 'lazy', referrerPolicy: 'no-referrer' as const,
            onLoad: (e: React.SyntheticEvent<HTMLImageElement>) => onAr(m.key, e.currentTarget.naturalWidth, e.currentTarget.naturalHeight), className: `pm-img ${p.locked ? 'pm-soon' : ''}` }
          return (
            <button key={p.id} type="button" className="pm-tile" data-testid={`pm-${p.number}`} data-orient={known ? orient(ar) : 'unknown'} data-ar={ar.toFixed(3)}
              aria-label={`#${p.number} ${realTitle(p, lang)}`} style={{ transform: `translate3d(${b.x}px,${b.y}px,0)`, width: b.w, height: b.h }}
              onClick={(e) => setFocus({ i, from: e.currentTarget.getBoundingClientRect() })}>
              {m.still ? (m.fileId ? <PostImg fileId={m.fileId} seen={seen} tag={false} src={m.still} {...img} /> : <img src={m.still} {...img} />) : <span className="pm-none readout">{p.number}</span>}
              {hasVideo && !p.locked && <span className="pm-badge" aria-hidden><Play size={10} fill="currentColor" /></span>}
              {p.locked && <span className="pm-lock" aria-hidden><Lock size={13} /></span>}
            </button>
          )
        })}
      </div>
      <div ref={end} aria-hidden className="h-px" />
      {focus && <Focus posts={posts} start={focus.i} from={focus.from} lang={lang} sub={sub} onAr={onAr} onClose={() => setFocus(null)} />}
    </div>
  )
}

// ---------------------------------------------------------------------------------------------------------------

function fit(ar: number) {
  const vw = window.innerWidth, vh = window.innerHeight
  let w = Math.min(vw, 560), h = w / ar
  if (h > vh) { h = vh; w = h * ar }
  return { left: (vw - w) / 2, top: (vh - h) / 2, w, h }
}

type FocusProps = { posts: KPost[]; start: number; from: DOMRect | null; lang: KLang; sub: (p: KPost) => string; onAr: (k: string, w: number, h: number) => void; onClose: () => void }

function Focus({ posts, start, from, lang, sub, onAr, onClose }: FocusProps) {
  const t = useT()
  const seen = useSeesBlurredPhotos()
  const [i, setI] = useState(start)
  const [phase, setPhase] = useState<'enter' | 'in' | 'leave'>(from && !reduced() ? 'enter' : 'in')
  const [back, setBack] = useState<DOMRect | null>(null) // tile to shrink back into on close
  const [dx, setDx] = useState(0)
  const [anim, setAnim] = useState(true) // false only while a finger drags / during the instant re-position of a swipe
  const [player, setPlayer] = useState(false)
  const pending = useRef<string | null>(null)
  const pushed = useRef(false)
  const closing = useRef(false)
  const dragEnd = useRef(0)
  const p = posts[i]
  const m = mediaOf(p, lang)
  const ar = arOf(m)
  const box = fit(ar)

  const finish = useCallback(() => {
    if (closing.current) return
    closing.current = true
    const tile = document.querySelector(`[data-testid="pm-${posts[i].number}"]`)
    const r = tile?.getBoundingClientRect()
    const onScreen = !!r && r.bottom > 0 && r.top < window.innerHeight && !reduced()
    setBack(onScreen ? r! : null)
    setPhase('leave')
    window.setTimeout(onClose, onScreen ? 340 : 220)
  }, [i, posts, onClose])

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

  const step = useCallback((d: 1 | -1) => {
    const j = i + d
    if (j < 0 || j >= posts.length || player) { setAnim(true); setDx(0); return }
    const vw = window.innerWidth
    setAnim(true); setDx(-d * vw)
    window.setTimeout(() => {
      setI(j); setAnim(false); setDx(d * vw)
      requestAnimationFrame(() => requestAnimationFrame(() => { setAnim(true); setDx(0) }))
    }, reduced() ? 0 : 200)
  }, [i, posts.length, player])

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { if (player) setPlayer(false); else close() }
      else if (e.key === 'ArrowRight') step(1)
      else if (e.key === 'ArrowLeft') step(-1)
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  })

  // 2nd tap: open. The post's own video plays fullscreen; otherwise the post page.
  const open = () => {
    if (Date.now() - dragEnd.current < 450) return // the click a swipe leaves behind
    if (p.locked || !m.full) { go(`/knowledge/${p.number}`); return }
    const el = document.documentElement
    if (!document.fullscreenElement && el.requestFullscreen) void el.requestFullscreen().catch(() => {})
    setPlayer(true)
  }
  const closePlayer = () => {
    try { (screen.orientation as ScreenOrientation & { unlock?: () => void })?.unlock?.() } catch { /* not supported */ }
    if (document.fullscreenElement) void document.exitFullscreen?.().catch(() => {})
    setPlayer(false)
  }

  // swipe ← → for the next / previous post · a tap on the media = open
  const touch = useRef<{ x: number; y: number; t: number; moved: boolean } | null>(null)
  const onTS = (e: React.TouchEvent) => { if (e.touches.length === 1) touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now(), moved: false } }
  const onTM = (e: React.TouchEvent) => {
    const s = touch.current
    if (!s) return
    const ddx = e.touches[0].clientX - s.x, ddy = e.touches[0].clientY - s.y
    if (Math.abs(ddx) > 8 || Math.abs(ddy) > 8) s.moved = true
    if (Math.abs(ddx) > Math.abs(ddy)) { setAnim(false); setDx(ddx) }
  }
  const onTE = (e: React.TouchEvent) => {
    const s = touch.current
    touch.current = null
    if (!s) return
    const ddx = e.changedTouches[0].clientX - s.x, ddy = e.changedTouches[0].clientY - s.y
    if (s.moved) { dragEnd.current = Date.now(); if (e.cancelable) e.preventDefault() } // no click after a drag
    if (Math.abs(ddx) > 60 && Math.abs(ddx) > Math.abs(ddy)) step(ddx < 0 ? 1 : -1)
    else if (ddy > 110 && Math.abs(ddy) > Math.abs(ddx)) close()
    else { setAnim(true); setDx(0) }
  }

  // grow from the tile (enter) / shrink back into it (leave)
  let tf = `translate3d(${dx}px,0,0)`
  const r = phase === 'enter' ? from : phase === 'leave' ? back : null
  if (r) tf = `translate3d(${r.left - box.left}px,${r.top - box.top}px,0) scale(${r.width / box.w},${r.height / box.h})`
  const moving = phase !== 'enter' && (anim || phase === 'leave')
  const shown = phase === 'in'
  const langs = Array.from(new Set([...langsWith(p.videos), ...langsWith(p.pdfs)]))
  const title = realTitle(p, lang)
  const desc = postDesc(p, lang)

  return createPortal(
    <div className="pm-focus dark-zone" role="dialog" aria-modal="true" aria-label={`#${p.number} ${title}`} data-testid="pm-focus" data-post={p.number} data-orient={orient(ar)} data-player={player ? '1' : undefined}>
      <div className="pm-focus-bg" style={{ opacity: shown ? 1 : 0 }} />
      {m.still && <img key={`bg${p.id}`} src={m.still} alt="" aria-hidden className="pm-focus-blur" style={{ opacity: shown && !player ? 0.55 : 0 }} referrerPolicy="no-referrer" />}
      <div className="pm-focus-stage" onTouchStart={onTS} onTouchMove={onTM} onTouchEnd={onTE}>
        <button type="button" key={p.id} data-testid="pm-focus-media" aria-label={t('kOpenPost')} onClick={open} className="pm-focus-media"
          style={{ left: box.left, top: box.top, width: box.w, height: box.h, transform: tf, transition: phase === 'enter' || !anim ? 'none' : moving && phase === 'leave' ? 'transform .34s cubic-bezier(.2,.8,.2,1)' : 'transform .38s cubic-bezier(.2,.8,.2,1)', opacity: player ? 0 : 1 }}>
          {m.still
            ? (m.fileId
              ? <>
                  <PostImg fileId={m.fileId} seen={seen} tag={false} src={m.still} alt="" draggable={false} referrerPolicy="no-referrer" onLoad={(e) => onAr(m.key, e.currentTarget.naturalWidth, e.currentTarget.naturalHeight)} className="absolute inset-0 h-full w-full object-cover" />
                  {m.hi && m.hi !== m.still && <PostImg fileId={m.fileId} seen={seen} src={m.hi} alt="" draggable={false} referrerPolicy="no-referrer" className="absolute inset-0 h-full w-full object-cover" />}
                </>
              : <img src={m.hi ?? m.still} alt="" draggable={false} onLoad={(e) => onAr(m.key, e.currentTarget.naturalWidth, e.currentTarget.naturalHeight)} className="absolute inset-0 h-full w-full object-cover" />)
            : <span className="pm-none readout">{p.number}</span>}
          {m.loop && !p.locked && !reduced() && <video key={m.loop} src={m.loop} muted loop autoPlay playsInline preload="auto" aria-hidden disablePictureInPicture data-testid="pm-focus-loop"
            onLoadedMetadata={(e) => onAr(m.key, e.currentTarget.videoWidth, e.currentTarget.videoHeight)} className="absolute inset-0 h-full w-full object-cover" />}
          {p.locked && <span className="pc-soon" data-testid="pc-soon"><Lock size={12} /> {t('libSoon')}</span>}
        </button>
      </div>

      <div className="pm-focus-info" data-testid="pm-info" style={{ opacity: shown && !player ? 1 : 0, transform: `translate3d(${dx * 0.35}px,${shown ? 0 : 14}px,0)` }}>
        <div className="flex items-center gap-1.5">
          <span className="pm-num" data-testid="pm-num">#{p.number}</span>
          {langs.map((l) => <span key={l} className="pm-chip">{l.toUpperCase()}</span>)}
          <span className="ml-auto font-mono text-[11px] text-white/60">{i + 1} / {posts.length}</span>
        </div>
        {title && <h2 className="kp-title mt-2 text-[24px]" data-testid="pm-title" style={{ fontSize: title.length > 34 ? 19 : title.length > 22 ? 21 : 24 }}>{title}</h2>}
        <div className="mt-1 text-[12px] font-medium text-cyan/90">{sub(p)}</div>
        {desc && <p className="mt-1.5 line-clamp-3 whitespace-pre-line text-[12.5px] leading-snug text-white/75" data-testid="pm-desc">{desc}</p>}
        <button type="button" onClick={open} data-testid="pm-open" className="mt-3 flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-neon-static text-[13px] font-bold text-[#05080f]">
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

import { useEffect, useRef, useState } from 'react'
import { useSettings } from '../store/settings'

/**
 * Layered futuristic background: animated aurora mesh (CSS), a canvas starfield with
 * three depth layers that parallax on scroll, over Darshan's cosmic Shiva artwork (darkened for readability).
 * Cheap on phones: DPR capped at 1.5, ~30 fps, paused when the tab is hidden,
 * and fully static when the user prefers reduced motion.
 */
const BASE = import.meta.env.BASE_URL || '/'

/** Live Shiva background (t176u): Darshan's own Shiva video (AI sparkle watermark + frame corners cropped out,
 *  660x1050 H.264 yuv420p, ~0.8 MB, muted, 7.4 s seamless loop). A <video> that is never unmounted on route
 *  changes (Cosmos lives above the router). The poster JPG is the fallback and the still frame for: "Live background"
 *  off, Data saver on (setting or browser), a slow connection, reduced motion, or autoplay being blocked.
 *  H.264 yuv420p only on purpose: the old VP9 4:4:4 loop painted colour streaks on some Android GPUs. */
const POSTER = `${BASE}media/bg/shiva-live-poster.jpg`
const CLIP = `${BASE}media/bg/shiva-live.mp4`
function lowData() {
  if (typeof window === 'undefined') return false
  const c = (navigator as unknown as { connection?: { saveData?: boolean; effectiveType?: string } }).connection
  return !!c?.saveData || c?.effectiveType === 'slow-2g' || c?.effectiveType === '2g' || !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
}
function LiveShiva() {
  const live = useSettings((s) => s.bgVideo && !s.reduceData)
  const [play, setPlay] = useState(() => live && !lowData())
  const vid = useRef<HTMLVideoElement>(null)
  useEffect(() => { setPlay(live && !lowData()) }, [live])
  useEffect(() => {
    const v = vid.current
    if (!v || !play) return
    v.muted = true
    const go = () => { void v.play().catch(() => { /* autoplay blocked: the poster stays */ }) }
    go()
    const vis = () => { if (document.hidden) v.pause(); else go() }
    document.addEventListener('visibilitychange', vis)
    return () => document.removeEventListener('visibilitychange', vis)
  }, [play])
  return (
    <div className="shiva-pan">
      <img className="shiva shiva-poster" src={POSTER} width={660} height={1050} alt="" decoding="async" draggable={false} />
      {play && (
        <video
          ref={vid}
          className="shiva shiva-clip"
          src={CLIP}
          poster={POSTER}
          autoPlay muted loop playsInline preload="auto"
          disablePictureInPicture disableRemotePlayback
          aria-hidden tabIndex={-1}
        />
      )}
    </div>
  )
}

export function Cosmos() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const cv = ref.current
    if (!cv) return
    const ctx = cv.getContext('2d')
    if (!ctx) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const dpr = Math.min(1.5, window.devicePixelRatio || 1)
    let w = 0, h = 0
    type Star = { x: number; y: number; r: number; z: number; tw: number; c: string }
    let stars: Star[] = []
    const COLORS = ['#ffffff', '#bdefff', '#ffe7a8', '#d8ccff']
    const seed = () => {
      const n = Math.round(Math.min(170, (w * h) / 5200))
      stars = Array.from({ length: n }, () => {
        const z = Math.random() < 0.6 ? 0.25 : Math.random() < 0.75 ? 0.55 : 1
        return { x: Math.random() * w, y: Math.random() * h, r: (0.35 + Math.random() * 0.9) * (0.6 + z * 0.7), z, tw: Math.random() * Math.PI * 2, c: COLORS[(Math.random() * COLORS.length) | 0] }
      })
    }
    const resize = () => {
      w = window.innerWidth; h = window.innerHeight
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      seed()
      if (reduce) draw(0)
    }
    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h)
      const sy = window.scrollY
      for (const s of stars) {
        const y = (((s.y - sy * s.z * 0.18 + (reduce ? 0 : t * 0.004 * s.z)) % h) + h) % h
        const a = reduce ? 0.7 : 0.45 + 0.55 * Math.abs(Math.sin(s.tw + t * 0.0012 * (0.5 + s.z)))
        ctx.globalAlpha = a * (0.35 + s.z * 0.65)
        ctx.fillStyle = s.c
        ctx.beginPath(); ctx.arc(s.x, y, s.r, 0, Math.PI * 2); ctx.fill()
        if (s.z === 1 && s.r > 1.1) {
          ctx.globalAlpha = a * 0.18
          ctx.beginPath(); ctx.arc(s.x, y, s.r * 3.2, 0, Math.PI * 2); ctx.fill()
        }
      }
      ctx.globalAlpha = 1
    }
    let raf = 0, last = 0
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop)
      if (document.hidden || t - last < 33) return
      last = t
      draw(t)
    }
    resize()
    window.addEventListener('resize', resize)
    const onScroll = () => reduce && draw(0)
    window.addEventListener('scroll', onScroll, { passive: true })
    if (!reduce) raf = requestAnimationFrame(loop)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); window.removeEventListener('scroll', onScroll) }
  }, [])
  return (
    <div className="cosmos" aria-hidden>
      <LiveShiva />
      <div className="shiva-veil" />
      <div className="aurora a1" />
      <div className="aurora a2" />
      <canvas ref={ref} />
      <div className="vignette" />
    </div>
  )
}

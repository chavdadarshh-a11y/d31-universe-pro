import { useEffect, useRef, useState } from 'react'
import { ExternalLink } from 'lucide-react'
import { useT } from '../i18n'
import type { KPost } from '../lib/knowledge'

const BASE = import.meta.env.BASE_URL
export const igMedia = (file: string) => `${BASE}media/ig/${file}`
export const igPoster = (n: number) => igMedia(`${n}.jpg`)

/** reduced motion or Data Saver → still poster only */
function stillOnly() {
  try {
    const c = (navigator as unknown as { connection?: { saveData?: boolean } }).connection
    return matchMedia('(prefers-reduced-motion: reduce)').matches || !!c?.saveData
  } catch { return false }
}

/** at most this many loops decode at once, however many covers are on screen (the oldest one pauses) */
const MAX_PLAYING = 3
const playing: HTMLVideoElement[] = []
const stop = (v: HTMLVideoElement) => { const i = playing.indexOf(v); if (i >= 0) playing.splice(i, 1); v.pause() }

/** Animated cover of an Instagram post: a 2–3 s muted loop that plays only while on screen.
 *  Reduced motion / Data Saver / autoplay blocked → the still poster (same frame). */
export function LoopCover({ n, className = '' }: { n: number; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null)
  const [still, setStill] = useState(stillOnly)
  useEffect(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)')
    const on = () => setStill(stillOnly())
    mq.addEventListener?.('change', on)
    return () => mq.removeEventListener?.('change', on)
  }, [])
  useEffect(() => {
    const v = ref.current
    if (still || !v || typeof IntersectionObserver === 'undefined') return
    v.muted = true
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        if (!playing.includes(v)) playing.push(v)
        while (playing.length > MAX_PLAYING) stop(playing[0])
        v.play().catch(() => { setStill(true) })
      } else stop(v)
    }, { threshold: 0.5 })
    io.observe(v)
    return () => { io.disconnect(); stop(v) }
  }, [still])
  const cls = `h-full w-full object-cover object-center ${className}`
  if (still) return <img src={igPoster(n)} alt="" loading="lazy" decoding="async" draggable={false} data-cover-from="loop-poster" className={cls} />
  return (
    <video ref={ref} data-testid="ig-loop" data-cover-from="loop" src={igMedia(`${n}.mp4`)} poster={igPoster(n)} muted loop playsInline preload="none"
      disablePictureInPicture disableRemotePlayback aria-hidden tabIndex={-1} draggable={false} className={cls}
      onPlaying={(e) => { e.currentTarget.dataset.playing = '1' }} onPause={(e) => { delete e.currentTarget.dataset.playing }} />
  )
}

/** Instagram posts with no Drive folder: the post's own video plays in the app, plus a link to the Instagram post. */
export function IgVideo({ p }: { p: KPost }) {
  const t = useT()
  if (!p.ig?.video) return null
  return (
    <div data-testid="ig-video" className="space-y-2">
      <div className="dark-zone mx-auto aspect-[9/16] max-h-[68vh] overflow-hidden rounded-2xl border border-white/10 bg-black">
        <video src={igMedia(`${p.number}-full.mp4`)} poster={igPoster(p.number)} controls playsInline preload="metadata" className="h-full w-full object-contain" />
      </div>
      {p.ig.url && (
        <a data-testid="ig-link" href={p.ig.url} target="_blank" rel="noopener noreferrer" className="flex h-10 items-center justify-center gap-1.5 rounded-xl border border-cyan/35 text-[13px] font-bold text-cyan">
          {t('igView')} <ExternalLink size={14} />
        </a>
      )}
    </div>
  )
}

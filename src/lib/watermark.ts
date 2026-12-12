/**
 * D31.UNIVERSE logo watermark (t264u / DU-55): every analysed photo carries Darshan's small transparent glowing
 * gold-and-blue D31 emblem with "Universe" underneath (no box, no circle, no background) in the bottom-right corner —
 * on screen (Analyze result canvas, Ask-AI pose canvas) and in the saved / shared poster.
 * The asset lives in public/ and is loaded via BASE_URL so it works on the live root and on /beta/.
 * Drawing is a no-op until the image has loaded (callers redraw / await loadWatermark first).
 */
let img: HTMLImageElement | null = null
let loading: Promise<HTMLImageElement | null> | null = null

export const watermarkUrl = () => `${(import.meta as unknown as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? '/'}d31-emblem.webp`

export function loadWatermark(): Promise<HTMLImageElement | null> {
  if (img) return Promise.resolve(img)
  if (typeof Image === 'undefined') return Promise.resolve(null)
  loading ??= new Promise((res) => {
    const i = new Image()
    i.decoding = 'async'
    i.onload = () => { img = i; res(i) }
    i.onerror = () => { loading = null; res(null) }
    i.src = watermarkUrl()
  })
  return loading
}

export const watermarkReady = () => img

/** where the emblem sits on a W×H image: bottom-right, ~13% of the width (clamped for very wide / tall photos), small margin */
export function watermarkRect(W: number, H: number) {
  const ar = img && img.naturalWidth ? img.naturalHeight / img.naturalWidth : 1.31
  let w = Math.max(34, W * 0.13)
  if (w * ar > H * 0.2) w = H * 0.2 / ar
  w = Math.round(w)
  const h = Math.round(w * ar)
  const m = Math.round(Math.max(6, Math.min(W, H) * 0.03))
  return { x: W - w - m, y: H - h - m, w, h }
}

/** draw the emblem bottom-right with a soft dark drop-shadow (readable on light and dark photos, no box) */
export function drawWatermark(ctx: CanvasRenderingContext2D, W: number, H: number) {
  const i = img
  if (!i) return null
  const r = watermarkRect(W, H)
  ctx.save()
  ctx.imageSmoothingQuality = 'high'
  ctx.shadowColor = 'rgba(0,0,0,0.75)'
  ctx.shadowBlur = Math.max(3, r.w * 0.05)
  ctx.shadowOffsetX = 0
  ctx.shadowOffsetY = Math.max(1, r.w * 0.012)
  ctx.drawImage(i, r.x, r.y, r.w, r.h)
  ctx.restore()
  return r
}

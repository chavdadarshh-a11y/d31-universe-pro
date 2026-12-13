/**
 * D31.UNIVERSE Visual Exercise Coach — the Gem-style composite, drawn crisply by the app over the AI-painted muscle photo
 * (or over the user's original photo when the AI paint is unavailable). The AI never draws text: title, cyan alignment
 * lines, leader-line callouts, FORM CUE, legend and the D31 emblem are all drawn here.
 */
import type { FormV2Analysis, RoleV2 } from '../../supabase/functions/_shared/formV2.ts'
import { drawWatermark, watermarkRect } from './watermark'

type P = { x: number; y: number }
export type VcPose = { ok: boolean; W: number; H: number; pts: Record<number, P> } | null

export const VC_COLORS: Record<RoleV2, string> = { primary: '#ff3b30', secondary: '#ffcc00', stabilizer: '#34d399' }
const ROLE_WORD: Record<RoleV2, string> = { primary: 'PRIMARY', secondary: 'SECONDARY', stabilizer: 'STABILIZER' }
const FONT = "Oswald, 'Arial Narrow', 'Helvetica Neue', Arial, sans-serif"

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath()
}

export function composeVisual(base: CanvasImageSource & { width: number; height: number }, o: { title: string; v2: FormV2Analysis; pose: VcPose; name: (id: string) => string }): HTMLCanvasElement {
  const bw = (base as HTMLImageElement).naturalWidth || base.width
  const bh = (base as HTMLImageElement).naturalHeight || base.height
  const long = Math.max(bw, bh)
  const k = long < 1800 ? 1800 / long : long > 2600 ? 2600 / long : 1
  const W = Math.round(bw * k), H = Math.round(bh * k)
  const c = document.createElement('canvas'); c.width = W; c.height = H
  const ctx = c.getContext('2d')!
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(base, 0, 0, W, H)
  const U = Math.min(W, H)
  const m = Math.round(U * 0.035)

  // top band + title
  const g = ctx.createLinearGradient(0, 0, 0, H * 0.17); g.addColorStop(0, 'rgba(0,0,0,0.62)'); g.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H * 0.17)
  const title = (o.title || 'D31 VISUAL ANALYSIS').toUpperCase()
  let fs = Math.round(U * 0.068)
  ctx.font = '700 ' + fs + 'px ' + FONT
  while (ctx.measureText(title).width > W * 0.9 && fs > 12) { fs -= 2; ctx.font = '700 ' + fs + 'px ' + FONT }
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'
  ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = fs * 0.25
  ctx.fillStyle = '#ffffff'
  const ty = m + fs
  ctx.fillText(title, W / 2, ty)
  const tw = Math.min(W * 0.9, ctx.measureText(title).width)
  ctx.shadowBlur = 4
  ctx.fillRect(W / 2 - tw * 0.42, ty + fs * 0.22, tw * 0.84, Math.max(1.5, U * 0.0022))
  ctx.shadowBlur = 0
  const topLimit = ty + fs * 0.6

  // cyan alignment lines — only from reliable landmarks
  const pose = o.pose
  if (pose && pose.ok) {
    const sx = W / pose.W, sy = H / pose.H
    const pt = (i: number) => (pose.pts[i] ? { x: pose.pts[i].x * sx, y: pose.pts[i].y * sy } : null)
    const mid = (a: P | null, b: P | null) => (a && b ? { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } : a || b)
    ctx.save()
    ctx.strokeStyle = 'rgba(34,211,238,0.95)'; ctx.fillStyle = '#22d3ee'
    ctx.lineWidth = Math.max(2, U * 0.0032); ctx.lineCap = 'round'
    ctx.shadowColor = 'rgba(34,211,238,0.8)'; ctx.shadowBlur = U * 0.008
    const seg = (pts: (P | null)[]) => { const ps = pts.filter(Boolean) as P[]; if (ps.length < 2) return; ctx.beginPath(); ctx.moveTo(ps[0].x, ps[0].y); for (const p of ps.slice(1)) ctx.lineTo(p.x, p.y); ctx.stroke(); for (const p of ps) { ctx.beginPath(); ctx.arc(p.x, p.y, ctx.lineWidth * 1.6, 0, Math.PI * 2); ctx.fill() } }
    const sh = mid(pt(11), pt(12)), hp = mid(pt(23), pt(24))
    if (sh && hp) { const dx = sh.x - hp.x, dy = sh.y - hp.y; seg([{ x: hp.x - dx * 0.12, y: hp.y - dy * 0.12 }, { x: sh.x + dx * 0.12, y: sh.y + dy * 0.12 }]) }
    seg([pt(23), pt(25), pt(27)]); seg([pt(24), pt(26), pt(28)])
    ctx.restore()
  }

  // bottom: legend + FORM CUE geometry first, so callouts stay above them
  const wm = watermarkRect(W, H)
  let lf = Math.round(U * 0.026)
  const items: [RoleV2, string][] = [['primary', 'RED: PRIMARY'], ['secondary', 'YELLOW: SECONDARY'], ['stabilizer', 'GREEN: STABILIZER']]
  const legendW = () => { ctx.font = '600 ' + lf + 'px ' + FONT; return items.reduce((n, [, s]) => n + lf * 1.3 + ctx.measureText(s).width, 0) + ctx.measureText('  |  ').width * 2 + lf * 1.2 }
  const maxLW = wm.x - m * 1.5
  while (legendW() > maxLW && lf > 9) lf -= 1
  const lh = Math.round(lf * 2)
  const ly = H - m - lh
  ctx.save()
  rr(ctx, m, ly, legendW(), lh, lh * 0.25); ctx.fillStyle = 'rgba(4,7,12,0.72)'; ctx.fill()
  ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 1; ctx.stroke()
  let lx = m + lf * 0.6
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.font = '600 ' + lf + 'px ' + FONT
  items.forEach(([r, s], i) => {
    ctx.fillStyle = VC_COLORS[r]; ctx.fillRect(lx, ly + lh / 2 - lf * 0.4, lf * 0.8, lf * 0.8); lx += lf * 1.3
    ctx.fillStyle = '#fff'; ctx.fillText(s, lx, ly + lh / 2 + 1); lx += ctx.measureText(s).width
    if (i < 2) { ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fillText('  |  ', lx, ly + lh / 2 + 1); lx += ctx.measureText('  |  ').width }
  })
  ctx.restore()

  let bottomLimit = ly - m * 0.6
  const cue = (o.v2.form_cue_short || '').trim()
  if (cue) {
    let cf = Math.round(U * 0.03)
    const maxW = Math.min(W - 2 * m, wm.x - m * 1.5 + (ly < wm.y ? 0 : wm.w))
    const label = 'FORM CUE: '
    const lines = (): string[] => {
      ctx.font = '700 ' + cf + 'px ' + FONT
      const words = cue.split(' '); const out: string[] = []; let cur = label
      for (const w of words) { const t = cur + (cur === label ? '' : ' ') + w; if (ctx.measureText(t).width > maxW - cf * 1.6 && cur !== label) { out.push(cur); cur = w } else cur = t }
      out.push(cur); return out
    }
    let ls = lines(); while (ls.length > 2 && cf > 10) { cf -= 1; ls = lines() }
    ctx.font = '700 ' + cf + 'px ' + FONT
    const bwid = Math.max(...ls.map((l) => ctx.measureText(l).width)) + cf * 1.6
    const bh2 = ls.length * cf * 1.3 + cf * 0.9
    const bx = m, by = bottomLimit - bh2
    ctx.save()
    rr(ctx, bx, by, bwid, bh2, 4); ctx.fillStyle = 'rgba(4,7,12,0.66)'; ctx.fill()
    ctx.strokeStyle = '#22d3ee'; ctx.lineWidth = Math.max(2, U * 0.003)
    const br = cf * 0.7
    const corner = (x: number, y: number, dx: number, dy: number) => { ctx.beginPath(); ctx.moveTo(x, y + dy * br); ctx.lineTo(x, y); ctx.lineTo(x + dx * br, y); ctx.stroke() }
    corner(bx, by, 1, 1); corner(bx + bwid, by, -1, 1); corner(bx, by + bh2, 1, -1); corner(bx + bwid, by + bh2, -1, -1)
    ctx.textAlign = 'left'; ctx.textBaseline = 'top'
    ls.forEach((l, i) => {
      const y = by + cf * 0.45 + i * cf * 1.3
      let x = bx + cf * 0.8
      if (i === 0 && l.startsWith(label)) { ctx.fillStyle = '#22d3ee'; ctx.fillText(label, x, y); x += ctx.measureText(label).width; l = l.slice(label.length) }
      ctx.fillStyle = '#fff'; ctx.fillText(l, x, y)
    })
    ctx.restore()
    bottomLimit = by - m * 0.5
  }

  // callouts: elbow leader lines from the muscle point to a label in the left / right column
  const pts = new Map((o.v2.label_points ?? []).map((p) => [p.id, p]))
  const picks: { role: RoleV2; id: string; ax: number; ay: number }[] = []
  const take = (role: RoleV2, n: number) => {
    for (const mm of [...o.v2.muscles[role]].sort((a, b) => b.load - a.load)) {
      if (picks.filter((p) => p.role === role).length >= n) break
      const p = pts.get(mm.id); if (p) picks.push({ role, id: mm.id, ax: (p.x / 1000) * W, ay: (p.y / 1000) * H })
    }
  }
  take('primary', 2); take('secondary', 2); take('stabilizer', 1)
  const hb = o.v2.head_box ? { x0: (o.v2.head_box.x0 / 1000) * W, y0: (o.v2.head_box.y0 / 1000) * H, x1: (o.v2.head_box.x1 / 1000) * W, y1: (o.v2.head_box.y1 / 1000) * H } : null
  let f2 = Math.round(U * 0.026)
  const boxes = picks.map((p) => {
    const roleTxt = ROLE_WORD[p.role] + ': '; const nm = o.name(p.id).toUpperCase()
    ctx.font = '700 ' + f2 + 'px ' + FONT
    const w = ctx.measureText(roleTxt + nm).width + f2 * 1.3
    return { ...p, roleTxt, nm, w: Math.min(w, W * 0.46), h: f2 * 1.9, side: p.ax < W / 2 ? 'L' : 'R', y: 0 }
  })
  for (const side of ['L', 'R']) {
    const col = boxes.filter((b) => b.side === side).sort((a, b) => a.ay - b.ay)
    const gap = f2 * 0.6
    for (const b of col) {
      b.y = Math.max(topLimit, Math.min(bottomLimit - b.h, b.ay - b.h / 2))
      const bx = side === 'L' ? m : W - m - b.w
      if (hb && bx < hb.x1 && bx + b.w > hb.x0 && b.y < hb.y1 && b.y + b.h > hb.y0) b.y = Math.min(bottomLimit - b.h, hb.y1 + gap)
    }
    for (let i = 1; i < col.length; i++) if (col[i].y < col[i - 1].y + col[i - 1].h + gap) col[i].y = col[i - 1].y + col[i - 1].h + gap
    for (let i = col.length - 1; i >= 0; i--) {
      const lim = i === col.length - 1 ? bottomLimit - col[i].h : col[i + 1].y - gap - col[i].h
      if (col[i].y > lim) col[i].y = Math.max(topLimit, lim)
    }
  }
  for (const b of boxes) {
    const bx = b.side === 'L' ? m : W - m - b.w
    const edgeX = b.side === 'L' ? bx + b.w : bx
    const cy = b.y + b.h / 2
    const elbowX = edgeX + (b.ax - edgeX) * 0.45
    ctx.save()
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1.6, U * 0.0024); ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 3
    ctx.beginPath(); ctx.moveTo(edgeX, cy); ctx.lineTo(elbowX, cy); ctx.lineTo(b.ax, b.ay); ctx.stroke()
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(b.ax, b.ay, ctx.lineWidth * 2.2, 0, Math.PI * 2); ctx.fill()
    ctx.strokeStyle = VC_COLORS[b.role]; ctx.lineWidth = ctx.lineWidth * 0.9; ctx.beginPath(); ctx.arc(b.ax, b.ay, ctx.lineWidth * 4, 0, Math.PI * 2); ctx.stroke()
    ctx.shadowBlur = 0
    rr(ctx, bx, b.y, b.w, b.h, 4); ctx.fillStyle = 'rgba(4,7,12,0.74)'; ctx.fill()
    ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 1; ctx.stroke()
    ctx.fillStyle = VC_COLORS[b.role]; ctx.fillRect(b.side === 'L' ? bx : bx + b.w - 4, b.y, 4, b.h)
    ctx.font = '700 ' + f2 + 'px ' + FONT; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'
    let x = bx + f2 * 0.65
    ctx.fillStyle = VC_COLORS[b.role]; ctx.fillText(b.roleTxt, x, cy + 1); x += ctx.measureText(b.roleTxt).width
    ctx.fillStyle = '#ffffff'
    let nm = b.nm; while (nm.length > 3 && x + ctx.measureText(nm).width > bx + b.w - f2 * 0.5) nm = nm.slice(0, -2) + '…'
    ctx.fillText(nm, x, cy + 1)
    ctx.restore()
  }
  f2 = 0
  drawWatermark(ctx, W, H)
  return c
}

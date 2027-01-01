/**
 * D31.UNIVERSE Visual Exercise Coach — the Gem-style composite, drawn crisply by the app over the AI-painted muscle photo
 * (or over the user's original photo when the AI paint is unavailable). The AI never draws text: title, cyan alignment
 * lines, leader-line callouts, FORM CUE, legend and the D31 emblem are all drawn here.
 */
import type { FormV2Analysis, RoleV2 } from '../../supabase/functions/_shared/formV2.ts'
import { drawWatermark, watermarkRect } from './watermark'
import type { DrawnMuscle, Mask } from './muscleAnatomy'
import { drawMuscleLayer } from './muscleDraw'

type P = { x: number; y: number }
export type VcPose = { ok: boolean; W: number; H: number; pts: Record<number, P>; front?: P; view?: 'front' | 'back' | 'side' } | null

export const VC_COLORS: Record<RoleV2, string> = { primary: '#ff3b30', secondary: '#ffcc00', stabilizer: '#34d399' }
const ROLE_WORD: Record<RoleV2, string> = { primary: 'PRIMARY', secondary: 'SECONDARY', stabilizer: 'STABILIZER' }
const FONT = "Oswald, 'Arial Narrow', 'Helvetica Neue', Arial, sans-serif"

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath()
}

export type FallbackAnatomy = {
  drawn: DrawnMuscle[]
  mask: Mask | null
  occluders?: P[][]
  hairZone?: { top: number; bottom: number }
  clothBottom?: number
  srcW?: number
  srcH?: number
}

export function composeVisual(base: CanvasImageSource & { width: number; height: number }, o: { title: string; v2: FormV2Analysis; pose: VcPose; name: (id: string) => string; aiPainted?: boolean; fallback?: FallbackAnatomy | null }): HTMLCanvasElement {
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
  // Fallback when AI muscle paint is unavailable: draw on-device anatomical muscle layer (scaled to W x H)
  if (!o.aiPainted && o.fallback?.drawn?.length && o.fallback.mask) {
    const fw = o.fallback.srcW || bw
    const fh = o.fallback.srcH || bh
    const sx = W / fw, sy = H / fh
    const scalePt = (p: P): P => ({ x: p.x * sx, y: p.y * sy })
    const scaledMuscles: DrawnMuscle[] = o.fallback.drawn.map((m) => ({
      ...m,
      polys: m.polys.map((poly) => poly.map(scalePt)),
      fibers: m.fibers.map((f) => f.map(scalePt)),
      partFibers: m.partFibers?.map((pf) => pf.map((f) => f.map(scalePt))),
      partBands: m.partBands?.map((pb) => pb.map((b) => b.map(scalePt))),
      anchor: scalePt(m.anchor),
    }))
    const scaledOcc = (o.fallback.occluders ?? []).map((poly) => poly.map(scalePt))
    const skin = {
      hairZone: o.fallback.hairZone ? { top: o.fallback.hairZone.top * sy, bottom: o.fallback.hairZone.bottom * sy } : undefined,
      clothBottom: typeof o.fallback.clothBottom === 'number' ? o.fallback.clothBottom * sy : undefined,
    }
    try { drawMuscleLayer(ctx, W, H, scaledMuscles, o.fallback.mask, scaledOcc, skin) } catch { /* fall through to glow markers */ }
  }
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
  const view: 'front' | 'back' | 'side' | null = o.v2.view === 'front' || o.v2.view === 'back' ? o.v2.view : o.v2.view === 'side' || o.v2.view === 'three_quarter' ? 'side' : pose?.view ?? null
  const aiPts = new Map((o.v2.label_points ?? []).map((p) => [p.id, p]))
  const hb = o.v2.head_box ? { x0: (o.v2.head_box.x0 / 1000) * W, y0: (o.v2.head_box.y0 / 1000) * H, x1: (o.v2.head_box.x1 / 1000) * W, y1: (o.v2.head_box.y1 / 1000) * H } : null
  const inHead = (x: number, y: number) => !!hb && hb.x1 > hb.x0 && x > hb.x0 && x < hb.x1 && y > hb.y0 && y < hb.y1
  const picks: { role: RoleV2; id: string; ax: number; ay: number }[] = []
  const quota: Record<RoleV2, number> = { primary: 2, secondary: 2, stabilizer: 2 }
  for (const role of ['primary', 'secondary', 'stabilizer'] as RoleV2[]) {
    let n = 0
    for (const mm of [...o.v2.muscles[role]].sort((a, b) => b.load - a.load)) {
      if (n >= quota[role]) break
      if (!visibleFrom(mm.id, view)) continue
      const a = anchorFor(mm.id, pose, W, H, view)
      let pt = a ?? (!pose?.ok && aiPts.get(mm.id) ? { x: (aiPts.get(mm.id)!.x / 1000) * W, y: (aiPts.get(mm.id)!.y / 1000) * H } : null)
      if (!pt || pt.x < 0 || pt.y < 0 || pt.x > W || pt.y > H || inHead(pt.x, pt.y)) continue
      if (picks.some((q) => Math.hypot(q.ax - pt!.x, q.ay - pt!.y) < U * 0.045)) continue
      if (pose?.ok && !/^forearm/.test(mm.id) && [15, 16].some((i) => pose.pts[i] && Math.hypot(pose.pts[i].x * (W / pose.W) - pt!.x, pose.pts[i].y * (H / pose.H) - pt!.y) < U * 0.04)) continue // a hand / bar, not this muscle
      picks.push({ role, id: mm.id, ax: pt.x, ay: pt.y }); n++
    }
  }
  let f2 = Math.round(U * 0.026)
  const maxLabelW = W * 0.5
  const boxes = picks.map((p) => {
    const roleTxt = ROLE_WORD[p.role] + ': '; const nm = o.name(p.id).toUpperCase()
    let ff = f2
    ctx.font = '700 ' + ff + 'px ' + FONT
    let one = ctx.measureText(roleTxt + nm).width + ff * 1.3
    let two = false
    if (one > maxLabelW) { two = true }
    // two lines: role on the first line, full muscle name on the second; shrink only if even that is too wide
    if (two) { while (ff > 10 && ctx.measureText(nm).width + ff * 1.3 > maxLabelW) { ff -= 1; ctx.font = '700 ' + ff + 'px ' + FONT } }
    const w = two ? Math.max(ctx.measureText(nm).width, ctx.measureText(roleTxt).width) + ff * 1.3 : one
    let side: 'L' | 'R' = p.ax < W / 2 ? 'L' : 'R'
    if (side === 'L' && p.ax < m + w + ff * 1.5 && W - m - w > p.ax + ff * 1.5) side = 'R'
    else if (side === 'R' && p.ax > W - m - w - ff * 1.5 && m + w < p.ax - ff * 1.5) side = 'L'
    return { ...p, roleTxt, nm, ff, two, w, h: two ? ff * 3.1 : ff * 1.9, side, y: 0 }
  })
  for (const side of ['L', 'R']) {
    const col = boxes.filter((b) => b.side === side).sort((a, b) => a.ay - b.ay)
    const gap = f2 * 0.6
    for (const b of col) {
      b.y = Math.max(topLimit, Math.min(bottomLimit - b.h, b.ay - b.h / 2))
      const bx = side === 'L' ? m : W - m - b.w
      if (hb && bx < hb.x1 && bx + b.w > hb.x0 && b.y < hb.y1 && b.y + b.h > hb.y0) b.y = Math.min(bottomLimit - b.h, hb.y1 + gap)
    }
    const rr0 = f2 * 1.1 // keep every label box off every anchor dot
    const bxOf = (b: (typeof col)[number]) => (side === 'L' ? m : W - m - b.w)
    const clearDots = (b: (typeof col)[number]) => {
      for (let k = 0; k < 4; k++) {
        const bx = bxOf(b)
        const q = boxes.find((o) => o !== b && o.ax > bx - rr0 && o.ax < bx + b.w + rr0 && o.ay > b.y - rr0 && o.ay < b.y + b.h + rr0)
        if (!q) break
        b.y = q.ay + rr0
      }
    }
    for (let i = 0; i < col.length; i++) {
      if (i > 0 && col[i].y < col[i - 1].y + col[i - 1].h + gap) col[i].y = col[i - 1].y + col[i - 1].h + gap
      clearDots(col[i])
    }
    for (let i = col.length - 1; i >= 0; i--) {
      const lim = i === col.length - 1 ? bottomLimit - col[i].h : col[i + 1].y - gap - col[i].h
      if (col[i].y > lim) col[i].y = Math.max(topLimit, lim)
    }
  }
  if (!o.aiPainted && !(o.fallback?.drawn?.length && o.fallback.mask)) {
    for (const b of boxes) {
      const r = U * (b.role === 'primary' ? 0.095 : b.role === 'secondary' ? 0.078 : 0.065)
      const hex = VC_COLORS[b.role]
      const rg = ctx.createRadialGradient(b.ax, b.ay, r * 0.08, b.ax, b.ay, r)
      rg.addColorStop(0, hex + 'aa')
      rg.addColorStop(0.55, hex + '44')
      rg.addColorStop(1, hex + '00')
      ctx.save()
      ctx.globalCompositeOperation = 'screen'
      ctx.fillStyle = rg
      ctx.beginPath(); ctx.arc(b.ax, b.ay, r, 0, Math.PI * 2); ctx.fill()
      ctx.restore()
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
    ctx.shadowBlur = 0
    rr(ctx, bx, b.y, b.w, b.h, 4); ctx.fillStyle = 'rgba(4,7,12,0.74)'; ctx.fill()
    ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 1; ctx.stroke()
    ctx.fillStyle = VC_COLORS[b.role]; ctx.fillRect(b.side === 'L' ? bx : bx + b.w - 4, b.y, 4, b.h)
    ctx.font = '700 ' + b.ff + 'px ' + FONT; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'
    const x0 = bx + b.ff * 0.65
    if (b.two) {
      ctx.fillStyle = VC_COLORS[b.role]; ctx.fillText(b.roleTxt.trim(), x0, b.y + b.h * 0.3)
      ctx.fillStyle = '#ffffff'; ctx.fillText(b.nm, x0, b.y + b.h * 0.7)
    } else {
      ctx.fillStyle = VC_COLORS[b.role]; ctx.fillText(b.roleTxt, x0, cy + 1)
      ctx.fillStyle = '#ffffff'; ctx.fillText(b.nm, x0 + ctx.measureText(b.roleTxt).width, cy + 1)
    }
    ctx.restore()
  }
  // anchor dots last, so they always sit on top of the body (never hidden under a label)
  for (const b of boxes) {
    const lw = Math.max(1.6, U * 0.0024)
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 3
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(b.ax, b.ay, lw * 2.4, 0, Math.PI * 2); ctx.fill()
    ctx.shadowBlur = 0; ctx.strokeStyle = VC_COLORS[b.role]; ctx.lineWidth = lw * 1.4; ctx.beginPath(); ctx.arc(b.ax, b.ay, lw * 4.6, 0, Math.PI * 2); ctx.stroke()
    ctx.restore()
  }
  drawWatermark(ctx, W, H)
  return c
}

// ---------------- anatomical anchors from the pose keypoints ----------------
const BACK_ONLY = new Set(['lats', 'traps_upper', 'traps_mid', 'rhomboids', 'teres_major', 'infraspinatus', 'erectors', 'delt_post', 'triceps', 'hamstrings', 'glute_max', 'glute_med', 'forearm_extensors'])
const FRONT_ONLY = new Set(['pec_major', 'rectus_abdominis', 'serratus', 'delt_ant', 'biceps', 'brachialis', 'forearm_flexors', 'rectus_femoris', 'vastus_lateralis', 'vastus_medialis', 'tibialis', 'obliques'])
/** a muscle is only labelled where the camera can see it: no pecs on a back view, no lats / glutes on a front view */
export function visibleFrom(id: string, view: 'front' | 'back' | 'side' | null): boolean {
  if (view === 'side' && (id === 'adductors' || id === 'vastus_medialis')) return false // inner thigh is not visible side-on
  if (view === 'back') return !FRONT_ONLY.has(id) || id === 'obliques'
  if (view === 'front') return !BACK_ONLY.has(id)
  return true
}

/** anchor (px) of a muscle on the body, from pose landmarks only; null when the needed landmarks are not reliable.
 *  MediaPipe ids: 11/12 shoulders, 13/14 elbows, 15/16 wrists, 23/24 hips, 25/26 knees, 27/28 ankles. Even = body's right / image-right side. */
export function anchorFor(id: string, pose: VcPose, W: number, H: number, view: 'front' | 'back' | 'side' | null): P | null {
  if (!pose || !pose.ok) return null
  const sx = W / pose.W, sy = H / pose.H
  const g = (i: number): P | null => (pose.pts[i] ? { x: pose.pts[i].x * sx, y: pose.pts[i].y * sy } : null)
  const L = (a: P, b: P, t: number): P => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t })
  const mid = (a: P | null, b: P | null) => (a && b ? L(a, b, 0.5) : a || b)
  const sh = mid(g(11), g(12)), hp = mid(g(23), g(24))
  if (!sh || !hp) return null
  const torso = Math.hypot(hp.x - sh.x, hp.y - sh.y)
  if (torso < 10) return null
  const edgeDist = (p: P) => Math.min(p.x, W - p.x)
  // bilateral muscle: take the side nearest an image edge, so the leader line is short and stays off the body
  const pickSide = (a: P | null, b: P | null) => (a && b ? (edgeDist(a) <= edgeDist(b) ? 0 : 1) : a ? 0 : b ? 1 : -1)
  const pair = (iA: number, iB: number): [P | null, P | null, number] => { const a = g(iA), b = g(iB); return [a, b, pickSide(a, b)] }
  // standing leg = the lower ankle (single-leg RDL / split stance: the working leg is the one on the floor)
  const legs = (): number => { const a = g(27), b = g(28); if (a && b && Math.abs(a.y - b.y) > H * 0.05) return a.y > b.y ? 0 : 1; if (a && !b) return 0; if (b && !a) return 1; return pickSide(g(25) ?? a, g(26) ?? b) }
  // side view: which way the body faces (posterior = opposite)
  const fr = pose.front ? { x: pose.front.x, y: pose.front.y } : null
  const post = (p: P, k: number): P => (view === 'side' && fr ? { x: p.x - fr.x * k, y: p.y - fr.y * k } : p)
  const ant = (p: P, k: number): P => (view === 'side' && fr ? { x: p.x + fr.x * k, y: p.y + fr.y * k } : p)
  // which way the LEGS face (side view): toes vs heels, else the lean of the trunk when it is near horizontal, else the torso normal
  const legFr = (): P | null => {
    let t = 0
    for (const [h, f] of [[29, 31], [30, 32]]) { const a = g(h), b = g(f); if (a && b) t += b.x - a.x }
    if (Math.abs(t) > W * 0.01) return { x: Math.sign(t), y: 0 }
    if (Math.abs(sh.x - hp.x) > Math.abs(sh.y - hp.y)) return { x: Math.sign(sh.x - hp.x), y: 0 }
    return fr
  }
  const lf = legFr()
  const lpost = (p: P, k: number): P => (view === 'side' && lf ? { x: p.x - lf.x * k, y: p.y - lf.y * k } : p)
  const lant = (p: P, k: number): P => (view === 'side' && lf ? { x: p.x + lf.x * k, y: p.y + lf.y * k } : p)
  const towardCentre = (p: P, c: P, k: number): P => ({ x: p.x + (c.x - p.x) * k, y: p.y })
  const trunkSide = (t: number, inward: number): P | null => { // point on the torso side at t along shoulder→hip
    const [a, b] = [g(11), g(12)], [c, d] = [g(23), g(24)]
    const s = pickSide(a, b); const S = s === 0 ? a : b; const Hh = s === 0 ? c : d
    if (!S) return null
    const Hp = Hh ?? { x: S.x + (hp.x - sh.x), y: S.y + (hp.y - sh.y) }
    return towardCentre(L(S, Hp, t), sh, inward)
  }
  const limb = (iS: number, iE: number, t: number, off = 0, dir: 'post' | 'ant' | 'in' | 'out' | '' = ''): P | null => {
    const side = pair(iS, iE)[2]
    const a = side === 0 ? g(iS) : g(iS + 1), b = side === 0 ? g(iE) : g(iE + 1)
    if (!a || !b) return null
    const p = L(a, b, t)
    const len = Math.hypot(b.x - a.x, b.y - a.y) * off
    if (dir === 'post') return post(p, len); if (dir === 'ant') return ant(p, len)
    if (dir === 'in') return towardCentre(p, sh, off); if (dir === 'out') return { x: p.x + (p.x - sh.x) * off, y: p.y }
    return p
  }
  const leg = (iHip: number, iKnee: number, t: number, off: number, dir: 'post' | 'ant' | 'in' | 'out' | ''): P | null => {
    const s = legs(); const a = g(iHip + s), b = g(iKnee + s)
    if (!a || !b) return null
    const p = L(a, b, t); const len = Math.hypot(b.x - a.x, b.y - a.y) * off
    if (dir === 'post') return lpost(p, len); if (dir === 'ant') return lant(p, len)
    if (dir === 'in') return towardCentre(p, hp, off); if (dir === 'out') return { x: p.x + (p.x - hp.x) * off, y: p.y }
    return p
  }
  const shoulderJoint = (): P | null => { const [a, b, s] = pair(11, 12); return s === 0 ? a : s === 1 ? b : null }
  // side view: a hanging arm hides the back, so push back-muscle anchors posteriorly until they clear the arm
  const clearArm = (p: P | null): P | null => {
    if (!p || view !== 'side' || !fr) return p
    const segs: [P, P][] = []
    for (const [s0, e0, w0] of [[11, 13, 15], [12, 14, 16]]) { const a = g(s0), e = g(e0), w = g(w0); if (a && e) segs.push([a, e]); if (e && w) segs.push([e, w]) }
    const dist = (q: P, [a, b]: [P, P]) => { const dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy || 1; const t = Math.max(0, Math.min(1, ((q.x - a.x) * dx + (q.y - a.y) * dy) / l2)); return Math.hypot(q.x - (a.x + dx * t), q.y - (a.y + dy * t)) }
    let q = p
    for (let i = 0; i < 12 && segs.some((sg) => dist(q, sg) < torso * 0.17); i++) q = post(q, torso * 0.04)
    return q
  }
  switch (id) {
    case 'lats': return clearArm(view === 'side' ? post(L(sh, hp, 0.38), torso * 0.14) : trunkSide(0.38, 0.12)) // side of the torso, below the armpit, between shoulder and hip)
    case 'teres_major': return clearArm(view === 'side' ? post(L(sh, hp, 0.2), torso * 0.1) : trunkSide(0.2, 0.1)) // just below the armpit
    case 'serratus': return view === 'side' ? L(sh, hp, 0.42) : trunkSide(0.42, 0.04)
    case 'obliques': return view === 'side' ? L(sh, hp, 0.68) : trunkSide(0.68, 0.08)
    case 'traps_upper': { const s = shoulderJoint(); return s ? { x: (s.x + sh.x) / 2, y: sh.y - torso * 0.06 + (s.y - sh.y) * 0.5 } : null }
    case 'traps_mid': return clearArm(post(L(sh, hp, 0.22), torso * 0.08))
    case 'rhomboids': return clearArm(post(L(sh, hp, 0.27), torso * 0.08))
    case 'infraspinatus': if (view === 'side') return clearArm(post(L(sh, hp, 0.16), torso * 0.1)); { const s = shoulderJoint(); return s ? { x: s.x + (sh.x - s.x) * 0.35, y: s.y + torso * 0.14 } : null }
    case 'erectors': return clearArm(post(L(sh, hp, 0.66), torso * 0.12))
    case 'rectus_abdominis': return ant(L(sh, hp, 0.66), torso * 0.1)
    case 'pec_major': if (view === 'side') return ant(L(sh, hp, 0.18), torso * 0.1); { const s = shoulderJoint(); return s ? { x: s.x + (sh.x - s.x) * 0.45, y: s.y + torso * 0.16 } : null }
    case 'delt_ant': case 'delt_lat': case 'delt_post': { const s = shoulderJoint(); return s ? { x: s.x + (s.x - sh.x) * 0.06, y: s.y + torso * 0.03 } : null }
    case 'biceps': return limb(11, 13, 0.5, 0.12, 'ant')
    case 'brachialis': return limb(11, 13, 0.72, 0.1, 'ant')
    case 'triceps': return limb(11, 13, 0.5, 0.12, 'post')
    case 'forearm_flexors': return limb(13, 15, 0.45, 0.08, 'ant')
    case 'forearm_extensors': return limb(13, 15, 0.45, 0.08, 'post')
    case 'glute_max': { const s = legs(); const h = g(23 + s); return h ? lpost({ x: h.x, y: h.y + torso * 0.06 }, torso * 0.1) : null }
    case 'glute_med': { const s = legs(); const h = g(23 + s); return h ? lpost({ x: h.x, y: h.y - torso * 0.03 }, torso * 0.07) : null }
    case 'hamstrings': return leg(23, 25, 0.45, 0.11, 'post')
    case 'rectus_femoris': return leg(23, 25, 0.5, 0.14, 'ant')
    case 'vastus_lateralis': return leg(23, 25, 0.55, 0.1, view === 'side' ? 'ant' : 'out')
    case 'vastus_medialis': return leg(23, 25, 0.7, 0.1, view === 'side' ? 'ant' : 'in')
    case 'adductors': return leg(23, 25, 0.35, 0.1, 'in')
    case 'gastrocnemius': return leg(25, 27, 0.3, 0.1, 'post')
    case 'soleus': return leg(25, 27, 0.6, 0.08, 'post')
    case 'tibialis': return leg(25, 27, 0.5, 0.12, 'ant')
  }
  return null
}

/**
 * HD vertical Biomechanics Breakdown poster renderer (1080 px wide, dark/gold/cyan D31 aesthetic).
 * Exports a crisp PNG matching the multi-slide biomechanics poster layout (overview, muscle activation %,
 * anchor/vector/stability, form & faults, programming table, progression, verdict, disclaimer + D31 logo).
 */
import type { FormV2Analysis, RoleV2 } from '../../supabase/functions/_shared/formV2.ts'
import { VC_COLORS } from './visualCoach'
import { drawWatermark } from './watermark'

const FONT_H = "Oswald, 'Arial Narrow', 'Noto Sans Devanagari', 'Noto Sans Gujarati', sans-serif"
const FONT_B = "'Inter', 'Noto Sans Devanagari', 'Noto Sans Gujarati', system-ui, sans-serif"
const FONT_M = "'JetBrains Mono', ui-monospace, monospace"

export type BreakdownPosterInput = {
  title: string
  summary: string
  phase: string
  confidence: string
  mechanics: string
  anchor: string
  forceVector: string
  stability: string
  muscles: { role: RoleV2; name: string; load: number; level: string }[]
  good: string[]
  faults: { severity: 'major' | 'minor'; issue: string; fix: string }[]
  programming: { strength: string; hypertrophy: string; endurance: string }
  progression: { easier: string; harder: string }
  verdict: string
  disclaimer: string
  labels: {
    header: string
    muscles: string
    mechanics: string
    anchor: string
    vector: string
    stability: string
    faults: string
    good: string
    fix: string
    program: string
    strength: string
    hypertrophy: string
    endurance: string
    easier: string
    harder: string
    verdict: string
  }
  composite?: HTMLCanvasElement | null
  v2?: FormV2Analysis
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const words = (text || '').trim().split(/\s+/).filter(Boolean)
  if (!words.length) return []
  const out: string[] = []
  let cur = words[0]
  for (let i = 1; i < words.length; i++) {
    const nxt = cur + ' ' + words[i]
    if (ctx.measureText(nxt).width > maxW) { out.push(cur); cur = words[i] } else cur = nxt
  }
  out.push(cur)
  return out
}

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath()
}

export function renderBreakdownPoster(inp: BreakdownPosterInput): HTMLCanvasElement {
  const W = 1080
  const pad = 48
  const cw = W - pad * 2
  // Measure height on a scratch context first so nothing is ever clipped
  const meas = document.createElement('canvas').getContext('2d')!
  const lineH = 30
  let y = pad + 115
  if (inp.composite) {
    const ratio = inp.composite.height / Math.max(1, inp.composite.width)
    y += Math.min(760, Math.round(cw * ratio)) + 32
  }
  const blockH = (txt: string, maxW = cw - 40) => {
    meas.font = '500 22px ' + FONT_B
    return Math.max(1, wrap(meas, txt, maxW).length) * lineH
  }
  // Section 01: Muscle activation
  const mCount = Math.min(9, inp.muscles.length)
  y += 66 + mCount * 46 + 34
  // Section 02: Mechanics + Anchor + Force Vector + Stability
  y += 66 + blockH(inp.mechanics) + blockH(inp.anchor) + blockH(inp.forceVector) + blockH(inp.stability) + 170
  // Section 03: Form & Faults
  let fH = 66 + 24
  for (const g of inp.good.slice(0, 3)) fH += blockH('• ' + g) + 8
  for (const f of inp.faults.slice(0, 3)) fH += blockH('• ' + f.issue) + blockH(inp.labels.fix + ': ' + f.fix) + 18
  y += Math.max(130, fH) + 30
  // Section 04: Programming & Progression
  y += 66 + blockH(inp.programming.strength, cw - 240) + blockH(inp.programming.hypertrophy, cw - 240) + blockH(inp.programming.endurance, cw - 240) + blockH(inp.progression.easier) + blockH(inp.progression.harder) + 210
  // Section 05: Verdict + footer
  y += 70 + blockH(inp.verdict || inp.summary) + 120

  const H = Math.max(1500, Math.min(3600, y))
  const c = document.createElement('canvas')
  c.width = W; c.height = H
  const ctx = c.getContext('2d')!

  // Dark obsidian background + subtle radial glow
  ctx.fillStyle = '#06080d'
  ctx.fillRect(0, 0, W, H)
  const bg = ctx.createRadialGradient(W * 0.5, 0, 40, W * 0.5, 0, W * 0.85)
  bg.addColorStop(0, 'rgba(34,211,238,0.12)'); bg.addColorStop(1, 'rgba(6,8,13,0)')
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, 620)

  let cy = pad
  // Header
  ctx.fillStyle = '#22d3ee'; ctx.font = '700 18px ' + FONT_M; ctx.textAlign = 'left'; ctx.textBaseline = 'top'
  ctx.fillText('D31.UNIVERSE // ' + inp.labels.header.toUpperCase(), pad, cy)
  cy += 30
  ctx.fillStyle = '#ffffff'; ctx.font = '700 46px ' + FONT_H
  ctx.fillText((inp.title || 'BIOMECHANICS').toUpperCase().slice(0, 44), pad, cy)
  cy += 56
  ctx.fillStyle = '#94a3b8'; ctx.font = '500 20px ' + FONT_B
  ctx.fillText((inp.phase ? inp.phase + ' · ' : '') + inp.confidence, pad, cy)
  cy += 34

  // Composite thumbnail
  if (inp.composite) {
    const ratio = inp.composite.height / Math.max(1, inp.composite.width)
    const th = Math.min(760, Math.round(cw * ratio))
    const tw = Math.min(cw, Math.round(th / Math.max(0.2, ratio)))
    const tx = Math.round((W - tw) / 2)
    ctx.save()
    rr(ctx, tx, cy, tw, th, 18); ctx.clip()
    ctx.drawImage(inp.composite, tx, cy, tw, th)
    ctx.restore()
    ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 2
    rr(ctx, tx, cy, tw, th, 18); ctx.stroke()
    cy += th + 28
  }

  const drawCard = (num: string, heading: string, contentH: number, drawBody: (bx: number, by: number, bw: number) => void) => {
    rr(ctx, pad, cy, cw, contentH, 18)
    ctx.fillStyle = 'rgba(13,18,28,0.92)'; ctx.fill()
    ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 1.5; ctx.stroke()
    // cyan corner accent
    ctx.fillStyle = '#22d3ee'; ctx.fillRect(pad, cy + 16, 4, 24)
    ctx.font = '700 18px ' + FONT_M; ctx.fillStyle = '#f7c548'; ctx.fillText(num, pad + 20, cy + 18)
    ctx.fillStyle = '#ffffff'; ctx.fillText(heading.toUpperCase(), pad + 60, cy + 18)
    drawBody(pad + 20, cy + 54, cw - 40)
    cy += contentH + 22
  }

  // 01 Muscle Activation
  const ms = inp.muscles.slice(0, 9)
  drawCard('01', inp.labels.muscles, 66 + Math.max(1, ms.length) * 44, (bx, by, bw) => {
    let my = by
    for (const m of ms) {
      const col = VC_COLORS[m.role]
      ctx.font = '600 20px ' + FONT_B; ctx.fillStyle = '#f8fafc'; ctx.textAlign = 'left'
      ctx.fillText(m.name.slice(0, 26), bx, my)
      ctx.font = '700 18px ' + FONT_M; ctx.fillStyle = col; ctx.textAlign = 'right'
      ctx.fillText(m.load + '% · ' + m.level.toUpperCase(), bx + bw, my + 2)
      ctx.textAlign = 'left'
      // bar
      rr(ctx, bx, my + 26, bw, 8, 4); ctx.fillStyle = 'rgba(255,255,255,0.1)'; ctx.fill()
      rr(ctx, bx, my + 26, Math.max(8, Math.round((bw * m.load) / 100)), 8, 4); ctx.fillStyle = col; ctx.fill()
      my += 44
    }
  })

  // 02 Mechanics, Anchor, Force Vector, Stability
  const mRows: [string, string, string][] = [
    [inp.labels.mechanics, inp.mechanics, '#e2e8f0'],
    [inp.labels.anchor, inp.anchor, '#22d3ee'],
    [inp.labels.vector, '→ ' + inp.forceVector, '#f7c548'],
    [inp.labels.stability, inp.stability, '#34d399'],
  ]
  ctx.font = '500 21px ' + FONT_B
  const mCardH = 62 + mRows.reduce((n, [, v]) => n + 26 + Math.max(1, wrap(ctx, v, cw - 40).length) * 28 + 14, 0)
  drawCard('02', inp.labels.mechanics, mCardH, (bx, by, bw) => {
    let ry = by
    for (const [k, v, col] of mRows) {
      ctx.font = '700 15px ' + FONT_M; ctx.fillStyle = col; ctx.fillText(k.toUpperCase(), bx, ry)
      ry += 22
      ctx.font = '500 21px ' + FONT_B; ctx.fillStyle = '#f1f5f9'
      for (const ln of wrap(ctx, v, bw)) { ctx.fillText(ln, bx, ry); ry += 28 }
      ry += 12
    }
  })

  // 03 Form & Faults
  ctx.font = '500 20px ' + FONT_B
  let fCardH = 64
  for (const g of inp.good.slice(0, 3)) fCardH += Math.max(1, wrap(ctx, '✓ ' + g, cw - 40).length) * 28 + 8
  for (const f of inp.faults.slice(0, 3)) fCardH += Math.max(1, wrap(ctx, '⚠ ' + f.issue, cw - 40).length) * 28 + Math.max(1, wrap(ctx, inp.labels.fix + ': ' + f.fix, cw - 40).length) * 28 + 14
  drawCard('03', inp.labels.faults, Math.max(120, fCardH), (bx, by, bw) => {
    let ry = by
    ctx.font = '500 20px ' + FONT_B
    for (const g of inp.good.slice(0, 3)) {
      ctx.fillStyle = '#34d399'
      for (const ln of wrap(ctx, '✓ ' + g, bw)) { ctx.fillText(ln, bx, ry); ry += 28 }
      ry += 6
    }
    for (const f of inp.faults.slice(0, 3)) {
      ctx.fillStyle = f.severity === 'major' ? '#f87171' : '#f7c548'
      for (const ln of wrap(ctx, '⚠ ' + f.issue, bw)) { ctx.fillText(ln, bx, ry); ry += 28 }
      ctx.fillStyle = '#22d3ee'
      for (const ln of wrap(ctx, inp.labels.fix + ': ' + f.fix, bw)) { ctx.fillText(ln, bx, ry); ry += 28 }
      ry += 10
    }
  })

  // 04 Programming & Progression
  const pRows: [string, string][] = [
    [inp.labels.strength, inp.programming.strength],
    [inp.labels.hypertrophy, inp.programming.hypertrophy],
    [inp.labels.endurance, inp.programming.endurance],
  ]
  ctx.font = '500 20px ' + FONT_B
  let pCardH = 68 + pRows.reduce((n, [, v]) => n + Math.max(1, wrap(ctx, v, cw - 230).length) * 28 + 16, 0)
  pCardH += Math.max(1, wrap(ctx, inp.progression.easier, cw - 40).length) * 28 + Math.max(1, wrap(ctx, inp.progression.harder, cw - 40).length) * 28 + 80
  drawCard('04', inp.labels.program, pCardH, (bx, by, bw) => {
    let ry = by
    for (const [k, v] of pRows) {
      ctx.font = '700 16px ' + FONT_M; ctx.fillStyle = '#f7c548'; ctx.fillText(k.toUpperCase(), bx, ry + 3)
      ctx.font = '500 20px ' + FONT_B; ctx.fillStyle = '#f1f5f9'
      const ls = wrap(ctx, v, bw - 190)
      ls.forEach((ln, i) => ctx.fillText(ln, bx + 190, ry + i * 28))
      ry += Math.max(1, ls.length) * 28 + 14
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.1)'; ctx.beginPath(); ctx.moveTo(bx, ry); ctx.lineTo(bx + bw, ry); ctx.stroke()
    ry += 14
    ctx.font = '700 15px ' + FONT_M; ctx.fillStyle = '#34d399'; ctx.fillText(inp.labels.easier.toUpperCase(), bx, ry)
    ry += 22
    ctx.font = '500 20px ' + FONT_B; ctx.fillStyle = '#e2e8f0'
    for (const ln of wrap(ctx, inp.progression.easier, bw)) { ctx.fillText(ln, bx, ry); ry += 28 }
    ry += 10
    ctx.font = '700 15px ' + FONT_M; ctx.fillStyle = '#ff3b30'; ctx.fillText(inp.labels.harder.toUpperCase(), bx, ry)
    ry += 22
    ctx.font = '500 20px ' + FONT_B; ctx.fillStyle = '#e2e8f0'
    for (const ln of wrap(ctx, inp.progression.harder, bw)) { ctx.fillText(ln, bx, ry); ry += 28 }
  })

  // 05 Verdict
  ctx.font = '600 22px ' + FONT_B
  const vLines = wrap(ctx, inp.verdict || inp.summary, cw - 40)
  const vH = 68 + Math.max(1, vLines.length) * 30
  if (cy + vH + 80 < H) {
    rr(ctx, pad, cy, cw, vH, 18)
    ctx.fillStyle = 'rgba(247,197,72,0.1)'; ctx.fill()
    ctx.strokeStyle = 'rgba(247,197,72,0.45)'; ctx.lineWidth = 1.5; ctx.stroke()
    ctx.font = '700 16px ' + FONT_M; ctx.fillStyle = '#f7c548'; ctx.fillText(inp.labels.verdict.toUpperCase(), pad + 20, cy + 18)
    ctx.font = '600 22px ' + FONT_B; ctx.fillStyle = '#ffffff'
    vLines.forEach((ln, i) => ctx.fillText(ln, pad + 20, cy + 48 + i * 30))
  }

  // Footer disclaimer + D31 watermark
  ctx.font = '500 16px ' + FONT_M; ctx.fillStyle = '#94a3b8'; ctx.textAlign = 'left'
  ctx.fillText(inp.disclaimer, pad, H - 46)
  drawWatermark(ctx, W, H)
  return c
}

// D31 QA smoke — headless mobile (412×915) crawl + real-typing checks. Run before EVERY deploy:
//   BASE=http://127.0.0.1:4173/d31-universe-pro/ node scripts/qa/smoke.mjs          (local build)
//   BASE=https://chavdadarshh-a11y.github.io/d31-universe-pro/beta/ node scripts/qa/smoke.mjs   (beta)
// Env: OUT (screenshots dir), PW (path to playwright-core index.mjs), CHROME (browser path), FEED (posts.json URL).
// Exit code 1 when anything fails. Checks:
//  • every route: no page errors / console errors, no ₹ prices, no "lifetime" (except the approved "First 131 members – lifetime discount"), no horizontal overflow, no broken <img>
//  • height / weight / age: real typing (25, 175, 80), backspace, no revert after 2 s, reload keeps values,
//    −/+ buttons, kg↔lb and cm↔in toggles round-trip without drift, corrupted saved values repaired
//  • posts: Today cascade 1/N = lowest number, strictly ascending; detail ‹ › goes 501 → 502 → 503, no wrap at the ends;
//    tab counts equal rows; PDF covers load in EN / HI / GU
//  • HTTP: every PDF cover thumbnail and the knowledge feed answer 200
//  • guest-first habit loop: a brand-new visitor lands on Today with no login / setup wall; Train, Library,
//    Analyze, Progress open as guest; 10–15 min plan; Mark done → confirm → streak 1 (real), survives reload;
//    soft login sheet (dismissible, "coming soon" without Supabase); share card canvas renders; newest post
//    card = highest post number; reminder row honest note; install prompt after 3 visits (Android event +
//    iPhone steps), "not now" hides it; EN / HI / GU have no raw string keys on Today
import fs from 'node:fs'
const PW = process.env.PW || '/workspace/build/pw/node_modules/playwright-core/index.mjs'
const { chromium } = await import(PW).catch(() => import('playwright-core')).catch(() => import('playwright'))
const BASE = (process.env.BASE || 'http://127.0.0.1:4173/d31-universe-pro/').replace(/\/?$/, '/')
const OUT = process.env.OUT || '/tmp/d31-qa'
const CHROME = process.env.CHROME || (fs.existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined)
fs.mkdirSync(OUT, { recursive: true })
const up = await fetch(BASE).then((r) => r.status).catch((e) => String(e))
if (up !== 200) { console.log(`FAIL ${BASE} is not reachable (${up}) — start the server first`); process.exit(1) }

const res = []
const ok = (n, c, x = '') => { res.push({ n, c: !!c, x }); console.log(`${c ? 'PASS' : 'FAIL'} ${n}${x ? ' — ' + x : ''}`) }
const BENIGN = /favicon|ERR_INTERNET_DISCONNECTED|net::ERR|Failed to load resource|supabase|googletagmanager|gsi\/client|accounts\.google|WebGL|GL_|gpu|pdf\.worker|Warning: TT:|MediaPipe|wasm|cdn\.jsdelivr|fonts\.g|chrome-extension|goatcounter|getUserMedia|Permission|NotAllowedError|NotFoundError|Requested device/i
const tid = (p, id) => p.locator(`[data-testid="${id}"]`)
const go = async (p, h, ms = 1500) => { await p.evaluate((h) => { location.hash = h }, h); await p.waitForTimeout(ms) }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const ROUTES = ['#/home', '#/train', '#/analyze', '#/analyze/moments', '#/analyze/ask', '#/analyze/search', '#/library', '#/library?tab=shoot',
  '#/library/pull-up', '#/library/deadlift', '#/library/pec-deck', '#/library/face-pull', '#/library/barbell-row', '#/library/battle-ropes',
  '#/library/seated-cable-row', '#/library/dumbbell-bench-press', '#/library/hanging-knee-raise', '#/knowledge', '#/membership', '#/stats',
  '#/player', '#/progress', '#/profile', '#/settings', '#/fuel', '#/train/run', '#/train/game', '#/train/builder', '#/train/program/foundation',
  '#/downloads', '#/referral', '#/legal/privacy', '#/legal/terms', '#/knowledge/507', '#/knowledge/501']
const ROUTES_I18N = ['#/home', '#/train', '#/analyze', '#/library', '#/knowledge/507', '#/progress', '#/profile', '#/membership']

const PROFILE_BAD = { name: 'QA', goal: 'muscle', level: 'beginner', equipment: ['none'], sex: 'male', age: 90, heightCm: 120, weightKg: 30, activity: 1.375 }
const seed = (profile = PROFILE_BAD, unit = 'kg', len = 'cm', lang = 'en') => {
  return ({ profile, unit, len, lang }) => {
    if (sessionStorage.getItem('qa-seeded')) return
    sessionStorage.setItem('qa-seeded', '1')
    localStorage.setItem('d31-settings', JSON.stringify({ state: { theme: 'night', sound: false, weightUnit: unit, lengthUnit: len }, version: 1 }))
    localStorage.setItem('d31-pro-v1', JSON.stringify({ state: { onboarded: true, lang, profile }, version: 5 }))
  }
}
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--disable-dev-shm-usage'] })
const newPage = async (init, opts = {}) => {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block',
    userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36' })
  // Daily limits (config/limits.ts) are lifted ONLY for automated browsers that set this flag, so QA flows that open many
  // clips / scans don't hit Free caps. The "daily limits" block below passes { real: true } and tests the real caps.
  if (!opts.real) await ctx.addInitScript(() => { try { localStorage.setItem('d31-limits-bypass', '1') } catch { /* ignore */ } })
  if (init) await ctx.addInitScript(init.fn, init.arg)
  const p = await ctx.newPage()
  p.errs = []
  p.on('pageerror', (e) => p.errs.push('pageerror: ' + String(e).slice(0, 200)))
  p.on('console', (m) => { if (m.type() === 'error' && !BENIGN.test(m.text())) p.errs.push('console: ' + m.text().slice(0, 200)) })
  return { ctx, p }
}
const store = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('d31-pro-v1') || '{}').state?.profile)

// ── 1. route crawl ─────────────────────────────────────────────
{
  const { ctx, p } = await newPage({ fn: seed(), arg: { profile: { ...PROFILE_BAD, age: 30, heightCm: 175, weightKg: 80 }, unit: 'kg', len: 'cm', lang: 'en' } })
  await p.goto(BASE + '#/home', { waitUntil: 'networkidle', timeout: 45000 }).catch(() => {})
  await p.waitForTimeout(1500)
  const crawl = [...ROUTES.map((r) => ['en', r]), ...['hi', 'gu'].flatMap((l) => ROUTES_I18N.map((r) => [l, r]))]
  for (const [lang, r] of crawl) {
    if (lang !== 'en') await p.evaluate((l) => { const k = 'd31-pro-v1'; const s = JSON.parse(localStorage.getItem(k)); if (s.state.lang !== l) { s.state.lang = l; localStorage.setItem(k, JSON.stringify(s)); location.reload() } }, lang).catch(() => {})
    if (lang !== 'en') await p.waitForTimeout(800)
    p.errs.length = 0
    await go(p, r, 1800)
    const d = await p.evaluate(() => {
      const t = document.body.innerText
      const imgs = [...document.querySelectorAll('img')].filter((i) => i.complete && i.loading !== 'lazy' && i.getBoundingClientRect().width > 0 && i.naturalWidth === 0 && (i.currentSrc || i.src)).map((i) => (i.currentSrc || i.src).slice(0, 90))
      const clipped = [...document.querySelectorAll('input')].filter((i) => i.offsetParent && i.type !== 'range' && i.type !== 'checkbox' && i.value && i.scrollWidth > i.clientWidth + 1 && !i.matches('[type=search],[type=email],[type=text]:not([inputmode])')).map((i) => i.getAttribute('aria-label') || i.name || 'input')
      const nf = !!document.querySelector('[data-testid="not-found"]')
      return { clipped, nf, rupee: /₹|Rs\.?\s*\d|INR\s*\d/.test(t), life: /lifetime/i.test(t.replace(/First 131 members – lifetime discount/g, '')), over: document.documentElement.scrollWidth - window.innerWidth, imgs }
    })
    const bad = [d.clipped.length && `clipped number field ${d.clipped.join(',')}`, d.nf && 'NotFound screen', d.rupee && '₹ visible', d.life && '"lifetime"', d.over > 2 && `horizontal overflow ${d.over}px`, d.imgs.length && `broken img ${d.imgs.join(', ')}`, ...p.errs].filter(Boolean)
    ok(`route ${lang} ${r}`, bad.length === 0, bad.join(' | '))
  }
  await ctx.close()
}

// ── 2. height / weight / age — real typing ─────────────────────
const openBody = async (p) => {
  await go(p, '#/profile', 1500)
  await tid(p, 'edit-profile').click()
  await p.waitForTimeout(600)
  for (let i = 0; i < 3; i++) { await tid(p, 'ob-next').last().click(); await p.waitForTimeout(350) }
  await tid(p, 'ob-age').waitFor({ timeout: 5000 })
}
const val = (p, id) => tid(p, id).locator('input').inputValue()
const typeInto = async (p, id, txt) => { const i = tid(p, id).locator('input'); await i.tap(); await p.waitForTimeout(150); await i.press('Control+a'); await i.press('Backspace'); await p.keyboard.type(txt, { delay: 120 }) }
{
  const { ctx, p } = await newPage({ fn: seed(), arg: { profile: PROFILE_BAD, unit: 'kg', len: 'cm', lang: 'en' } })
  await p.goto(BASE + '#/home', { waitUntil: 'networkidle', timeout: 45000 }).catch(() => {})
  await p.waitForTimeout(1200)
  const rep = await store(p)
  ok('corrupted saved body values (90 / 120 / 30) repaired on load', rep?.age === 25 && rep?.heightCm === 172 && rep?.weightKg === 70, JSON.stringify(rep && { age: rep.age, h: rep.heightCm, w: rep.weightKg }))
  await openBody(p)
  // focus must not change the value
  const h0 = await val(p, 'ob-height'); await tid(p, 'ob-height').locator('input').tap(); await p.waitForTimeout(700)
  ok('tapping height does not change it', (await val(p, 'ob-height')) === h0, `${h0} → ${await val(p, 'ob-height')}`)
  await typeInto(p, 'ob-age', '25'); const a1 = await val(p, 'ob-age')
  await typeInto(p, 'ob-height', '175'); const h1 = await val(p, 'ob-height')
  await typeInto(p, 'ob-weight', '80'); const w1 = await val(p, 'ob-weight')
  ok('typing 25 / 175 / 80 shows exactly what was typed', a1 === '25' && h1 === '175' && w1 === '80', `${a1} / ${h1} / ${w1}`)
  await p.waitForTimeout(2000)
  ok('no auto-revert after 2 s while focused', (await val(p, 'ob-weight')) === '80', await val(p, 'ob-weight'))
  // backspace then retype
  const wi = tid(p, 'ob-weight').locator('input'); await wi.press('End'); await wi.press('Backspace')
  ok('backspace leaves "8" (no jump to min)', (await val(p, 'ob-weight')) === '8', await val(p, 'ob-weight'))
  await p.keyboard.type('2.5', { delay: 120 })
  ok('decimal typing works (82.5)', (await val(p, 'ob-weight')) === '82.5', await val(p, 'ob-weight'))
  await p.locator('h1,h2,.label').first().tap().catch(() => {}); await tid(p, 'ob-age').locator('input').blur(); await p.waitForTimeout(400)
  // out-of-range typed value is clamped only on blur
  await typeInto(p, 'ob-height', '300'); ok('while typing 300 the field shows 300', (await val(p, 'ob-height')) === '300')
  await tid(p, 'ob-height').locator('input').press('Enter'); await p.waitForTimeout(300)
  ok('out of range clamps on Enter/blur to 250', (await val(p, 'ob-height')) === '250', await val(p, 'ob-height'))
  await typeInto(p, 'ob-height', '175'); await tid(p, 'ob-height').locator('input').press('Enter')
  // − / +
  await tid(p, 'ob-weight').getByLabel('Increase').tap(); await p.waitForTimeout(200)
  ok('+ adds 0.5 kg (83)', (await val(p, 'ob-weight')) === '83', await val(p, 'ob-weight'))
  await tid(p, 'ob-weight').getByLabel('Decrease').tap(); await p.waitForTimeout(200)
  ok('− subtracts 0.5 kg (82.5)', (await val(p, 'ob-weight')) === '82.5', await val(p, 'ob-weight'))
  const clip = await p.evaluate(() => ['ob-age', 'ob-height', 'ob-weight'].map((id) => { const i = document.querySelector(`[data-testid="${id}"] input`); return i && i.scrollWidth > i.clientWidth + 1 ? id : null }).filter(Boolean))
  ok('body inputs are wide enough (no clipped digits)', clip.length === 0, clip.join(','))
  await p.screenshot({ path: `${OUT}/body-typed.png` })
  const s1 = await store(p)
  ok('store keeps metric 25 y / 175 cm / 82.5 kg', s1.age === 25 && s1.heightCm === 175 && s1.weightKg === 82.5, JSON.stringify({ a: s1.age, h: s1.heightCm, w: s1.weightKg }))
  // finish + reload
  await tid(p, 'ob-next').last().click(); await p.waitForTimeout(800)
  await p.reload({ waitUntil: 'networkidle' }).catch(() => {}); await p.waitForTimeout(1200)
  const s2 = await store(p)
  ok('values survive reload (no reset, no 230)', s2.age === 25 && s2.heightCm === 175 && s2.weightKg === 82.5, JSON.stringify({ a: s2.age, h: s2.heightCm, w: s2.weightKg }))
  // unit toggles: display converts, stored value never changes
  for (let i = 0; i < 4; i++) {
    await p.evaluate((u) => { const k = 'd31-settings'; const s = JSON.parse(localStorage.getItem(k) || '{"state":{}}'); s.state.weightUnit = u; s.state.lengthUnit = u === 'lb' ? 'in' : 'cm'; localStorage.setItem(k, JSON.stringify(s)) }, i % 2 ? 'kg' : 'lb')
    await p.reload({ waitUntil: 'networkidle' }).catch(() => {}); await p.waitForTimeout(900)
  }
  await p.evaluate(() => { const k = 'd31-settings'; const s = JSON.parse(localStorage.getItem(k)); s.state.weightUnit = 'lb'; s.state.lengthUnit = 'in'; localStorage.setItem(k, JSON.stringify(s)) })
  await p.reload({ waitUntil: 'networkidle' }).catch(() => {}); await p.waitForTimeout(900)
  await openBody(p)
  ok('lb / in display: 181.9 lb, 68.9 in', (await val(p, 'ob-weight')) === '181.9' && (await val(p, 'ob-height')) === '68.9', `${await val(p, 'ob-weight')} lb / ${await val(p, 'ob-height')} in`)
  await p.screenshot({ path: `${OUT}/body-lb.png` })
  const s3 = await store(p)
  ok('unit toggles ×5 never change stored kg / cm', s3.weightKg === 82.5 && s3.heightCm === 175, JSON.stringify({ h: s3.heightCm, w: s3.weightKg }))
  await typeInto(p, 'ob-weight', '176'); await tid(p, 'ob-weight').locator('input').press('Enter'); await p.waitForTimeout(300)
  ok('typing 176 lb keeps showing 176 (no drift)', (await val(p, 'ob-weight')) === '176', await val(p, 'ob-weight'))
  // Progress → Body → add measurement (lb mode): typing 180 lb saves 81.65 kg and shows 180 lb
  await go(p, '#/progress', 1500)
  await tid(p, 'tab-body').click(); await p.waitForTimeout(400)
  await p.getByRole('button', { name: /add measurement/i }).first().click(); await p.waitForTimeout(600)
  await typeInto(p, 'm-weightKg', '180'); await tid(p, 'm-weightKg').locator('input').press('Enter'); await p.waitForTimeout(200)
  ok('measurement weight field keeps 180 (lb)', (await val(p, 'm-weightKg')) === '180', await val(p, 'm-weightKg'))
  await p.getByRole('button', { name: /^save$/i }).last().click(); await p.waitForTimeout(600)
  const ms = await p.evaluate(() => JSON.parse(localStorage.getItem('d31-pro-v1')).state)
  const last = ms.measurements?.[ms.measurements.length - 1]
  ok('measurement saved in kg (81.6–81.7) and profile weight follows', last && Math.abs(last.weightKg - 81.65) < 0.05 && Math.abs(ms.profile.weightKg - 81.65) < 0.05, JSON.stringify({ m: last?.weightKg, p: ms.profile.weightKg }))
  ok('page errors: 0', p.errs.length === 0, p.errs.join(' | '))
  await ctx.close()
}

// ── 3. posts: order, next/prev, tab counts, PDF covers ─────────
const FEED = process.env.FEED || 'https://chavdadarshh-a11y.github.io/d31-universe-pro/knowledge/posts.json'
const feed = await fetch(FEED).then((r) => { ok(`feed ${FEED} → ${r.status}`, r.ok); return r.json() }).catch(() => ({ posts: [] }))
// the app shows the feed through the Instagram overlay (src/config/igPosts.ts: #501–#509 first, clashing Drive folders renumbered, 511/599 merged)
const { applyIgOverlay } = await import('../../src/lib/igOverlay.ts')
const { sortPosts } = await import('../../src/lib/postOrder.ts')
const shown = sortPosts(applyIgOverlay(feed.posts).filter((x) => !x.empty))
const vis = shown.map((x) => x.number)
ok('posts: no duplicate numbers; Instagram #501–#509 come first, then every Drive post', new Set(vis).size === vis.length && vis.slice(0, 9).join() === '501,502,503,504,505,506,507,508,509' && vis.slice(9).every((n) => n > 509), vis.slice(0, 12).join(','))
ok('posts: Drive 511 and 599 are merged into #507 / #508 (shown once); clashing Drive folders are #544–#547', !vis.includes(511) && !vis.includes(599) && [544, 545, 546, 547].every((n) => vis.includes(n)))
{
  const { ctx, p } = await newPage({ fn: seed(), arg: { profile: { ...PROFILE_BAD, age: 30, heightCm: 175, weightKg: 80 }, unit: 'kg', len: 'cm', lang: 'en' } })
  await p.emulateMedia({ reducedMotion: 'no-preference' })
  await p.goto(BASE + '#/home', { waitUntil: 'domcontentloaded', timeout: 45000 }).catch(() => {})
  await tid(p, 'ks-current').waitFor({ state: 'attached', timeout: 20000 }).catch(() => {})
  const first = await p.evaluate(() => { const s = document.querySelector('[data-testid="ks-current"]'); return s ? +(s.textContent.match(/#(\d+)/) || [])[1] : null })
  await p.waitForTimeout(1200)
  const cur = async () => p.evaluate(() => { const s = document.querySelector('[data-testid="ks-current"]'); return s ? +(s.textContent.match(/#(\d+)/) || [])[1] : null })
  const seen = []
  if (await tid(p, 'ks-current').count()) {
    // pause autoplay by interacting, then walk with the ▼ (next) arrow
    await p.locator('.pc-arrow').first().click(); await p.waitForTimeout(1700) // ▲ once: pauses autoplay
    await p.locator('.pc-arrow').last().click(); await p.waitForTimeout(1700)
    seen.push(await cur())
    for (let i = 1; i < Math.min(vis.length, 12); i++) { await p.locator('.pc-arrow').last().click(); await p.waitForTimeout(1700); seen.push(await cur()) }
  }
  const asc = seen.every((n, i) => i === 0 || vis.indexOf(n) === vis.indexOf(seen[i - 1]) + 1)
  ok('Today cascade: first card on open = lowest post number', first === vis[0], `first #${first}, expected #${vis[0]}`)
  ok('Today cascade: ▼ goes to the very next number each time', asc && seen.length > 1, seen.join(' → '))
  await p.screenshot({ path: `${OUT}/today-cascade.png` })
  // detail next / prev
  await go(p, `#/knowledge/${vis[0]}`, 2500)
  ok(`#${vis[0]}: no "previous" at the first post`, (await tid(p, 'kpost-prev').count()) === 0)
  const chain = [vis[0]]
  for (let i = 0; i < 3 && (await tid(p, 'kpost-next').count()); i++) {
    await tid(p, 'kpost-next').click(); await p.waitForTimeout(1800)
    chain.push(+(await p.evaluate(() => location.hash.match(/(\d+)$/)?.[1])))
  }
  ok('detail ›: 501 → 502 → 503 → 504', chain.join(',') === vis.slice(0, chain.length).join(','), chain.join(' → '))
  await p.evaluate(() => document.querySelector('[data-testid="kpost-nav"]')?.scrollIntoView({ block: 'center' })); await p.waitForTimeout(600); await p.screenshot({ path: `${OUT}/post-next-prev.png` })
  await tid(p, 'kpost-prev').click(); await p.waitForTimeout(1500)
  ok('detail ‹ goes back one', (await p.evaluate(() => location.hash)).endsWith(`/${chain[chain.length - 2]}`), await p.evaluate(() => location.hash))
  await go(p, `#/knowledge/${vis[vis.length - 1]}`, 2000)
  ok(`last post #${vis[vis.length - 1]}: no "next" (no wrap-around)`, (await tid(p, 'kpost-next').count()) === 0)
  // every visible post × 3 languages: tab counts = rows, PDF covers load
  const sample = process.env.QUICK ? [...new Set([vis[0], vis[1], vis[2], 507, vis[vis.length - 1]])] : vis
  for (const n of sample) {
    await go(p, `#/knowledge/${n}`, 1600)
    if (await tid(p, 'kpost-soon').count()) continue
    for (const l of ['en', 'hi', 'gu']) {
      await tid(p, `k-lang-${l}`).click().catch(() => {}); await p.waitForTimeout(300)
      for (const tab of ['videos', 'pdfs', 'photos']) {
        const lbl = await tid(p, `tab-${tab}`).innerText().catch(() => '')
        const want = +(lbl.match(/(\d+)\s*$/) || [])[1]
        await tid(p, `tab-${tab}`).click(); await p.waitForTimeout(tab === 'pdfs' ? 1400 : 350)
        const rows = tab === 'photos' ? await tid(p, 'k-photos').locator('img').count() : await p.locator('[data-testid="k-file"],[data-testid="k-file-locked"]').count()
        if (rows !== want) ok(`#${n} ${l} ${tab}: tab says ${want}, shows ${rows}`, false)
        if (tab === 'pdfs' && rows) {
          await p.evaluate(async () => { for (const el of document.querySelectorAll('[data-testid="pdf-cover"]')) { el.scrollIntoView(); await new Promise((r) => setTimeout(r, 250)) } })
          await p.waitForTimeout(800)
          const c = await p.evaluate(() => ({ covers: document.querySelectorAll('[data-testid="pdf-cover"] img').length, loaded: [...document.querySelectorAll('[data-testid="pdf-cover"] img')].filter((i) => i.naturalWidth > 0).length, fb: document.querySelectorAll('[data-testid="pdf-cover-fallback"]').length }))
          if (c.covers + c.fb !== rows || c.loaded !== c.covers) ok(`#${n} ${l}: PDF covers`, false, JSON.stringify(c))
          if (n === 507) { await p.evaluate(() => { const t = document.querySelector('[role="tablist"]'); window.scrollTo(0, (t?.getBoundingClientRect().top ?? 0) + window.scrollY - 70) }); await p.waitForTimeout(900); await p.screenshot({ path: `${OUT}/pdf-${l}-507.png` }) }
        }
      }
    }
  }
  ok('every post: tab counts match rows and PDF covers load (EN/HI/GU)', !res.some((r) => !r.c && /^#\d+ /.test(r.n)))
  ok('posts: page errors 0', p.errs.length === 0, p.errs.slice(0, 5).join(' | '))
  await ctx.close()
}

// ── 4. HTTP: every PDF cover thumbnail ─────────────────────────
{
  const ids = [...new Set(feed.posts.filter((x) => !x.empty).flatMap((x) => Object.values(x.pdfs).flat().map((f) => f.id)))]
  const bad = []
  for (let i = 0; i < ids.length; i += 8) {
    await Promise.all(ids.slice(i, i + 8).map(async (id) => {
      const r = await fetch(`https://lh3.googleusercontent.com/d/${id}=w400`).catch(() => null)
      if (!r || !r.ok || !/image/.test(r.headers.get('content-type') || '')) bad.push(`${id}:${r?.status}`)
    }))
    await sleep(50)
  }
  ok(`PDF cover thumbnails HTTP 200 (${ids.length - bad.length}/${ids.length})`, bad.length === 0, bad.slice(0, 8).join(' '))
}

// ── 5. guest-first + habit loop ─────────────────────────────────
{
  const SHOTS = process.env.HABIT_SHOTS || OUT
  fs.mkdirSync(SHOTS, { recursive: true })
  const { ctx, p } = await newPage() // brand-new visitor: no seed at all
  await p.goto(BASE, { waitUntil: 'networkidle', timeout: 45000 }).catch(() => {})
  await p.waitForTimeout(2000)
  const land = await p.evaluate(() => ({ hash: location.hash, auth: !!document.querySelector('[data-testid="auth-form"]'), ob: !!document.querySelector('[data-testid="ob-create"],[data-testid="ob-guest"]'), plan: !!document.querySelector('[data-testid="daily-plan"]'), nav: !!document.querySelector('nav[aria-label="Main"]') }))
  ok('new visitor lands on Today (#/home) with no login or setup wall', land.hash === '#/home' && !land.auth && !land.ob && land.plan && land.nav, JSON.stringify(land))
  const first = await p.evaluate(() => {
    const hero = document.querySelector('[data-testid="today-hero"]')
    const plan = document.querySelector('[data-testid="daily-plan"]')
    if (!hero || !plan) return { ok: false }
    const h = hero.getBoundingClientRect(), r = plan.getBoundingClientRect()
    return { ok: true, heroTop: Math.round(h.top), planTop: Math.round(r.top), heroInView: h.top >= 0 && h.top < window.innerHeight * 0.5 && h.bottom > 80 }
  })
  ok('Today first screen: HI ATHLETE hero is visible at the top, above the daily plan', first.ok && first.heroInView && first.heroTop < first.planTop, JSON.stringify(first))
  await p.screenshot({ path: `${SHOTS}/01-guest-today.png` })
  ok('setup card offers optional personalisation', (await tid(p, 'setup-card').count()) === 1)
  for (const r of ['#/train', '#/library', '#/analyze', '#/progress', '#/knowledge']) {
    p.errs.length = 0
    await go(p, r, 1500)
    const wall = await p.evaluate(() => !!document.querySelector('[data-testid="auth-form"],[data-testid="ob-create"]') || !!document.querySelector('[data-testid="not-found"]'))
    ok(`guest can open ${r} (no wall, no errors)`, !wall && p.errs.length === 0, p.errs.join(' | '))
  }
  await go(p, '#/home', 1500)
  // daily plan (compact: expand to count exercises and see the reminder)
  if (await tid(p, 'dp-toggle').count()) { await tid(p, 'dp-toggle').click(); await p.waitForTimeout(300) }
  const items = await tid(p, 'daily-plan').locator('li').count()
  const mins = await tid(p, 'daily-plan').locator('h2').innerText()
  const m = +(mins.match(/~(\d+)/) || [])[1]
  ok('daily plan: 4–5 exercises, 10–15 min', items >= 4 && items <= 5 && m >= 10 && m <= 15, `${items} items, ${mins}`)
  ok('streak starts at 0 for a new visitor (no fake number)', (await tid(p, 'streak-n').innerText()) === '0')
  // newest post card
  const newest = await tid(p, 'new-post').getAttribute('data-post').catch(() => null)
  const igNums = shown.filter((x) => x.ig && !x.coach && !x.locked).map((x) => x.number)
  const nFiles = (mp) => Object.values(mp || {}).reduce((a, xs) => a + xs.length, 0)
  const withFiles = feed.posts.filter((x) => !x.empty && (x.cover || x.photos?.length || nFiles(x.pdfs) || nFiles(x.videos))).map((x) => x.number)
  // untitled Drive folders ("599. ...") are skipped so Today never shows "#599 · #599"
  const titled = feed.posts.filter((x) => withFiles.includes(x.number) && ((x.title || '').trim() || x.meta?.title?.en)).map((x) => x.number)
  // Instagram block leads: the newest Instagram post (#509) is the Latest card; without one, the newest titled Drive post
  const want = igNums.length ? Math.max(...igNums) : titled.length ? Math.max(...titled) : Math.max(...withFiles)
  ok('newest titled D31 post (newest Instagram post #509) is highlighted on Today', newest !== null && +newest === want, `card #${newest}, expected #${want}`)
  ok('Today latest-post card never repeats the number as a title', !/#(\d+) · #\1\b/.test(await tid(p, 'new-post').innerText().catch(() => '')))
  // Mark done → asks first (no instant streak) → Yes → streak 1; no login sheet on the first tap
  await tid(p, 'dp-done').click(); await p.waitForTimeout(600)
  ok('"Mark done" asks to confirm first (no instant streak)', (await tid(p, 'dp-confirm').count()) === 1 && (await tid(p, 'streak-n').innerText()) === '0')
  await tid(p, 'dp-confirm-no').click(); await p.waitForTimeout(400)
  ok('"Not yet" closes the question without counting', (await tid(p, 'dp-confirm').count()) === 0 && (await tid(p, 'streak-n').innerText()) === '0')
  await tid(p, 'dp-done').click(); await p.waitForTimeout(400)
  await tid(p, 'dp-confirm-yes').click(); await p.waitForTimeout(1600)
  ok('confirmed "Mark done" → streak 1 and Done today', (await tid(p, 'streak-n').innerText()) === '1' && (await tid(p, 'done-today').count()) === 1)
  ok('no login sheet on the first streak day (asks only from a 3-day streak)', (await tid(p, 'login-sheet').count()) === 0)
  // the login sheet itself: opened on purpose from the guest Coach card
  await go(p, '#/analyze/coach', 1500)
  ok('Coach (guest): clear sign-in card, no usable-looking text box', (await tid(p, 'coach-gate').count()) === 1 && (await tid(p, 'coach-input').count()) === 0)
  const gateBtn = tid(p, 'coach-gate').locator('button')
  if (await gateBtn.count()) {
    await gateBtn.first().click(); await p.waitForTimeout(900)
    ok('login sheet opens when the guest taps Sign in', (await tid(p, 'login-sheet').count()) === 1)
    const live = await tid(p, 'ls-link').count()
    const gBtn = await tid(p, 'ls-google').count()
    ok('login sheet: email link, Google only when its provider is enabled', live === 1 && gBtn === 0, 'live login, Google hidden')
    await p.screenshot({ path: `${SHOTS}/02-login-sheet.png` })
    await tid(p, 'login-later').click(); await p.waitForTimeout(500)
    ok('login sheet is dismissible', (await tid(p, 'login-sheet').count()) === 0)
  } else {
    // no Supabase in this build: the coach card says the coach is not on yet (no sign-in button, no dead text box)
    ok('Coach (no Supabase build): honest "not on yet" card, no sign-in button', (await tid(p, 'coach-gate').innerText()).length > 10, 'Supabase not configured')
  }
  await go(p, '#/home', 1500)
  if (!(await tid(p, 'dp-details').count()) && await tid(p, 'dp-toggle').count()) { await tid(p, 'dp-toggle').click(); await p.waitForTimeout(300) }
  await p.screenshot({ path: `${SHOTS}/03-done-streak.png` })
  // share card
  await tid(p, 'share-open').click(); await p.waitForTimeout(2500)
  const cv = await p.evaluate(() => { const c = document.querySelector('[data-testid="share-canvas"]'); if (!c) return null; const x = c.getContext('2d').getImageData(540, 1200, 1, 1).data; return { w: c.width, h: c.height, lit: x[0] + x[1] + x[2] > 60 } })
  ok('share card renders 1080×1920 with real streak', cv && cv.w === 1080 && cv.h === 1920 && cv.lit, JSON.stringify(cv))
  await p.screenshot({ path: `${SHOTS}/04-share-card.png` })
  const png = await p.evaluate(() => document.querySelector('[data-testid="share-canvas"]')?.toDataURL('image/png'))
  if (png) fs.writeFileSync(`${SHOTS}/share-card-full.png`, Buffer.from(png.split(',')[1], 'base64'))
  await p.keyboard.press('Escape'); await p.waitForTimeout(400)
  // reminder row
  const note = await tid(p, 'reminder-note').innerText().catch(() => '')
  ok('reminder row shows an honest note and a time picker', note.length > 20 && (await tid(p, 'reminder-time').count()) === 1, note.slice(0, 80))
  // reload keeps streak; Progress counts it
  await p.reload({ waitUntil: 'networkidle' }).catch(() => {}); await p.waitForTimeout(1500)
  ok('streak survives reload (saved on the phone as guest)', (await tid(p, 'streak-n').innerText().catch(() => '')) === '1')
  await go(p, '#/progress', 1500)
  const tile = await p.evaluate(() => { const c = document.querySelectorAll('main .grid.grid-cols-3 > .card')[2]; return c ? c.innerText.replace(/\n/g, ' ') : '' })
  ok('Progress streak tile counts the Workout done day', /^1\b/.test(tile), tile)
  await p.screenshot({ path: `${SHOTS}/05-progress.png` })
  // undo
  await go(p, '#/home', 1200)
  await tid(p, 'dp-undo').click(); await p.waitForTimeout(500)
  ok('Undo removes today’s tap (streak back to 0)', (await tid(p, 'streak-n').innerText()) === '0')
  // setup flow (optional) → back on Today
  await tid(p, 'setup-open').click(); await p.waitForTimeout(800)
  for (let i = 0; i < 4; i++) { await tid(p, 'ob-next').last().click().catch(() => {}); await p.waitForTimeout(400) }
  await p.waitForTimeout(800)
  ok('optional setup finishes back on Today', (await p.evaluate(() => location.hash)) === '#/home' && (await tid(p, 'setup-card').count()) === 0, await p.evaluate(() => location.hash))
  if (await tid(p, 'login-later').count()) await tid(p, 'login-later').click()
  // i18n: no raw keys on Today in HI / GU
  for (const l of ['hi', 'gu']) {
    await p.evaluate((l) => { const k = 'd31-pro-v1'; const st = JSON.parse(localStorage.getItem(k)); st.state.lang = l; localStorage.setItem(k, JSON.stringify(st)) }, l)
    await p.reload({ waitUntil: 'networkidle' }).catch(() => {}); await p.waitForTimeout(1500)
    const raw = await p.evaluate(() => (document.querySelector('[data-testid="daily-plan"]')?.innerText || '').match(/\b(dp[A-Z]\w+|focus_\w+|rem[A-Z]\w+|streak[A-Z]\w+|ls[A-Z]\w+|sc[A-Z]\w+|in[A-Z][a-z]\w*)\b/g) || [])
    ok(`Today ${l.toUpperCase()}: habit card fully translated`, raw.length === 0, raw.join(','))
    await p.screenshot({ path: `${SHOTS}/06-today-${l}.png` })
  }
  ok('guest flow: page errors 0', p.errs.length === 0, p.errs.slice(0, 4).join(' | '))
  await ctx.close()
}
// install prompt: only from the 3rd visit; Android uses the browser prompt, iPhone gets steps
{
  const SHOTS = process.env.HABIT_SHOTS || OUT
  const visits = (n) => ({ fn: (n) => { if (!sessionStorage.getItem('qa-v')) { sessionStorage.setItem('qa-v', '1'); localStorage.setItem('d31-visits', String(n)) } }, arg: n })
  {
    const { ctx, p } = await newPage(visits(0))
    await p.goto(BASE + '#/home', { waitUntil: 'networkidle', timeout: 45000 }).catch(() => {})
    await p.evaluate(() => { const e = new Event('beforeinstallprompt'); e.prompt = async () => {}; e.userChoice = Promise.resolve({ outcome: 'dismissed' }); window.dispatchEvent(e) }); await p.waitForTimeout(500)
    ok('install prompt hidden on the first visit', (await tid(p, 'install-banner').count()) === 0)
    await ctx.close()
  }
  {
    const { ctx, p } = await newPage(visits(2))
    await p.goto(BASE + '#/home', { waitUntil: 'networkidle', timeout: 45000 }).catch(() => {})
    await p.evaluate(() => { const e = new Event('beforeinstallprompt'); e.prompt = async () => {}; e.userChoice = Promise.resolve({ outcome: 'dismissed' }); window.dispatchEvent(e) }); await p.waitForTimeout(600)
    ok('Android: "Home screen pe add karo" banner on the 3rd visit', (await tid(p, 'install-banner').count()) === 1)
    await p.screenshot({ path: `${SHOTS}/07-install-android.png` })
    await tid(p, 'install-later').click(); await p.waitForTimeout(300)
    await p.reload({ waitUntil: 'networkidle' }).catch(() => {})
    await p.evaluate(() => { const e = new Event('beforeinstallprompt'); e.prompt = async () => {}; e.userChoice = Promise.resolve({ outcome: 'dismissed' }); window.dispatchEvent(e) }); await p.waitForTimeout(500)
    ok('"Not now" hides the install banner (14-day snooze)', (await tid(p, 'install-banner').count()) === 0)
    await ctx.close()
  }
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block',
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1' })
    await ctx.addInitScript(visits(2).fn, 2)
    const p = await ctx.newPage()
    await p.goto(BASE + '#/home', { waitUntil: 'networkidle', timeout: 45000 }).catch(() => {}); await p.waitForTimeout(1200)
    ok('iPhone: install banner with "How?" on the 3rd visit', (await tid(p, 'install-ios').count()) === 1)
    await tid(p, 'install-how').click().catch(() => {}); await p.waitForTimeout(500)
    ok('iPhone: Add to Home Screen steps sheet opens', (await tid(p, 'install-ios-steps').locator('li').count()) === 3)
    await p.screenshot({ path: `${SHOTS}/08-install-iphone.png` })
    await p.keyboard.press('Escape'); await p.waitForTimeout(300)
    if (await tid(p, 'dp-toggle').count()) { await tid(p, 'dp-toggle').click(); await p.waitForTimeout(300) }
    const note = await tid(p, 'reminder-note').innerText().catch(() => '')
    ok('iPhone Safari: reminder explains Home Screen + iOS 16.4 (no broken button)', /16\.4/.test(note) && (await tid(p, 'reminder-btn').count()) === 0, note.slice(0, 90))
    await ctx.close()
  }
}


// ── auth screen: previous login UI, flashlight, autofill attrs ──
{
  const { ctx, p } = await newPage()
  await p.goto(BASE + '#/auth?mode=up', { waitUntil: 'networkidle', timeout: 45000 }).catch(() => {})
  await p.waitForTimeout(800)
  await tid(p, 'tab-signup').click().catch(() => {}); await p.waitForTimeout(300)
  // Google button only when the Google provider is switched on (VITE_GOOGLE_AUTH=1) — never a dead button
  const gOn = process.env.VITE_GOOGLE_AUTH === '1'
  ok('Create account tab: Google button only when the Google provider is on', (await tid(p, 'google-btn').count()) === (gOn ? 1 : 0))
  const nameAttr = await tid(p, 'su-name').evaluate((el) => ({ type: el.type, name: el.getAttribute('name'), ac: el.getAttribute('autocomplete') }))
  ok('name field: type=text, name=name, autocomplete=name', nameAttr.type === 'text' && nameAttr.name === 'name' && nameAttr.ac === 'name', JSON.stringify(nameAttr))
  const emailAttr = await tid(p, 'su-email').evaluate((el) => ({ type: el.type, ac: el.getAttribute('autocomplete') }))
  ok('email field: type=email, autocomplete=email', emailAttr.type === 'email' && emailAttr.ac === 'email', JSON.stringify(emailAttr))
  const pwUp = await tid(p, 'su-password').getAttribute('autocomplete')
  ok('Create account password autocomplete is new-password', pwUp === 'new-password', pwUp)
  await tid(p, 'su-email').tap(); await p.waitForTimeout(500)
  ok('Create account: flashlight beam on focused email', (await p.locator('[data-testid="neon-beam"]').count()) === 1)
  await p.screenshot({ path: `${OUT}/09-auth-signup-email-focus.png` })
  if (!gOn) ok('Google provider off → no "Continue with Google" anywhere (no dead button)', (await tid(p, 'google-btn').count()) === 0)
  await tid(p, 'tab-login').click(); await p.waitForTimeout(300)
  ok('Sign in tab: Google button only when the Google provider is on', (await tid(p, 'google-btn').count()) === (gOn ? 1 : 0))
  const pwIn = await tid(p, 'su-password').getAttribute('autocomplete')
  ok('Sign in password autocomplete is current-password', pwIn === 'current-password', pwIn)
  await tid(p, 'su-email').tap(); await p.waitForTimeout(500)
  ok('Sign in: flashlight beam on focused email', (await p.locator('[data-testid="neon-beam"]').count()) === 1)
  await p.screenshot({ path: `${OUT}/10-auth-signin-email-focus.png` })
  await ctx.close()
}

// ── email-link errors (expired / used link, other browser): a clear message on the sign-in screen, never a 404 ──
{
  const { ctx, p } = await newPage({ fn: seed(), arg: { profile: { ...PROFILE_BAD, age: 30, heightCm: 175, weightKg: 80 }, unit: 'kg', len: 'cm', lang: 'en' } })
  const cases = [
    ['#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired&sb=', /expired or was already used/i],
    ['#error=server_error&error_code=unexpected_failure&error_description=Database+error+finding+user+from+email+link&sb=', /could not finish that email link/i],
    ['?error=access_denied&error_code=otp_expired&error_description=x#/home', /expired or was already used/i],
  ]
  for (const [frag, re] of cases) {
    p.errs.length = 0
    await p.goto(BASE + frag, { waitUntil: 'domcontentloaded' }).catch(() => {}); await p.waitForTimeout(2200)
    const d = await p.evaluate(() => ({ nf: !!document.querySelector('[data-testid="not-found"]'), auth: !!document.querySelector('[data-testid="auth-form"]'), alert: document.querySelector('[role="alert"]')?.textContent || '', hash: location.hash }))
    ok(`email-link error ${frag.slice(0, 34)}… → sign-in screen with a clear message (no 404)`, !d.nf && d.auth && re.test(d.alert) && d.hash === '#/auth', JSON.stringify(d).slice(0, 160))
    ok('email-link error: no error text left in the address bar', !/error|otp_expired|access_denied/.test(await p.evaluate(() => location.href)))
  }
  ok('email-link errors: page errors 0', p.errs.length === 0, p.errs.slice(0, 3).join(' | '))
  await p.screenshot({ path: `${OUT}/11-auth-link-expired.png` })
  await ctx.close()
}

// ── daily limits & 14-day wording: tested with the REAL caps (no bypass) ──
{
  const { ctx, p } = await newPage({ fn: seed(), arg: { profile: { ...PROFILE_BAD, age: 30, heightCm: 175, weightKg: 80 }, unit: 'kg', len: 'cm', lang: 'en' } }, { real: true })
  await ctx.addInitScript(() => { const d = new Date(), k = `d31-use:guest:${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; if (!sessionStorage.getItem('qa-lim')) { sessionStorage.setItem('qa-lim', '1'); localStorage.setItem(k, JSON.stringify({ scans: 3, pdfs: 3, photos: 6, ids: { pdfs: ['qa1', 'qa2', 'qa3'], photos: ['q1', 'q2', 'q3', 'q4', 'q5', 'q6'] } })) } })
  p.errs.length = 0
  await p.goto(BASE + '#/train/game/squatcheck', { waitUntil: 'domcontentloaded' }).catch(() => {}); await p.waitForTimeout(2000)
  await tid(p, 'motion-start').click().catch(() => {}); await p.waitForTimeout(700)
  ok('limits: guest with 3 scans used → Squat Check start shows the limit prompt, camera does not open', (await tid(p, 'limit-scans').count()) === 1 && (await tid(p, 'motion-live').count()) === 0)
  const lt = await tid(p, 'limit-scans').innerText().catch(() => '')
  ok('limits: prompt names the next tier (Pro) and says it resets', /3 scans used/i.test(lt) && /Pro/.test(lt) && /midnight/i.test(lt), lt.replace(/\n/g, ' | '))
  await p.screenshot({ path: `${OUT}/12-limit-scans.png` })
  // PDFs: 3 opened today → the 4th shows the locked first-page preview (never a blank sheet)
  await p.goto(BASE + '#/knowledge/501', { waitUntil: 'domcontentloaded' }).catch(() => {}); await p.waitForTimeout(2500)
  await tid(p, 'tab-pdfs').click().catch(() => {}); await p.waitForTimeout(800)
  await p.locator('[data-testid="k-file"] button').first().click().catch(() => {}); await p.waitForTimeout(1500)
  ok('limits: 4th PDF of the day → locked preview with the limit prompt', (await tid(p, 'pdf-preview').count()) === 1 && (await tid(p, 'limit-pdfs').count()) === 1)
  await p.screenshot({ path: `${OUT}/12-limit-pdfs.png` })
  // photos: 6 opened today → the 7th shows the limit prompt instead of the photo
  await p.goto(BASE + '#/knowledge/501', { waitUntil: 'domcontentloaded' }).catch(() => {}); await p.reload({ waitUntil: 'domcontentloaded' }).catch(() => {}); await p.waitForTimeout(2500)
  await tid(p, 'tab-photos').click().catch(() => {}); await p.waitForTimeout(800)
  await tid(p, 'k-photos').locator('button').first().click().catch(() => {}); await p.waitForTimeout(1200)
  ok('limits: 7th full photo of the day → limit prompt in the viewer', (await tid(p, 'k-lightbox').count()) === 1 && (await tid(p, 'limit-photos').count()) === 1)
  await p.screenshot({ path: `${OUT}/12-limit-photos.png` })
  // Darshan's shoot photos: Platinum (and trial) only → a Free guest sees the locked card
  await p.goto(BASE + '#/library?tab=shoot', { waitUntil: 'domcontentloaded' }).catch(() => {}); await p.reload({ waitUntil: 'domcontentloaded' }).catch(() => {}); await p.waitForTimeout(1500)
  ok('shoot photos: Free sees the locked Platinum card', (await tid(p, 'shoot-locked').count()) === 1)
  await p.goto(BASE + '#/membership', { waitUntil: 'domcontentloaded' }).catch(() => {}); await p.waitForTimeout(1500)
  const body = await p.evaluate(() => document.body.innerText)
  ok('membership: no "unlimited" wording anywhere', !/unlimited/i.test(body))
  ok('membership: no "7-day" trial wording', !/7[- ]day/i.test(body))
  ok('limits: page errors 0', p.errs.length === 0, p.errs.slice(0, 3).join(' | '))
  await ctx.close()
}

await browser.close()
const failed = res.filter((r) => !r.c)
fs.writeFileSync(`${OUT}/qa-report.json`, JSON.stringify(res, null, 2))
console.log(`\n=== QA: ${res.length - failed.length}/${res.length} passed ===`)
for (const f of failed) console.log('FAIL', f.n, f.x)
process.exit(failed.length ? 1 : 0)

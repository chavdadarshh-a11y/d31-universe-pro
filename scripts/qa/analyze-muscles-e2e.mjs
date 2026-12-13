// Browser E2E at 412x915: BASE=url OUT=dir PHOTOS=json [[name,file,expectedDetectText]] - asserts detected label and >0 muscle shapes per photo. Playwright path is the box runtime; adjust locally.
import fs from 'node:fs'
const { chromium } = await import('/var/tmp/sand-playwright-runtime/b50c9e04712dd9d321c1031516da78e3/node_modules/playwright-core/index.mjs')
const BASE = process.env.BASE, OUT = process.env.OUT
const PHOTOS = JSON.parse(process.env.PHOTOS) // [[name, path, expectText]]
fs.mkdirSync(OUT, { recursive: true })
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
let fails = 0, passes = 0
const ok = (n, c, x = '') => { c ? passes++ : fails++; console.log((c ? 'PASS ' : 'FAIL ') + n + (x ? ' — ' + x : '')) }
const ctx = await b.newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 })
await ctx.addInitScript(() => { if (!sessionStorage.getItem('qa-seeded')) { sessionStorage.setItem('qa-seeded', '1'); localStorage.setItem('d31-limits-bypass', '1'); localStorage.setItem('d31-pro-v1', JSON.stringify({ state: { onboarded: true, lang: 'en' }, version: 5 })) } })
const p = await ctx.newPage(); const errs = []
p.on('pageerror', (e) => errs.push(String(e))); p.on('console', (m) => { if (m.type() === 'error' && !/TensorFlow Lite|XNNPACK|Failed to load resource/.test(m.text())) errs.push('console: ' + m.text()) })
await p.goto(BASE); await p.waitForTimeout(2500)
const go = async (h, ms = 2000) => { await p.evaluate((h) => { location.hash = h }, h); await p.waitForTimeout(ms) }
await go('#/home', 3000); await p.screenshot({ path: OUT + '/home.png' })
ok('home renders TODAY', /TODAY/i.test(await p.locator('body').innerText()))
for (const [name, file, expect] of PHOTOS) {
  await p.evaluate(() => { const k = Object.keys(localStorage); for (const x of k) if (/limit|scan|usage/i.test(x) && !/bypass/.test(x)) localStorage.removeItem(x) })
  await p.goto(BASE); await p.waitForTimeout(1500)
  await go('#/analyze', 2500)
  await p.locator('[data-testid=file-input]').setInputFiles(file); await p.waitForTimeout(800)
  await p.locator('[data-testid=run-check]').click()
  await p.locator('[data-testid=od-result]').waitFor({ timeout: 90000 }).catch(() => {})
  await p.waitForTimeout(3500)
  const box = await p.locator('[data-testid=detect-box]').innerText().catch(() => '')
  ok(name + ': detect box "' + expect + '"', box.includes(expect), box.replace(/\n/g, ' | '))
  for (const mode of ['muscles', 'technique']) {
    await p.locator('[data-testid=mode-' + mode + ']').click({ timeout: 8000 }).catch(() => {}); await p.waitForTimeout(2000)
    const shapes = await p.evaluate(() => (window.__d31MuscleShapes || []).length)
    if (mode === 'muscles') ok(name + ': muscle shapes drawn', shapes > 0, 'shapes=' + shapes)
    await p.locator('[data-testid=od-canvas]').scrollIntoViewIfNeeded()
    await p.evaluate(() => window.scrollBy(0, -70))
    await p.screenshot({ path: OUT + '/' + name + '_' + mode + '.png' })
  }
  await p.locator('[data-testid=detect-box]').scrollIntoViewIfNeeded(); await p.screenshot({ path: OUT + '/' + name + '_detect.png' })
}
ok('zero page/console errors', errs.length === 0, errs.slice(0, 3).join(' | '))
console.log('passes', passes, 'fails', fails)
await b.close()

// Unit tests: Instagram #501–#509 overlay on the Drive feed (run: npm test). Pure, no network.
import { applyIgOverlay } from '../src/lib/igOverlay.ts'
import { sortPosts, neighbours } from '../src/lib/postOrder.ts'
import { IG_POSTS, IG_RENUMBER, IG_ORDER, IG_TRUE_ASPECT } from '../src/config/igPosts.ts'
import { COACH_POSTS } from '../src/config/coachPosts.ts'
import type { KPost } from '../src/lib/knowledge.ts'

let failed = 0
const ok = (c: boolean, m: string) => { console.log(`${c ? '✓' : '✗'} ${m}`); if (!c) failed++ }
const em = () => ({ en: [], hi: [], gu: [], all: [] })
const mk = (id: string, number: number, title: string, files = true): KPost => ({ id, number, title, rawName: `${number}. ${title}`, cover: files ? { id: 'c' + id, name: 'c.png', mime: 'image/png' } : null, photos: [], pdfs: em(), videos: em(), meta: null, warnings: [], empty: !files })
const byDrive = (id: string) => IG_POSTS.find((g) => g.driveId === id)?.number
// feed shaped like the live one: Drive folders keep their own numbers
const driveIds: Record<number, string> = {}
for (const g of IG_POSTS) if (g.driveId) driveIds[g.number] = g.driveId
const feed: KPost[] = [
  ...[501, 502, 503, 504, 505].map((n) => mk(driveIds[n], n, 'D' + n)),
  ...Object.entries(IG_RENUMBER).map(([id], i) => mk(id, 506 + i, 'Clash ' + (506 + i))),
  mk(driveIds[507], 511, 'Loop stretching'),
  mk('x510', 510, 'Ten'), mk('x543', 543, 'BW'), mk(driveIds[508], 599, ''), mk('x600', 600, '', false),
]
const a = applyIgOverlay(feed)
const nums = sortPosts(a).filter((p) => !p.empty && !p.coach).map((p) => p.number)
ok(new Set(a.map((p) => p.number)).size === a.length, 'no duplicate numbers after the overlay')
ok(nums.slice(0, 9).join() === '501,502,503,504,505,506,507,508,509', `Instagram block first, ascending: ${nums.slice(0, 9).join(',')}`)
ok(nums.slice(9).join() === '510,543,544,545,546,547', `every Drive post below, original order kept: ${nums.slice(9).join(',')}`)
ok(!a.some((p) => p.number === 511 || p.number === 599), 'Drive 511 and 599 are merged (not shown twice)')
ok(a.find((p) => p.number === 507)?.id === driveIds[507] && a.find((p) => p.number === 507)?.ig?.loop === true, '#507 is Drive folder 511 with the animated loop')
ok(a.find((p) => p.number === 508)?.title === 'UNCAGED BEAST', 'untitled Drive 599 takes the Instagram title as #508')
ok(Object.values(IG_RENUMBER).join() === '544,545,546,547', 'clashing Drive folders get 544–547 in their original order')
const s506 = a.find((p) => p.number === 506)!, s509 = a.find((p) => p.number === 509)!
ok(s506.ig?.video === true && s509.ig?.video === true && !s506.empty && !s509.empty && /Dev4_jEsfVc/.test(s506.ig.url) && /Dgd6LBrzoFZ/.test(s509.ig.url), '#506 and #509 are built from the Instagram video + link')
ok(!!s509.meta?.description?.en?.includes('MOTU-PATLU') && s509.title === 'MOTU-PATLU', '#509 keeps its Instagram caption')
ok(a.find((p) => p.number === 501)?.ig?.loop === false && a.find((p) => p.number === 502)?.ig?.loop === false, '#501/#502 are static (no loop yet)')
// sync-proof: the overlay is idempotent, and re-running on a fresh feed gives the same result
const b = applyIgOverlay(applyIgOverlay(feed))
ok(JSON.stringify(b.map((p) => [p.id, p.number])) === JSON.stringify(a.map((p) => [p.id, p.number])), 'idempotent (curate() can run on every load / cached feed)')
// a Drive folder renumbered by Darshan later is still matched by its folder id
const moved = applyIgOverlay(feed.map((p) => (p.id === driveIds[503] ? { ...p, number: 777 } : p)))
ok(moved.filter((p) => p.number === 503).length === 1 && moved.find((p) => p.id === driveIds[503])?.number === 503, 'matched by Drive folder id, not by number')
// a brand-new Drive folder that reuses an Instagram number never duplicates it
const dup = applyIgOverlay([...feed, mk('new506', 506, 'New folder')])
ok(new Set(dup.map((p) => p.number)).size === dup.length && dup.filter((p) => p.number === 506).length === 1, 'a new Drive folder named 506 is moved after the highest number, not shown twice')
// Drive folder removed → no crash, Instagram-only posts remain
const lean = applyIgOverlay([mk('x510', 510, 'Ten')])
ok(lean.some((p) => p.number === 506) && lean.some((p) => p.number === 509) && !lean.some((p) => p.number === 503), 'missing Drive folders are skipped, #506/#509 stay')
// order flip + prev/next
const nb = neighbours(a.filter((p) => !p.empty), 505)
ok(nb.prev?.number === 504 && nb.next?.number === 506, `prev/next in the Instagram block: ${nb.prev?.number} ‹ 505 › ${nb.next?.number}`)
ok(byDrive(driveIds[501]) === 501 && (IG_ORDER === 'asc' || IG_ORDER === 'desc'), `IG_ORDER = '${IG_ORDER}' (one-line flip in src/config/igPosts.ts)`)
// coaching videos (#601+) are added after every Drive post, once each, and never take the Home "latest Instagram" slot
const coach = a.filter((p) => p.coach)
ok(coach.length === COACH_POSTS.length && coach.every((p) => p.ig?.video && p.ig.loop && !p.ig.url && p.number > 600), `coaching posts added once each (#${coach.map((p) => p.number).join(', #')})`)
ok(COACH_POSTS.every((c) => IG_TRUE_ASPECT.includes(c.number)), 'every coaching post has true-shape media listed in IG_TRUE_ASPECT')
ok(applyIgOverlay(a).filter((p) => p.coach).length === COACH_POSTS.length, 'coaching posts not duplicated when the overlay runs again')
if (failed) { console.log(`\n${failed} failed`); process.exit(1) }
console.log('\nall IG post tests passed')

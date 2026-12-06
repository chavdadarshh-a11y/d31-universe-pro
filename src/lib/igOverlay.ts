/**
 * Applies src/config/igPosts.ts to the synced Knowledge feed (pure — no DOM/store imports, unit-tested in Node):
 *  1. Drive folders that clash with #506–#509 get their display number (#544–#547).
 *  2. Instagram #501–#509 are placed first: a Drive folder (by FOLDER ID) is renumbered and tagged with its Instagram
 *     info; posts with no Drive folder (#506, #509) are created from the downloaded Instagram video + caption.
 *  3. Any other Drive post that would still share a number with an Instagram post is moved after the highest number.
 * Idempotent, and keyed by Drive folder id, so the 30-min Drive sync (which rewrites knowledge/posts.json) can never
 * undo it, reorder it or duplicate a post. Drive folders are never edited.
 *  4. Darshan's coaching videos (config/coachPosts.ts) are added as posts after the highest Drive number.
 */
import type { KPost } from './knowledge.ts'
import { IG_POSTS, IG_RENUMBER, igPostUrl } from '../config/igPosts.ts'
import { COACH_POSTS } from '../config/coachPosts.ts'

const emptyMap = () => ({ en: [], hi: [], gu: [], all: [] })

export function applyIgOverlay(posts: KPost[]): KPost[] {
  const byId = new Map<string, KPost>()
  for (const p of posts) if (!p.id.startsWith('ig-')) byId.set(p.id, p)
  const managed = new Set<string>([...Object.keys(IG_RENUMBER), ...IG_POSTS.map((g) => g.driveId).filter((x): x is string => !!x)])
  const out: KPost[] = []
  for (const p of byId.values()) {
    const rn = IG_RENUMBER[p.id]
    if (rn) out.push({ ...p, number: rn })
    else if (!managed.has(p.id)) out.push(p)
  }
  for (const g of IG_POSTS) {
    const ig = { kind: g.kind, shortcode: g.shortcode, url: igPostUrl(g), loop: g.loop, video: !!g.video }
    const d = g.driveId ? byId.get(g.driveId) : undefined
    if (d) {
      const title = (d.title || '').trim() || d.meta?.title?.en ? d.title : g.title ?? d.title
      out.push({ ...d, number: g.number, title, ig })
    } else if (!g.driveId) {
      const meta = g.caption ? { title: { en: g.title }, description: { en: g.caption } } : null
      out.push({ id: `ig-${g.number}`, number: g.number, title: g.title ?? '', rawName: `${g.number}. ${g.title ?? ''}`, cover: null, photos: [], pdfs: emptyMap(), videos: emptyMap(), meta, warnings: [], empty: false, ig })
    }
  }
  // Darshan's coaching videos (pad boxing, client ladder / hurdle drills) from the "1Plus 10R Video" Drive folder,
  // added as their own posts from the web copies in public/media/ig/ (config/coachPosts.ts). id 'ig-coach-…' → skipped above on a re-run.
  for (const c of COACH_POSTS) {
    const ig = { kind: c.kind, url: '', loop: true, video: true }
    const meta = { title: { en: c.title }, description: { en: `${c.caption}\n\n${c.tags.map((t) => '#' + t).join(' ')}` } }
    out.push({ id: `ig-coach-${c.number}`, number: c.number, title: c.title, rawName: `${c.number}. ${c.title}`, cover: null, photos: [], pdfs: emptyMap(), videos: emptyMap(), meta, warnings: [], empty: false, ig, coach: true })
  }
  // any other Drive post still sharing a number (e.g. a new folder named 506): move it after the highest number
  const seen = new Set<number>(), taken = new Set([...IG_POSTS.map((g) => g.number), ...COACH_POSTS.map((c) => c.number)])
  let max = Math.max(0, ...out.map((p) => p.number).filter((n) => Number.isFinite(n)))
  return out.map((p) => {
    if (p.ig) { seen.add(p.number); return p }
    if (taken.has(p.number) || seen.has(p.number)) { max += 1; seen.add(max); return { ...p, number: max } }
    seen.add(p.number); return p
  })
}

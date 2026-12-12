// Unit tests: Client library (#601+) split + D31 Method notes + EN/HI/GU strings (run: npm test). Pure, no network.
import fs from 'node:fs'
import { applyIgOverlay } from '../src/lib/igOverlay.ts'
import { isClientPost, mainPosts, clientPosts, libraryOf } from '../src/lib/clientLibrary.ts'
import { CLIENT_FROM, CLIENT_IN_MAIN_FEED } from '../src/config/clientLibrary.ts'
import { COACH_POSTS } from '../src/config/coachPosts.ts'
import { neighbours } from '../src/lib/postOrder.ts'
import { METHOD_NOTES, METHOD_RULES } from '../src/config/methodNotes.ts'
import { en61, hi61, gu61 } from '../src/i18n/strings61.ts'
import type { KPost } from '../src/lib/knowledge.ts'

let failed = 0
const ok = (c: boolean, m: string) => { console.log(`${c ? '✓' : '✗'} ${m}`); if (!c) failed++ }
const feed = JSON.parse(fs.readFileSync(new URL('../public/knowledge/posts.json', import.meta.url), 'utf8')).posts as KPost[]
const all = applyIgOverlay(feed)
const client = clientPosts(all), main = mainPosts(all)
const vis = all.filter((p) => !p.empty) // what the app lists (visiblePosts)

ok(CLIENT_FROM === 601, 'Client library starts after #600 (601)')
ok(client.length === COACH_POSTS.length && client.length > 0, `every real post after #600 is a client post: ${client.length} (#${Math.min(...client.map((p) => p.number))}–#${Math.max(...client.map((p) => p.number))})`)
ok(client.every((p) => p.number > 600 && p.coach === true), 'client posts are all coaching posts numbered > 600')
ok(all.filter((p) => p.number > 600 && !p.coach).every((p) => !isClientPost(p) && p.empty), 'Drive posts the overlay moved past #600 (empty 544–547 → 628–631) stay out of Client')
ok(!feed.some((p) => p.number > 600), 'Drive feed itself has nothing above #600 (no Drive post is swept into Client by mistake)')
ok(new Set(client.map((p) => p.number)).size === client.length, 'no duplicate client post numbers')
ok(client.length + main.length === all.length || CLIENT_IN_MAIN_FEED, 'main + client = every post (nothing lost, nothing doubled)')
ok(main.filter((p) => !p.empty).every((p) => p.number <= 600), 'Knowledge / Library lists hold #501–#600 only (visible posts)')
ok(!main.some(isClientPost) && client.every(isClientPost), 'isClientPost splits cleanly')
ok(main.length === all.length - client.length, `existing posts untouched: ${main.length} posts stay in Knowledge`)
const last = main.filter((p) => !p.empty).map((p) => p.number).sort((a, b) => a - b).pop()!
ok(neighbours(libraryOf(vis, last), last).next === null, 'last Knowledge post (#' + last + ') has no next arrow into the Client library')
const first = Math.min(...client.map((p) => p.number))
ok(neighbours(libraryOf(vis, first), first).prev === null, 'first client post has no prev arrow into Knowledge')
ok(neighbours(libraryOf(vis, 610), 610).prev?.number === 609 && neighbours(libraryOf(vis, 610), 610).next?.number === 611, 'client ‹ › walks #609 → #610 → #611')

ok(METHOD_RULES.length === 10 && METHOD_RULES.every((r) => r.en && r.hi && r.gu), 'D31 Method: 10 analysis rules, each in EN / HI / GU')
ok(METHOD_NOTES.every((n) => n.title.en && n.title.hi && n.title.gu && n.cues.every((c) => c.en && c.hi && c.gu)), 'movement notes complete in EN / HI / GU')
ok(METHOD_NOTES.every((n) => all.some((p) => p.number === n.post)), 'every movement note points to a real app post (#' + METHOD_NOTES.map((n) => n.post).join(', #') + ')')
const ks = Object.keys(en61)
ok(ks.every((k) => k in hi61 && k in gu61) && Object.keys(hi61).length === ks.length && Object.keys(gu61).length === ks.length, `strings61: ${ks.length} keys in EN / HI / GU`)
ok(ks.every((k) => (hi61 as Record<string, string>)[k] !== (en61 as Record<string, string>)[k]), 'HI strings are translated')
ok(['clientLibCardSub', 'methodOpenPost'].every((k) => [en61, hi61, gu61].every((d) => (d as Record<string, string>)[k].includes('{n}'))), 'placeholders kept in all languages')

// Home (t277u): D31 KNOWLEDGE = only Darshan's own posts, CLIENT = only #601–#627 — the same lists the Home sections render
const homeKnowledge = mainPosts(vis).filter((p) => !isClientPost(p))
const homeClient = clientPosts(vis)
ok(homeKnowledge.length > 0 && homeKnowledge.every((p) => p.number <= 600) && !homeKnowledge.some((p) => p.number >= 601), 'Home D31 KNOWLEDGE mosaic contains ZERO #601+ posts (' + homeKnowledge.length + ' posts, max #' + Math.max(...homeKnowledge.map((p) => p.number)) + ')')
ok(homeClient.length === 27 && homeClient.every((p) => p.number >= 601 && p.number <= 627) && homeClient.every((p) => p.coach === true), 'Home CLIENT mosaic contains ONLY #601–#627 (' + homeClient.length + ' posts)')
ok(!homeKnowledge.some((p) => homeClient.includes(p)), 'no post appears in both Home sections')
const homeSrc = fs.readFileSync(new URL('../src/screens/Home.tsx', import.meta.url), 'utf8')
ok(/const posts = mainPosts\(visiblePosts\(data\)\)\.filter\(\(p\) => !isClientPost\(p\)\)/.test(homeSrc), 'Home.tsx: D31 KNOWLEDGE is filtered through mainPosts (and never a client post)')
ok(/function HomeClient[\s\S]*const posts = clientPosts\(visiblePosts\(data\)\)/.test(homeSrc) && homeSrc.includes('<HomeClient />'), 'Home.tsx: separate CLIENT section fed only with clientPosts')
ok(!!en61.clientHome && !!hi61.clientHome && !!gu61.clientHome, 'Home CLIENT heading exists in EN / HI / GU')
if (failed) { console.log(`client-library: ${failed} FAILED`); process.exit(1) }
console.log('client-library: all passed')

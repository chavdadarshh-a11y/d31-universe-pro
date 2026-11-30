// AI coach: language matching, prompt rules, header parsing (run: npm test).
import { buildChatPrompt, buildNextSessionPrompt, detectReplyLang, formCheckRules, NEXT_HEADERS, parseHeaders } from '../supabase/functions/_shared/coachPrompts.ts'
import { parseD31Analysis } from '../src/lib/engine/d31CoreEngine.ts'
import { buildLogSummary } from '../src/lib/ai/coachLog.ts'

let failed = 0
const ok = (c: boolean, m: string) => { console.log(`${c ? '✓' : '✗'} ${m}`); if (!c) failed++ }

ok(detectReplyLang('Squat mein knees andar aa rahe hain, kya karu?') === 'hinglish', 'Hinglish question → Hinglish')
ok(detectReplyLang('bhai dard ho raha hai') === 'hinglish', 'short Hinglish → Hinglish')
ok(detectReplyLang('How many sets should I do for pull-ups?') === 'english', 'English → English')
ok(detectReplyLang('સ્ક્વોટમાં ઘૂંટણ અંદર આવે છે') === 'gujarati', 'Gujarati script → Gujarati')
ok(detectReplyLang('घुटने में दर्द है') === 'hindi', 'Devanagari → Hindi')
ok(detectReplyLang('', 'gu') === 'gujarati' && detectReplyLang('', 'hi') === 'hindi' && detectReplyLang('', 'en') === 'english', 'empty text → app language')
ok(detectReplyLang('Is it ok to train to failure on bench press every day?') === 'english', 'English with "to"/"on" stays English')

const chat = buildChatPrompt({ messages: [{ role: 'user', text: 'hi' }, { role: 'coach', text: 'Hello' }, { role: 'user', text: 'Deadlift ke baad back pain kyu hota hai?' }], appLang: 'en' })
ok(chat.replyLang === 'hinglish' && /Hinglish/.test(chat.system), 'chat follows the LAST user message language')
ok(/Never diagnose/.test(chat.system) && /Never invent numbers/.test(chat.system), 'chat forbids diagnoses and invented numbers')
ok(/Do not mention prices/.test(chat.system), 'chat never talks prices')
ok(buildChatPrompt({ messages: Array.from({ length: 30 }, (_, i) => ({ role: 'user' as const, text: 'q' + i })) }).turns.length === 10, 'chat keeps only last 10 turns')

const nx = buildNextSessionPrompt({ log: '2026-11-29 · Push — Push-up: 12, 12, 10', appLang: 'gu' })
ok(nx.replyLang === 'gujarati' && NEXT_HEADERS.every((h) => nx.system.includes(h + ':')), 'next-session prompt has all headers + app language')
ok(/ONLY their workout log/.test(nx.system) && /Do not invent past sessions/.test(nx.system), 'next-session uses only the real log')

const fr = formCheckRules({ appLang: 'en', userText: 'mera squat kaisa hai bhai', isVideo: true })
ok(/Hinglish/.test(fr) && /video/.test(fr) && /CONFIDENCE/.test(fr) && /Do not invent joint angles/.test(fr) && /Never diagnose/.test(fr), 'form-check rules: language, video, confidence, no invented angles, no diagnosis')
ok(!/CONFIDENCE: low, medium or high, plus/.test(formCheckRules({ analyst: true })), 'analyst (Ask image) format keeps its own CONFIDENCE header')

const p = parseHeaders('FOCUS: Pull + core\nSESSION:\n- Pull-up — 4 × 6\n- Plank — 3 × 40s\n**PROGRESSION:** beat 6 reps\nWHY: last pull day was 4 days ago\nCONFIDENCE: medium', NEXT_HEADERS)
ok(p.parsed && p.sections.FOCUS === 'Pull + core' && /Plank/.test(p.sections.SESSION ?? '') && p.sections.PROGRESSION === 'beat 6 reps' && p.sections.CONFIDENCE === 'medium', 'next-session reply parses (inline + bold headers)')

const d = parseD31Analysis("WHAT I SEE\nSide view squat.\nQUICK VERDICT: Solid depth.\n**WHAT'S GOOD**\nNeutral spine.\nFIX THIS\nKnees cave.\nTECHNIQUE\nTripod foot.\nNEXT MOVE\nPush knees out.\nCONFIDENCE: medium — good light, full body visible")
ok(d.parsed && d.sections['QUICK VERDICT'] === 'Solid depth.' && /medium/.test(d.sections.CONFIDENCE ?? '') && d.sections["WHAT'S GOOD"] === 'Neutral spine.', 'form-check reply parses six headers + CONFIDENCE')
ok(!parseD31Analysis('Technique is fine overall').parsed && parseD31Analysis('Technique is fine overall').sections.TECHNIQUE === undefined, 'a normal sentence starting with "Technique" is not a header')

const log = buildLogSummary([
  { id: 'a', name: 'Pull', startedAt: '2026-11-28T10:00:00Z', durationSec: 1800, volumeKg: 0, source: 'player', exercises: [{ exId: 'pull-up', sets: [{ reps: 6, kg: 0, done: true }, { reps: 5, kg: 0, done: true }, { reps: 4, kg: 0, done: false }] }] },
  { id: 'b', name: 'Legs', startedAt: '2026-11-29T10:00:00Z', durationSec: 0, volumeKg: 0, source: 'player', exercises: [{ exId: 'squat', sets: [{ reps: 8, kg: 60, done: true }] }] },
], (id) => id)
ok(log.split('\n')[0].startsWith('2026-11-29 · Legs') && /squat: 8×60kg/.test(log) && /pull-up: 6, 5$/.test(log), 'log summary: newest first, only completed sets, real numbers')
ok(buildLogSummary([], (x) => x) === '', 'empty log → empty string (UI asks to log a workout first)')

if (failed) { console.log(`\n${failed} AI coach check(s) failed`); process.exit(1) }
console.log('\nAI coach checks passed')

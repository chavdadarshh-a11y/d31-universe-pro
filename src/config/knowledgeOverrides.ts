/**
 * Display-title fixes applied in postTitle() only.
 * Does not change Drive captions, file names, or the synced posts.json feed.
 *
 * #525 — Drive folder and files still say "Front Lever" (Front_Lever_Biomechanics
 * cover + PDFs). The cover photo is a back lever, so the on-screen title says Back Lever.
 */
export const KNOWLEDGE_TITLE_OVERRIDES: Partial<Record<number, Partial<Record<'en' | 'hi' | 'gu', string>>>> = {
  525: {
    en: 'Biomechanical Frontiers: Back Lever Physics and Digital Architecture',
  },
  // #544 (Drive folder 506) — Drive title typo "PRECHECHER" → "PREACHER".
  544: {
    en: 'OVERHEAD PREACHER',
  },
}

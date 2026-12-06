/**
 * Instagram posts #501–#509 (Darshan's own @d31.universe posts) shown FIRST in the Knowledge / Posts lists.
 * App-config only: the Drive folders and the 30-minute Drive sync (scripts/sync-knowledge.mjs) are untouched.
 * src/lib/igOverlay.ts applies this to the synced feed on every load, keyed by Drive FOLDER ID (not by number),
 * so a sync can never undo it or duplicate a post. Pure data, no imports (unit tests load it in Node).
 *
 *  • IG_ORDER        'asc' = #501 … #509 (default, the app-wide ascending rule). 'desc' = #509 first. One-line flip.
 *  • loop            true once public/media/ig/<number>.mp4 + .jpg exist (animated cover). Make them from a link with
 *                    scripts/ig/add-from-link.sh <number> <instagram-url>, then flip `loop` to true (501 and 502 are waiting).
 *  • video           the Instagram video itself plays in the post (public/media/ig/<number>-full.mp4) — for posts with no Drive folder.
 *  • driveId         the Drive folder that already holds this post's files. Several Drive folders can't share one number:
 *  • IG_RENUMBER     Drive folders whose own number clashes with an Instagram number get a display number after the highest Drive number.
 */
export const IG_ORDER: 'asc' | 'desc' = 'asc'

export interface IgPost {
  number: number
  kind: 'reel' | 'p'
  shortcode?: string
  title?: string
  caption?: string
  driveId?: string
  loop: boolean
  video?: boolean
}

export const IG_POSTS: IgPost[] = [
  { number: 501, kind: 'reel', driveId: '1IawLwloEYqNREqum4jwTvKYOCRX9LjFD', loop: false }, // DRAGON FLAG SKULL CRUSHERS — IG video not available yet
  { number: 502, kind: 'reel', driveId: '1uF_QkUN-7K1qskuZSsretSIGOAxM8_fQ', loop: false }, // FRONT SQUATS — IG video not available yet
  { number: 503, kind: 'reel', shortcode: 'DdP7qX0iqjB', driveId: '1fQjnZ9wu1j_A2wQpSi5S0DdPOtKM1bXP', loop: true }, // HANDSTAND
  { number: 504, kind: 'reel', shortcode: 'Ddi0jDrMVot', driveId: '1BE9MEGTmzzkDqTuS5WeLJCLrjCkbJTf8', loop: true }, // DUO
  { number: 505, kind: 'reel', shortcode: 'DeSxuypM6dH', driveId: '1aBC66KaT6q-C3G0l5ItgY1qgY9ktjRPz', loop: true }, // NO RULES NO LIMIT
  { number: 506, kind: 'reel', shortcode: 'Dev4_jEsfVc', title: 'SILENCE BEFORE THE STORM', caption: "SILENCE BEFORE THE STORM. \nThey think they know what's coming… they have NO IDEA. \n\nFull execution: COMING SOON.\n\nDo you have the mindset to witness what's next? Drop your thoughts below. \n\n#LegDay #BeltSquats #SquatDay #HardcoreGym #google", loop: true, video: true }, // no Drive folder
  { number: 507, kind: 'p', shortcode: 'DgFb1aijBiS', driveId: '1IrjFeCsua3MjoqtY3XJejSdoJ5yCJ43m', loop: true }, // Drive folder 511 "Loop stretching" merged here
  { number: 508, kind: 'reel', shortcode: 'DgVDBPLTLgv', title: 'UNCAGED BEAST', driveId: '14wsuA7_plJzuDcmg02Ijm35mf4jlWm6D', loop: true }, // Drive folder 599 (untitled) merged here
  { number: 509, kind: 'reel', shortcode: 'Dgd6LBrzoFZ', title: 'MOTU-PATLU', caption: "MOTU-PATLU \n#d31universe #darshanchavda #gymreels #workout #ahmedabad", loop: true, video: true }, // no Drive folder
]
export const IG_MIN = 501
export const IG_MAX = 509

/** Drive folders whose own number clashes with #506–#509 → shown after the highest Drive number (#543), original order kept. */
export const IG_RENUMBER: Record<string, number> = {
  '1-ny5HmPVmOifhnFsx8t4UnAb84mgD6Z2': 544, // Drive 506 OVERHEAD PRECHECHER
  '1uPHt77eFTuzTmb4ysqhpgCDYR-jp53ub': 545, // Drive 507 HUMAN FLAG
  '14oZyw3oAaYFtYCjbS-2zkFDPSTw2N6v9': 546, // Drive 508 Monochrome Reflections in the Locker Room
  '1CYSQ3gf8onf56ds21IIuJBrH5RZ9UoB6': 547, // Drive 509 D31 Universe Biomechanical Curl Analysis
}

/** Old links: Drive folder 511 → #507, folder 599 → #508 (those numbers no longer exist). */
export const IG_LEGACY_ALIAS: Record<string, number> = { '511': 507, '599': 508 }

export const igPostUrl = (p: Pick<IgPost, 'kind' | 'shortcode'>) => (p.shortcode ? `https://www.instagram.com/${p.kind}/${p.shortcode}/` : '')

/** Posts whose public/media/ig/<n>-t.jpg + <n>-t.mp4 exist: a still and a 3 s muted loop cut from the ORIGINAL Instagram
 *  media at its true aspect ratio (reels 9:16 vertical, #504 / #507 horizontal). The Posts mosaic reads each item's real
 *  orientation from these files (naturalWidth/Height, videoWidth/Height); the 16:9 <n>.jpg/.mp4 cascade loops stay as they are. */
export const IG_TRUE_ASPECT: number[] = [503, 504, 505, 506, 507, 508, 509,
  601, 602, 603, 604, 605, 606, 607, 608, 609, 610, 611, 612, 613,
  614, 615, 616, 617, 618, 619, 620, 621, 622, 623, 624, 625, 626, 627] // #601+ = coaching videos (config/coachPosts.ts)

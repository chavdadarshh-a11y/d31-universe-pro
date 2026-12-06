/**
 * Darshan's own photos from the Drive folder "Background d31" (116 of 118 files; 2 skipped:
 * a private family photo and an app screenshot). Files live in public/media/shoot/<id>.webp
 * (≤1200px) and <id>-sm.webp (520px thumb). "blueprint" = his D31 visual-coach infographics.
 */
export type ShootCat = 'brand' | 'skills' | 'strength' | 'physique' | 'blueprint'
export type ShootPhoto = { id: string; cat: ShootCat; title: string; w: number; h: number; exId?: string }
/** Near-duplicate stills kept on disk (exercise images use them) but not listed twice in the Shoot gallery: 056 = same photo as 079, 022 = same pose as 021. */
export const SHOOT_GALLERY_HIDE = new Set(['056', '022'])
/** t249: the ~35% strongest "aura" shoot photos stay fully visible (picked by eye from the contact sheet: stage, physique, skills, heavy lifts, hex-light gym).
 *  Every other synced shoot photo shows blurred behind a gold/cyan "Launching soon" overlay until its drop. Owner uploads (u:…) always stay visible. */
export const SHOOT_AURA = new Set([
  '016', '043', '044', '045', '047', '075', '087', '088', '093', '100', '101', '015', '042', '014', '021', '092', '036', // physique
  '031', '034', '068', '067', '081', '089', '086', '084', // skills
  '029', '030', '032', '059', '074', '076', '097', '048', '090', '079', // strength
  '023', '038', '041', '077', '018', // brand
])
export const shootTeaser = (id: string) => !id.startsWith('u:') && !SHOOT_AURA.has(id)
export const SHOOT_CATS: ShootCat[] = ['brand', 'skills', 'strength', 'physique', 'blueprint']

export const SHOOT: ShootPhoto[] = [
  { id: '018', cat: 'brand', title: "Portrait · outdoor", w: 1200, h: 674 },
  { id: '019', cat: 'brand', title: "Gym portrait", w: 1200, h: 800 },
  { id: '020', cat: 'brand', title: "Gym portrait", w: 1200, h: 800 },
  { id: '023', cat: 'brand', title: "D31 gym · hex lights", w: 1200, h: 800 },
  { id: '024', cat: 'brand', title: "D31 gym · hex lights", w: 1200, h: 800 },
  { id: '025', cat: 'brand', title: "D31 gym · hex lights", w: 1200, h: 800 },
  { id: '026', cat: 'brand', title: "D31 gym · hex lights", w: 1200, h: 800 },
  { id: '027', cat: 'brand', title: "D31 gym · hex lights", w: 1200, h: 800 },
  { id: '038', cat: 'brand', title: "Lifestyle portrait", w: 856, h: 1200 },
  { id: '039', cat: 'brand', title: "Lifestyle portrait", w: 630, h: 840 },
  { id: '040', cat: 'brand', title: "Lifestyle portrait", w: 630, h: 840 },
  { id: '041', cat: 'brand', title: "Lifestyle portrait", w: 810, h: 1080 },
  { id: '046', cat: 'brand', title: "Gym · with a friend", w: 868, h: 1200 },
  { id: '077', cat: 'brand', title: "Street portrait", w: 674, h: 1200 },
  { id: '031', cat: 'skills', title: "Back lever", w: 800, h: 1200, exId: 'back-lever' },
  { id: '034', cat: 'skills', title: "Middle split", w: 1200, h: 1064, exId: 'middle-split' },
  { id: '067', cat: 'skills', title: "Human flag · stall bars", w: 675, h: 1200, exId: 'human-flag-progression' },
  { id: '068', cat: 'skills', title: "Freestanding handstand", w: 675, h: 1200, exId: 'freestanding-handstand' },
  { id: '069', cat: 'skills', title: "Freestanding handstand", w: 675, h: 1200, exId: 'freestanding-handstand' },
  { id: '070', cat: 'skills', title: "Freestanding handstand", w: 675, h: 1200, exId: 'freestanding-handstand' },
  { id: '071', cat: 'skills', title: "Freestanding handstand", w: 675, h: 1200, exId: 'freestanding-handstand' },
  { id: '072', cat: 'skills', title: "Middle split", w: 1200, h: 675, exId: 'middle-split' },
  { id: '081', cat: 'skills', title: "Deficit handstand push-up", w: 800, h: 1200, exId: 'handstand-push-up' },
  { id: '084', cat: 'skills', title: "Standing balance stretch", w: 744, h: 1200 },
  { id: '086', cat: 'skills', title: "Deficit handstand push-up", w: 675, h: 1200, exId: 'handstand-push-up' },
  { id: '089', cat: 'skills', title: "Outdoor training", w: 537, h: 1200 },
  { id: '029', cat: 'strength', title: "Front squat · top view", w: 800, h: 1200, exId: 'front-squat' },
  { id: '030', cat: 'strength', title: "Front squat", w: 800, h: 1200, exId: 'front-squat' },
  { id: '032', cat: 'strength', title: "Split squat", w: 675, h: 1200, exId: 'bulgarian-split-squat' },
  { id: '033', cat: 'strength', title: "Split squat", w: 677, h: 1200, exId: 'bulgarian-split-squat' },
  { id: '048', cat: 'strength', title: "Dumbbell hinge", w: 900, h: 1200, exId: 'romanian-deadlift' },
  { id: '049', cat: 'strength', title: "Dumbbell hinge", w: 691, h: 1200, exId: 'romanian-deadlift' },
  { id: '055', cat: 'strength', title: "Nordic curl", w: 1200, h: 667, exId: 'nordic-negative' },
  { id: '056', cat: 'strength', title: "B-stance RDL · barbell", w: 1200, h: 674, exId: 'b-stance-rdl' },
  { id: '057', cat: 'strength', title: "Deadlift", w: 1200, h: 674, exId: 'deadlift' },
  { id: '059', cat: 'strength', title: "Back squat", w: 740, h: 1024, exId: 'back-squat' },
  { id: '064', cat: 'strength', title: "Deadlift lockout", w: 1200, h: 664, exId: 'deadlift' },
  { id: '065', cat: 'strength', title: "Back squat · rack", w: 1200, h: 675, exId: 'back-squat' },
  { id: '066', cat: 'strength', title: "Back squat · rack", w: 1200, h: 676, exId: 'back-squat' },
  { id: '074', cat: 'strength', title: "Leg machine", w: 676, h: 1200 },
  { id: '076', cat: 'strength', title: "Cable fly", w: 800, h: 1200 },
  { id: '079', cat: 'strength', title: "Single-leg RDL · barbell", w: 1200, h: 675, exId: 'single-leg-rdl-loaded' },
  { id: '080', cat: 'strength', title: "Dips", w: 1200, h: 674, exId: 'dips' },
  { id: '085', cat: 'strength', title: "Band walk", w: 675, h: 1200 },
  { id: '090', cat: 'strength', title: "Lat pulldown", w: 675, h: 1200, exId: 'lat-pulldown' },
  { id: '091', cat: 'strength', title: "Lat pulldown", w: 675, h: 1200, exId: 'lat-pulldown' },
  { id: '096', cat: 'strength', title: "Nordic curl", w: 1080, h: 600, exId: 'nordic-curl' },
  { id: '097', cat: 'strength', title: "Squat · reel", w: 733, h: 1200, exId: 'back-squat' },
  { id: '098', cat: 'strength', title: "Squat · reel", w: 733, h: 1200, exId: 'back-squat' },
  { id: '016', cat: 'physique', title: "Physique", w: 1080, h: 1080 },
  { id: '021', cat: 'physique', title: "Back pose", w: 733, h: 1200 },
  { id: '022', cat: 'physique', title: "Back pose", w: 733, h: 1200 },
  { id: '035', cat: 'physique', title: "Gym · back", w: 900, h: 1200 },
  { id: '036', cat: 'physique', title: "Mirror flex", w: 900, h: 1200 },
  { id: '037', cat: 'physique', title: "Forearm", w: 900, h: 1200 },
  { id: '043', cat: 'physique', title: "Physique pose", w: 1030, h: 1200 },
  { id: '044', cat: 'physique', title: "Physique pose", w: 800, h: 1200 },
  { id: '045', cat: 'physique', title: "Physique pose", w: 800, h: 1200 },
  { id: '047', cat: 'physique', title: "Physique pose", w: 675, h: 1200 },
  { id: '075', cat: 'physique', title: "Back · gym", w: 900, h: 1200 },
  { id: '087', cat: 'physique', title: "Physique · side", w: 537, h: 1200 },
  { id: '088', cat: 'physique', title: "On stage", w: 689, h: 1200 },
  { id: '092', cat: 'physique', title: "Wings mirror", w: 537, h: 1200 },
  { id: '093', cat: 'physique', title: "Outdoor flex", w: 537, h: 1200 },
  { id: '094', cat: 'physique', title: "Physique · back", w: 537, h: 1200 },
  { id: '100', cat: 'physique', title: "BEAST tank", w: 880, h: 1200 },
  { id: '101', cat: 'physique', title: "Neon gym", w: 977, h: 1200 },
  { id: '000', cat: 'physique', title: "Physique · back", w: 676, h: 1200 },
  { id: '014', cat: 'physique', title: "Biceps", w: 1080, h: 1080 },
  { id: '015', cat: 'physique', title: "Portrait · tee", w: 1080, h: 1080 },
  { id: '017', cat: 'physique', title: "Physique · back", w: 675, h: 1200 },
  { id: '042', cat: 'physique', title: "Plate pose", w: 900, h: 1200 },
  { id: '095', cat: 'physique', title: "Physique · back", w: 807, h: 1200 },
  { id: '002', cat: 'blueprint', title: "Back squat blueprint", w: 764, h: 1200 },
  { id: '003', cat: 'blueprint', title: "Back squat blueprint", w: 764, h: 1200 },
  { id: '004', cat: 'blueprint', title: "Back squat blueprint", w: 764, h: 1200 },
  { id: '005', cat: 'blueprint', title: "Horizontal suspension blueprint", w: 800, h: 1200 },
  { id: '006', cat: 'blueprint', title: "Horizontal suspension blueprint", w: 800, h: 1200 },
  { id: '007', cat: 'blueprint', title: "Horizontal suspension blueprint", w: 1200, h: 675 },
  { id: '008', cat: 'blueprint', title: "Anatomy art", w: 675, h: 1200 },
  { id: '009', cat: 'blueprint', title: "Preacher curl · visual coach", w: 992, h: 1081 },
  { id: '010', cat: 'blueprint', title: "Preacher curl · visual coach", w: 992, h: 1081 },
  { id: '011', cat: 'blueprint', title: "Preacher curl · visual coach", w: 992, h: 1081 },
  { id: '012', cat: 'blueprint', title: "Preacher curl · visual coach", w: 992, h: 1081 },
  { id: '013', cat: 'blueprint', title: "Preacher curl · visual coach", w: 992, h: 1081 },
  { id: '028', cat: 'blueprint', title: "Front squat blueprint", w: 1200, h: 672, exId: 'front-squat' },
  { id: '050', cat: 'blueprint', title: "Execution checklist", w: 1200, h: 654 },
  { id: '051', cat: 'blueprint', title: "Flight check", w: 1200, h: 675 },
  { id: '052', cat: 'blueprint', title: "Pole handstand blueprint", w: 1200, h: 675 },
  { id: '053', cat: 'blueprint', title: "Pole handstand blueprint", w: 1200, h: 675 },
  { id: '054', cat: 'blueprint', title: "Vertical pull blueprint", w: 1200, h: 670 },
  { id: '058', cat: 'blueprint', title: "The fulcrum", w: 1200, h: 673 },
  { id: '060', cat: 'blueprint', title: "Human flag blueprint", w: 1078, h: 608, exId: 'human-flag-progression' },
  { id: '061', cat: 'blueprint', title: "Back squat blueprint", w: 1018, h: 574 },
  { id: '062', cat: 'blueprint', title: "Back squat blueprint", w: 1042, h: 588 },
  { id: '063', cat: 'blueprint', title: "Horizontal suspension blueprint", w: 1038, h: 584 },
  { id: '073', cat: 'blueprint', title: "Preacher curl · visual coach", w: 675, h: 1200 },
  { id: '078', cat: 'blueprint', title: "Deadlift lockout blueprint", w: 1200, h: 675, exId: 'deadlift' },
  { id: '082', cat: 'blueprint', title: "Back squat blueprint", w: 1200, h: 676 },
  { id: '083', cat: 'blueprint', title: "Reverse biceps (Hindi)", w: 1200, h: 670 },
  { id: '102', cat: 'blueprint', title: "Reverse-preacher triceps", w: 1200, h: 670 },
  { id: '103', cat: 'blueprint', title: "Reverse-preacher triceps", w: 1200, h: 670 },
  { id: '104', cat: 'blueprint', title: "Split blueprint", w: 1200, h: 670 },
  { id: '105', cat: 'blueprint', title: "Design for the nervous system", w: 1200, h: 670 },
  { id: '106', cat: 'blueprint', title: "Kinetic chain", w: 1200, h: 670 },
  { id: '107', cat: 'blueprint', title: "Split blueprint", w: 1200, h: 670 },
  { id: '108', cat: 'blueprint', title: "Split blueprint", w: 1200, h: 670 },
  { id: '109', cat: 'blueprint', title: "Ultimate control", w: 1200, h: 670 },
  { id: '110', cat: 'blueprint', title: "Architecture of strength", w: 1200, h: 670 },
  { id: '111', cat: 'blueprint', title: "Performance sanctuary", w: 1200, h: 670 },
  { id: '112', cat: 'blueprint', title: "Deficit HSPU blueprint", w: 1200, h: 670, exId: 'handstand-push-up' },
  { id: '113', cat: 'blueprint', title: "Extreme load physiology", w: 1200, h: 670 },
  { id: '114', cat: 'blueprint', title: "Extreme load physiology", w: 1200, h: 670 },
  { id: '115', cat: 'blueprint', title: "Unilateral mastery", w: 1200, h: 670, exId: 'single-leg-rdl-loaded' },
  { id: '116', cat: 'blueprint', title: "Eccentric load", w: 1200, h: 670 },
  { id: '117', cat: 'blueprint', title: "Blueprint summary", w: 1200, h: 670 },
]

export const shootName = (id: string) => `shoot/${id}`

/** Exercise header photos taken from the shoot (clean photos only — no infographics). */
export const EX_MEDIA: Record<string, string> = {
  'back-squat': 'shoot/059', 'front-squat': 'shoot/030', 'bulgarian-split-squat': 'shoot/032', deadlift: 'shoot/057',
  'romanian-deadlift': 'shoot/048', 'b-stance-rdl': 'shoot/056', 'single-leg-rdl-loaded': 'shoot/079', 'nordic-negative': 'shoot/055',
  'lat-pulldown': 'shoot/090', dips: 'shoot/080', 'freestanding-handstand': 'shoot/068', 'handstand-push-up': 'shoot/081',
  'human-flag-progression': 'shoot/067', 'straddle-human-flag': 'shoot/067', 'middle-split': 'shoot/034',
}

/** Exercise id → looping clip cut from Darshan's own Drive videos (public/media/clips). */
export const EX_CLIPS: Record<string, string> = {
  deadlift: 'deadlift', 'human-flag-progression': 'human-flag-progression',
  'monkey-bar-traverse': 'monkey-bar-traverse', 'inverted-hang': 'inverted-hang',
  'back-squat': 'back-squat', 'bulgarian-split-squat': 'bulgarian-split-squat', 'hip-thrust': 'hip-thrust',
  'lat-pulldown': 'lat-pulldown', 'preacher-curl': 'preacher-curl', 'overhead-press': 'overhead-press',
  'triceps-pushdown': 'triceps-pushdown', headstand: 'headstand',
  'hanging-knee-raise': 'hanging-knee-raise', 'pec-deck': 'pec-deck', 'battle-ropes': 'battle-ropes',
  'seated-cable-row': 'seated-cable-row', 'dumbbell-bench-press': 'dumbbell-bench-press',
  'face-pull': 'face-pull', 'barbell-row': 'barbell-row', 'pull-up': 'pull-up',
}

/** Today hero rotation (sharp, full-body, no overlays). */
// near-duplicates removed: shoot/056 + sl-rdl (same RDL photo as shoot/079), shoot/064 (same deadlift photo as shoot/057)
export const HERO_ROTATION = ['shoot/023', 'shoot/079', 'shoot/019', 'shoot/072', 'shoot/057']

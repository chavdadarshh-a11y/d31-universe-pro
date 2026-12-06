/**
 * Knowledge mosaic tiles: Darshan's REAL photo or video for each post, never an AI poster (t236u: "vo sabhi AI posters
 * remove karo"). Pure data, no imports (unit tests load it in Node). Only the mosaic on #/knowledge reads this; the post
 * pages, Library > Learn, the Home cascade and the Home latest-post card are not affected, and no post is deleted.
 *
 *  • photo  Drive file id of a real camera photo from the post's own folder
 *  • clip   public/media/mosaic/<n>-m.jpg + <n>-m.mp4: still + 3 s loop cut from his real footage (true shape, no text)
 *  • reel   the post's own public/media/ig/<n>-t.jpg + <n>-t.mp4 (true-shape cut of his real Instagram / coaching video)
 *  • hide   no real media of his: AI-made infographic slides, AI-generated people, AI-edited / "Dola AI" frames → not in the mosaic
 *
 * Posts not listed: a coaching / Instagram post with its own -t files → reel; else the first photo whose file name is a
 * camera name (IMG_…, DW…, VID_…, PXL_…, DSC…) and that is not in config/postBlur.ts and not gemini_/grok_/Create_a_/
 * poster/cover/infographic → photo; else hidden from the mosaic. (Checked tile by tile on 2026-12-06.)
 */
export type MosaicPick = { photo: string } | 'clip' | 'reel' | 'hide'

export const MOSAIC_MEDIA: Record<number, MosaicPick> = {
  501: { photo: '10-ornVGSjEK2JF_zEEMWRzBWqjD6BMkD' }, // IMG_20260802_203802.jpg — real barbell photo (cover IMG_…png kept off)
  502: { photo: '1oOCGnj_DqZprXLkWwLK_-zt0DTdmNBm5' }, // DW703381 — real front-squat shoot (cover was the 'PHYSICS OF THE FRONT SQUAT' AI slide)
  503: 'reel', // real handstand reel
  504: { photo: '1Dpzc3LjhL12I2wOeJolKxuegUCyF5Gml' }, // DW709502 — real straddle shoot (reel mixes in AI slides; cover AI-edited)
  505: 'reel', // real split-squat reel (first 4 s, no text)
  506: 'clip', // real belt-squat reel from 5 s (the opening 'TO BE CONTINUE' title skipped)
  507: 'hide', // 'THE NEON PROTOCOL' carousel = AI slides only; Drive videos are AI explainers
  508: 'clip', // real cage reel from 13 s (collage / title frames skipped)
  509: 'clip', // real reel, top caption cropped off
  510: 'hide', // only AI PDF slides
  512: 'hide', // only a "Dola AI" frame + AI explainer video
  513: 'hide', // AI explainer video only
  514: 'hide', // grok_ AI image
  515: { photo: '1KYEHoK0QWxS19ATAdpcW4fNDZ8KI2VVD' }, // DW703230 — real double-biceps photo
  516: 'hide', 517: 'hide', 518: 'hide', 519: 'hide', 520: 'hide', 521: 'hide', 522: 'hide', 523: 'hide', 525: 'hide', 526: 'hide', // AI slides only
  524: { photo: '1vSSiHI0NOrD25X0VLwSNS7a2BDJ0TZkd' }, // IMG_20260319_105557 — real barbell squat photo
  528: 'hide', // AI-generated man bench-pressing (not Darshan)
  536: 'hide', // AI-generated riverfront human flag (not Darshan)
  538: 'hide', // AI-generated red-haired man on preacher curl (not Darshan)
  543: { photo: '1K8ago-I2kaMmZJBphTAPtTTt24oo3AHo' }, // DW709517 — real white-background studio portrait
  544: 'clip', // real reverse-preacher triceps video IMG_1363.MOV (GYM MODE ON) — photos are AI slides / AI frames
  545: { photo: '1pX8zvWxMaWYaXfQ1Lvnrguh1GKLf1hfr' }, // real human-flag screenshot from his video
  546: 'hide', // screenshot of an AI document + AI PDFs
  547: { photo: '1ABwhaBzESC0fMVDi2xgFUWFQilinaBxw' }, // IMG_20240602 — real biceps photo
}

/** File names that are never a real photo. */
export const AI_NAME = /(gemini_|grok_|create_a_|poster|cover|infographic|slide|masterclass|blueprint|chatgpt|dall|midjourney|file_0000|retouch)/i
/** Camera-style names that may be used automatically for a new post. */
export const CAMERA_NAME = /^(IMG|DW|VID|PXL|DSC)[_\d-]/i

/** Hashtag tabs on the mosaic: his own post categories (from the post's tags / title). */
export const MOSAIC_TAGS: { tag: string; match: RegExp }[] = [
  { tag: 'calisthenics', match: /handstand|flag|dragon|lever|pull-?up|muscle-?up|planche|inver|calisthen/i },
  { tag: 'weighttraining', match: /squat|deadlift|curl|tricep|bicep|barbell|bench|press|pullover|preacher|overhead|dumbbell|leg ?day|strength/i },
  { tag: 'mobility', match: /stretch|flexib|mobility|duo|straddle|split|yoga|loop|asana/i },
  { tag: 'posing', match: /pose|posing|black and white|monochrome|portrait/i },
  { tag: 'boxing', match: /boxing|pad/i },
  { tag: 'clients', match: /client|group|ladder|battle ?rope|box ?jump|coach/i },
]

/** Real width ÷ height of every mosaic media, measured from the files, so the very first layout is already right (before any image has loaded). Reels #601+ are 9:16 (≈0.562). */
export const AR_SEED: Record<string, number> = {
  "10-ornVGSjEK2JF_zEEMWRzBWqjD6BMkD": 1.773,
  "1oOCGnj_DqZprXLkWwLK_-zt0DTdmNBm5": 0.667,
  "ig503": 0.562,
  "1Dpzc3LjhL12I2wOeJolKxuegUCyF5Gml": 1.499,
  "ig505": 0.562,
  "m506": 0.562,
  "m508": 0.562,
  "m509": 0.704,
  "1KYEHoK0QWxS19ATAdpcW4fNDZ8KI2VVD": 0.667,
  "1vSSiHI0NOrD25X0VLwSNS7a2BDJ0TZkd": 0.722,
  "1K8ago-I2kaMmZJBphTAPtTTt24oo3AHo": 0.667,
  "m544": 0.562,
  "1pX8zvWxMaWYaXfQ1Lvnrguh1GKLf1hfr": 0.448,
  "1ABwhaBzESC0fMVDi2xgFUWFQilinaBxw": 0.6
}

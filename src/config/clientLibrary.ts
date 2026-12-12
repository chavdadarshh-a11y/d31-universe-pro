/**
 * Client Library (t275u): every post numbered AFTER #600 lives in its own library, "Client" (#/client).
 * Today these are Darshan's client coaching videos #601–#627 (config/coachPosts.ts: pad boxing, agility ladder, battle ropes, client drills).
 * Pure data, no imports (unit tests load it in Node).
 *
 *  • CLIENT_FROM          first post number that belongs to the Client library (601 = "after 600")
 *  • CLIENT_IN_MAIN_FEED  false → #601+ show only in the Client library (Knowledge screen + Library › Learn list #501–#600).
 *                         true  → they also stay in those lists (one-line flip). The Home posts mosaic is never affected by this flag.
 */
export const CLIENT_FROM = 601
export const CLIENT_IN_MAIN_FEED = false

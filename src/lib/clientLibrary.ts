/** Client Library helpers (pure — unit-tested in Node): which posts belong to the separate "Client" library (#601+). */
import { CLIENT_FROM, CLIENT_IN_MAIN_FEED } from '../config/clientLibrary.ts'
type P = { number?: unknown; rawName?: unknown }
/** #601+ by its own number. A Drive folder the overlay had to move past #600 (e.g. empty 544–547 → 628–631) keeps its old folder number in rawName → it is NOT a client post. */
export const isClientPost = (p: P) => {
  if (!(Number(p.number) >= CLIENT_FROM)) return false
  const raw = parseInt(String(p.rawName ?? ''), 10)
  return !(Number.isFinite(raw) && raw !== Number(p.number))
}
/** posts for the Knowledge screen + Library › Learn (#501–#600, plus #601+ only when CLIENT_IN_MAIN_FEED) */
export const mainPosts = <T extends P>(ps: T[]) => (CLIENT_IN_MAIN_FEED ? ps : ps.filter((p) => !isClientPost(p)))
/** posts for the Client library (#601+) */
export const clientPosts = <T extends P>(ps: T[]) => ps.filter(isClientPost)
/** the list a post's ‹ › arrows walk through: its own library */
export const libraryOf = <T extends P>(ps: T[], number: number) => (number >= CLIENT_FROM ? clientPosts(ps) : mainPosts(ps))

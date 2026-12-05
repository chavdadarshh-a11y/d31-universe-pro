/**
 * THE ONE PLACE for daily usage limits per tier (t204u/t205u).
 * Every new account gets 14 days of full access (trial, server-side — see pricing.json → trial and
 * migration 0015). After that the account's real tier applies. Guests (no account) use `free`.
 * Signed-in users are counted on the server (migration 0016 → use_limit; caps mirrored there, a test keeps them equal).
 * `null` means "no cap for this tier" (full access). Daily counters reset at local midnight.
 * No tier is "unlimited" in the copy — Platinum simply has the highest limits.
 */
import type { PlanId } from '../types'

export type LimitKey = 'scans' | 'coach' | 'clips' | 'pdfs' | 'photos'

export type TierLimits = {
  /** Squat Check / camera challenges + photo form checks, per day */
  scans: number
  /** AI Coach questions, per day */
  coach: number
  /** Full exercise clips opened in the Library, per day (previews are always free) */
  clips: number
  /** Full Knowledge PDFs opened per day (guests included); the rest show a locked card. null = all PDFs */
  pdfs: number | null
  /** Knowledge post photos opened full size per day */
  photos: number
  /** Darshan's personal shoot photos (Library → Shoot) */
  shoot: boolean
  pdfPreviewPages: number
  /** Knowledge videos play only the first N seconds. null = full videos */
  videoPreviewSec: number | null
  /** Program weeks that can be started. null = every week */
  programWeeks: number | null
}

export const LIMITS: Record<PlanId, TierLimits> = {
  free: { scans: 3, coach: 3, clips: 2, pdfs: 3, photos: 6, shoot: false, pdfPreviewPages: 2, videoPreviewSec: 30, programWeeks: 1 },
  pro: { scans: 10, coach: 15, clips: 20, pdfs: 5, photos: 30, shoot: false, pdfPreviewPages: 2, videoPreviewSec: null, programWeeks: 4 },
  gold: { scans: 25, coach: 40, clips: 60, pdfs: null, photos: 80, shoot: false, pdfPreviewPages: 2, videoPreviewSec: null, programWeeks: null },
  platinum: { scans: 50, coach: 100, clips: 150, pdfs: null, photos: 200, shoot: true, pdfPreviewPages: 2, videoPreviewSec: null, programWeeks: null },
}

/** Order used to suggest the next tier in a limit-hit prompt. */
export const NEXT_TIER: Record<PlanId, PlanId | null> = { free: 'pro', pro: 'gold', gold: 'platinum', platinum: null }

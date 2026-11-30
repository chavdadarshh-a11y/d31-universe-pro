/**
 * Owner-only: give a signed-up user a free tier for N days and take it back (supabase/migrations/0014_tier_grants.sql).
 * The server checks the owner (owner_emails) in every RPC; the UI only shows these controls to the owner too.
 * Expiry is by date on the server (expires_at > now()), so nothing has to run when the period ends.
 */
import { supabase } from './supabase'
import { isLive } from './env'
import type { PlanId } from '../types'

export type TierGrant = { user_id: string; tier: PlanId; starts_at: string; expires_at: string }
export const GRANT_DAYS = [7, 15, 30, 60, 90] as const
export const GRANT_DEFAULT_DAYS = 30

export async function ownerGrants(): Promise<Record<string, TierGrant> | null> {
  if (!supabase || !isLive) return null
  const { data, error } = await supabase.rpc('owner_tier_grants')
  const d = data as { ok?: boolean; grants?: TierGrant[] } | null
  if (error || !d?.ok) return null
  const out: Record<string, TierGrant> = {}
  for (const g of d.grants ?? []) out[g.user_id] = g
  return out
}

export async function grantTier(userId: string, days: number, tier: PlanId = 'platinum'): Promise<{ ok: boolean; expires_at?: string }> {
  if (!supabase) return { ok: false }
  const { data, error } = await supabase.rpc('owner_grant_tier', { p_user: userId, p_tier: tier, p_days: days })
  const d = data as { ok?: boolean; expires_at?: string } | null
  return error || !d?.ok ? { ok: false } : { ok: true, expires_at: d.expires_at }
}

export async function revokeTier(userId: string): Promise<boolean> {
  if (!supabase) return false
  const { data, error } = await supabase.rpc('owner_revoke_tier', { p_user: userId })
  return !error && !!(data as { ok?: boolean } | null)?.ok
}

/**
 * Who sees the AI-blurred Post photos clear (config/postBlur.ts): only the owner. Live builds ask the server
 * (is_owner RPC → owner_emails, same check as Shoot); demo builds without Supabase use the local owner email.
 * One answer per signed-in account, shared by every photo on screen.
 */
import { useEffect, useState } from 'react'
import { useApp } from '../store/app'
import { isLive } from './env'
import { isOwner } from './owner'
import { checkShootOwner } from './shoot'

const known = new Map<string, boolean>()
const pending = new Map<string, Promise<boolean>>()

function ask(key: string): Promise<boolean> {
  let p = pending.get(key)
  if (!p) {
    p = checkShootOwner().then((v) => { known.set(key, v); return v }).finally(() => pending.delete(key))
    pending.set(key, p)
  }
  return p
}

/** True only for the owner: blurred Post photos are shown clear (with a small "Blurred for users" tag). */
export function useSeesBlurredPhotos(): boolean {
  const user = useApp((s) => s.user)
  const key = user ? `${user.provider ?? 'local'}:${user.id}` : ''
  const local = !isLive && isOwner(user)
  const [ok, setOk] = useState(() => local || (!!key && known.get(key) === true))
  useEffect(() => {
    let on = true
    if (!user) { setOk(false); return }
    if (!isLive) { setOk(isOwner(user)); return }
    if (user.provider !== 'supabase') { setOk(false); return }
    const k = known.get(key)
    if (k !== undefined) { setOk(k); return }
    ask(key).then((v) => on && setOk(v)).catch(() => on && setOk(false))
    return () => { on = false }
  }, [key]) // eslint-disable-line react-hooks/exhaustive-deps
  return ok
}

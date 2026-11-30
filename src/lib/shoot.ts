/**
 * Library → Shoot: owner uploads + hidden list (Supabase, migration 0013).
 * Everyone reads shoot_items / shoot_hidden; only the owner can write (RLS + storage policies use public.is_owner()).
 * The app only ever uses the user's own session with the publishable key.
 */
import { env } from './env'
import { supabase } from './supabase'

export const SHOOT_MAX_MB = 50
export type ShootRemote = { id: string; url: string; path: string; type: 'image' | 'video'; caption: string; w: number; h: number; created_at: string }

export async function loadShootRemote(): Promise<{ items: ShootRemote[]; hidden: string[] }> {
  if (!supabase) return { items: [], hidden: [] }
  try {
    const [a, b] = await Promise.all([
      supabase.from('shoot_items').select('id,url,path,type,caption,w,h,created_at').order('created_at', { ascending: false }).limit(500),
      supabase.from('shoot_hidden').select('item_id').limit(2000),
    ])
    return { items: (a.data as ShootRemote[] | null) ?? [], hidden: ((b.data as { item_id: string }[] | null) ?? []).map((r) => r.item_id) }
  } catch {
    return { items: [], hidden: [] }
  }
}

/** Server truth (owner_emails) — the controls only show when this says yes; the database enforces it anyway. */
export async function checkShootOwner(): Promise<boolean> {
  if (!supabase) return false
  try {
    const { data: s } = await supabase.auth.getSession()
    if (!s.session) return false
    const { data, error } = await supabase.rpc('is_owner')
    return !error && data === true
  } catch {
    return false
  }
}

function mediaSize(file: File, video: boolean): Promise<{ w: number; h: number }> {
  return new Promise((res) => {
    const url = URL.createObjectURL(file)
    const done = (w: number, h: number) => { URL.revokeObjectURL(url); res({ w: Math.max(1, Math.round(w || 1)), h: Math.max(1, Math.round(h || 1)) }) }
    if (video) {
      const v = document.createElement('video')
      v.preload = 'metadata'; v.muted = true
      v.onloadedmetadata = () => done(v.videoWidth || 9, v.videoHeight || 16)
      v.onerror = () => done(9, 16)
      v.src = url
    } else {
      const i = new Image()
      i.onload = () => done(i.naturalWidth, i.naturalHeight)
      i.onerror = () => done(4, 5)
      i.src = url
    }
  })
}

export type UploadError = 'type' | 'size' | 'auth' | 'fail'

/** Upload one photo/video to the public 'shoot' bucket (with progress), then add its row. */
export async function uploadShoot(file: File, onProgress: (pct: number) => void): Promise<ShootRemote> {
  if (!supabase) throw new Error('fail' satisfies UploadError)
  const video = file.type.startsWith('video/')
  if (!video && !file.type.startsWith('image/')) throw new Error('type' satisfies UploadError)
  if (file.size > SHOOT_MAX_MB * 1048576) throw new Error('size' satisfies UploadError)
  const { data: s } = await supabase.auth.getSession()
  const token = s.session?.access_token
  if (!token) throw new Error('auth' satisfies UploadError)
  const { w, h } = await mediaSize(file, video)
  const ext = (file.name.split('.').pop() || (video ? 'mp4' : 'jpg')).toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 5) || 'bin'
  const path = `${new Date().toISOString().slice(0, 10)}/${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}.${ext}`
  await new Promise<void>((resolve, reject) => {
    const x = new XMLHttpRequest()
    x.open('POST', `${env.supabaseUrl}/storage/v1/object/shoot/${path}`)
    x.setRequestHeader('Authorization', `Bearer ${token}`)
    x.setRequestHeader('apikey', env.supabaseAnonKey)
    x.setRequestHeader('x-upsert', 'false')
    x.setRequestHeader('cache-control', '31536000')
    if (file.type) x.setRequestHeader('Content-Type', file.type)
    x.upload.onprogress = (e) => { if (e.lengthComputable) onProgress(Math.min(99, Math.round((e.loaded / e.total) * 100))) }
    x.onload = () => (x.status >= 200 && x.status < 300 ? resolve() : reject(new Error(x.status === 413 ? 'size' : x.status === 403 || x.status === 401 ? 'auth' : 'fail')))
    x.onerror = () => reject(new Error('fail'))
    x.send(file)
  })
  const url = supabase.storage.from('shoot').getPublicUrl(path).data.publicUrl
  const caption = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim().slice(0, 120)
  const { data, error } = await supabase.from('shoot_items').insert({ url, path, type: video ? 'video' : 'image', caption, w, h }).select('id,url,path,type,caption,w,h,created_at').single()
  if (error || !data) { await supabase.storage.from('shoot').remove([path]).catch(() => {}); throw new Error('fail') }
  onProgress(100)
  return data as ShootRemote
}

export async function deleteShootItem(it: Pick<ShootRemote, 'id' | 'path'>): Promise<boolean> {
  if (!supabase) return false
  const { error, count } = await supabase.from('shoot_items').delete({ count: 'exact' }).eq('id', it.id)
  if (error || !count) return false
  await supabase.storage.from('shoot').remove([it.path]).catch(() => {})
  return true
}

export async function setShootHidden(itemId: string, hidden: boolean): Promise<boolean> {
  if (!supabase) return false
  if (hidden) {
    const { error } = await supabase.from('shoot_hidden').insert({ item_id: itemId })
    return !error || error.code === '23505'
  }
  const { error, count } = await supabase.from('shoot_hidden').delete({ count: 'exact' }).eq('item_id', itemId)
  return !error && !!count
}

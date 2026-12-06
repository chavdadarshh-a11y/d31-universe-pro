import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ChevronLeft, ChevronRight, X, ArrowUpRight, Plus, Trash2, RotateCcw } from 'lucide-react'
import { useApp } from '../store/app'
import { useT } from '../i18n'
import { Chip } from './ui'
import { mediaUrl } from './hud'
import { SHOOT as SHOOT_ALL, SHOOT_CATS, SHOOT_GALLERY_HIDE, shootName, shootTeaser, type ShootCat, type ShootPhoto } from '../data/gallery'
import { exOf, exName } from '../data/exercises'
import { navigate } from '../lib/router'
import { libLocked } from '../config/library'
import { checkShootOwner, deleteShootItem, loadShootRemote, setShootHidden, uploadShoot, type ShootRemote } from '../lib/shoot'

/** Shoot tile: a synced photo (repo/Drive) or an owner upload from the 'shoot' bucket (src set; maybe a video). */
type GItem = ShootPhoto & { src?: string; video?: boolean; remote?: ShootRemote; hidden?: boolean }
const thumbSrc = (p: GItem) => p.src ?? mediaUrl(shootName(p.id), true)
const fullSrc = (p: GItem) => p.src ?? mediaUrl(shootName(p.id))

/** t249: a not-yet-released shoot photo — blurred thumb behind a gold/cyan "Launching soon" glass label (no full-size view). */
export function ShootTeaser({ src, onTap, compact = false }: { src: string; onTap: () => void; compact?: boolean }) {
  const t = useT()
  const [loaded, setLoaded] = useState(false)
  return (
    <span role="button" tabIndex={0} onClick={onTap} onKeyDown={(e) => { if (e.key === 'Enter') onTap() }} className="shoot-teaser" data-testid="shoot-teaser" aria-label={t('shootSoon')}>
      <img src={src} alt="" aria-hidden loading="lazy" decoding="async" draggable={false} onLoad={() => setLoaded(true)} className={`shoot-teaser-img ${loaded ? 'opacity-100' : 'opacity-0'}`} />
      <span className="shoot-teaser-veil" aria-hidden />
      <span className="shoot-teaser-label">
        <span className="shoot-teaser-kicker">{t('shootSoon')}</span>
        {!compact && <span className="shoot-teaser-sub">D31 · {t('shootSoonSub')}</span>}
      </span>
    </span>
  )
}

function Tile({ p, onOpen, onOwner, ownerLabel }: { p: GItem; onOpen: () => void; onOwner?: () => void; ownerLabel?: string }) {
  const t = useT()
  const showToast = useApp((s) => s.showToast)
  const [loaded, setLoaded] = useState(false)
  const teaser = shootTeaser(p.id) && !p.video
  const tile = teaser ? (
    <div className={`shoot-tile relative mb-2 block w-full overflow-hidden rounded-xl border border-gold/25 ${p.hidden ? 'opacity-40' : ''}`} style={{ aspectRatio: `${p.w} / ${p.h}` }} data-shoot-id={p.id} data-teaser="1">
      <ShootTeaser src={thumbSrc(p)} onTap={() => showToast(t('shootSoonToast'))} />
    </div>
  ) : (
    <button onClick={onOpen} className={`shoot-tile group relative mb-2 block w-full overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.03] ${p.hidden ? 'opacity-40' : ''}`} style={{ aspectRatio: `${p.w} / ${p.h}` }} aria-label={p.title} data-shoot-id={p.id}>
      {p.video ? (
        <video src={p.src} muted loop playsInline autoPlay preload="metadata" onLoadedData={() => setLoaded(true)}
          className={`h-full w-full object-cover transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'}`} />
      ) : (
      <img src={thumbSrc(p)} alt={p.title} loading="lazy" decoding="async" onLoad={() => setLoaded(true)}
        className={`h-full w-full object-cover transition-[opacity,transform] duration-500 group-hover:scale-[1.03] ${loaded ? 'opacity-100' : 'opacity-0'}`} />
      )}
      {!loaded && <span className="absolute inset-0 animate-pulse bg-[linear-gradient(110deg,transparent,rgba(34,211,238,0.06),transparent)]" />}
      <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-[linear-gradient(180deg,transparent,rgba(4,6,12,0.85))] px-2 pb-1.5 pt-6 text-left font-mono text-[9.5px] uppercase tracking-[0.14em] text-frost/85">{p.title}</span>
      <span className="pointer-events-none absolute left-1.5 top-1.5 h-2.5 w-2.5 border-l border-t border-gold/70" />
      <span className="pointer-events-none absolute bottom-1.5 right-1.5 h-2.5 w-2.5 border-b border-r border-cyan/70" />
    </button>
  )
  if (!onOwner) return tile
  // owner only: one small action in the corner (delete an upload, hide / restore a synced photo)
  return (
    <div className="relative">
      {tile}
      <button type="button" onClick={onOwner} aria-label={ownerLabel} data-testid="shoot-owner-act"
        className="absolute right-1.5 top-1.5 z-[2] grid h-8 w-8 place-items-center rounded-full border border-white/10 bg-[#04060c]/75 text-frost backdrop-blur-sm">
        {p.hidden ? <RotateCcw size={14} className="text-cyan" /> : <Trash2 size={14} className="text-[#ff6b6b]" />}
      </button>
    </div>
  )
}

const SHOOT = SHOOT_ALL.filter((p) => !SHOOT_GALLERY_HIDE.has(p.id))

export function Viewer({ list, index, onIndex, onClose }: { list: GItem[]; index: number; onIndex: (i: number) => void; onClose: () => void }) {
  const t = useT()
  const lang = useApp((s) => s.lang)
  const p = list[index]
  const touch = useRef<number | null>(null)
  const go = (d: number) => onIndex((index + d + list.length) % list.length)
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1) }
    window.addEventListener('keydown', k)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = prev }
  })
  useEffect(() => { // preload neighbours
    for (const d of [1, -1]) { const n = list[(index + d + list.length) % list.length]; if (n && !n.video) new Image().src = fullSrc(n) }
  }, [index, list])
  if (!p) return null
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={p.title} className="dark-zone fixed inset-0 z-[70] flex flex-col bg-[#03050b]/97 backdrop-blur-md"
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => { if (touch.current === null) return; const dx = e.changedTouches[0].clientX - touch.current; if (Math.abs(dx) > 45) go(dx < 0 ? 1 : -1); touch.current = null }}>
      <div className="flex items-center gap-3 px-4 pb-2 pt-[calc(env(safe-area-inset-top)+12px)]">
        <span className="font-mono text-[11px] tracking-[0.2em] text-cyan">{String(index + 1).padStart(3, '0')} / {list.length}</span>
        <span className="h-px flex-1 bg-[linear-gradient(90deg,rgba(247,197,72,0.5),transparent)]" />
        <button onClick={onClose} aria-label={t('closeLbl')} className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 text-frost"><X size={20} /></button>
      </div>
      <div className="relative flex min-h-0 flex-1 items-center justify-center px-2">
        {p.video
          ? <video key={p.id} src={p.src} controls autoPlay playsInline className="max-h-full max-w-full rounded-lg object-contain" />
          : <img key={p.id} src={fullSrc(p)} alt={p.title} className="max-h-full max-w-full rounded-lg object-contain" />}
        <button onClick={() => go(-1)} aria-label={t('prevLbl')} className="absolute left-2 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-white/10 bg-[#04060c]/70 text-frost"><ChevronLeft size={22} /></button>
        <button onClick={() => go(1)} aria-label={t('nextLbl')} className="absolute right-2 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-white/10 bg-[#04060c]/70 text-frost"><ChevronRight size={22} /></button>
      </div>
      <div className="flex items-center gap-3 px-4 pb-[calc(env(safe-area-inset-bottom)+16px)] pt-3">
        <div className="min-w-0 flex-1">
          {p.cat && <div className="font-mono text-[9.5px] uppercase tracking-[0.22em] text-gold/90">{t(`gcat_${p.cat}`)}</div>}
          <div className="title-hud mt-0.5 truncate text-[14px]">{p.title}</div>
        </div>
        {p.exId && !libLocked(exOf(p.exId)) && (
          <button onClick={() => { onClose(); navigate(`/library/${p.exId}`) }} className="flex shrink-0 items-center gap-1 rounded-xl border border-cyan/40 bg-cyan/10 px-3 py-2 text-[12px] font-semibold text-cyan">
            {exName(exOf(p.exId), lang)} <ArrowUpRight size={14} />
          </button>
        )}
      </div>
    </div>,
    document.body,
  )
}

export function ShootGallery() {
  const t = useT()
  const user = useApp((s) => s.user)
  const showToast = useApp((s) => s.showToast)
  const [cat, setCat] = useState<ShootCat | null>(null)
  const [open, setOpen] = useState<number | null>(null)
  const [remote, setRemote] = useState<{ items: ShootRemote[]; hidden: string[] }>({ items: [], hidden: [] })
  const [owner, setOwner] = useState(false)
  const [pct, setPct] = useState<number | null>(null)
  const file = useRef<HTMLInputElement>(null)
  useEffect(() => { let on = true; loadShootRemote().then((r) => on && setRemote(r)); return () => { on = false } }, [])
  useEffect(() => { let on = true; if (!user) { setOwner(false); return } checkShootOwner().then((v) => on && setOwner(v)); return () => { on = false } }, [user])
  const all = useMemo<GItem[]>(() => {
    const hid = new Set(remote.hidden)
    const up: GItem[] = remote.items.map((r) => ({ id: `u:${r.id}`, cat: '' as ShootCat, title: r.caption, w: r.w, h: r.h, src: r.url, video: r.type === 'video', remote: r }))
    const merged: GItem[] = [...up, ...(SHOOT as GItem[])].map((p) => (hid.has(p.id) ? { ...p, hidden: true } : p))
    return owner ? merged : merged.filter((p) => !p.hidden) // the owner still sees hidden ones (dimmed) so they can be restored
  }, [remote, owner])
  const shown = useMemo(() => all.filter((p) => !p.hidden), [all])
  // t249: the visible "aura" photos lead, the "launching soon" teasers follow; only visible ones open full screen
  const list = useMemo(() => { const l = cat ? all.filter((p) => p.cat === cat) : all; return [...l.filter((p) => !shootTeaser(p.id)), ...l.filter((p) => shootTeaser(p.id))] }, [cat, all])
  const viewable = useMemo(() => list.filter((p) => !shootTeaser(p.id) || p.video), [list])
  const cols = useMemo(() => { // balanced 2-column masonry by height
    const c: { p: GItem; i: number }[][] = [[], []]; const h = [0, 0]
    list.forEach((p, i) => { const k = h[0] <= h[1] ? 0 : 1; c[k].push({ p, i }); h[k] += p.h / p.w })
    return c
  }, [list])
  const err = (e: unknown) => { const m = e instanceof Error ? e.message : 'fail'; showToast(t(m === 'type' ? 'shootErrType' : m === 'size' ? 'shootErrSize' : m === 'auth' ? 'shootErrAuth' : 'shootErrFail')) }
  const onFiles = async (files: FileList | null) => {
    if (!files?.length) return
    for (const f of Array.from(files)) {
      try {
        setPct(0)
        const r = await uploadShoot(f, setPct)
        setRemote((x) => ({ ...x, items: [r, ...x.items] }))
        showToast(`✓ ${t('shootAdded')}`)
      } catch (e) { err(e) }
    }
    setPct(null)
    if (file.current) file.current.value = ''
  }
  const ownerAct = async (p: GItem) => {
    if (p.remote) {
      if (!window.confirm(t('shootDelQ'))) return
      if (await deleteShootItem(p.remote)) setRemote((x) => ({ ...x, items: x.items.filter((r) => r.id !== p.remote!.id) }))
      else err(new Error('auth'))
      return
    }
    const hide = !p.hidden
    if (!window.confirm(t(hide ? 'shootHideQ' : 'shootRestoreQ'))) return
    if (await setShootHidden(p.id, hide)) setRemote((x) => ({ ...x, hidden: hide ? [...x.hidden, p.id] : x.hidden.filter((h) => h !== p.id) }))
    else err(new Error('auth'))
  }
  const search = <button type="button" data-testid="shoot-search" onClick={() => navigate('/analyze/search')} className="mt-2 text-[12.5px] font-semibold text-cyan">{t('aiSearchOpen')} →</button>
  return (
    <div className="mt-3">
      <p className="text-[13px] leading-snug text-muted">{t('gallerySub')} <span className="font-mono text-cyan">{t('photosN', { n: shown.length })}</span></p>
      {owner ? (
        <div className="flex items-center justify-between gap-2">
          {search}
          <div className="mt-2 flex items-center gap-2">
            {pct !== null && <span className="font-mono text-[11px] text-cyan" data-testid="shoot-progress">{t('shootUploading', { n: pct })}</span>}
            <button type="button" data-testid="shoot-add" disabled={pct !== null} onClick={() => file.current?.click()}
              className="flex items-center gap-1 rounded-full border border-gold/45 bg-gold/10 px-3 py-1.5 text-[12px] font-semibold text-gold disabled:opacity-50"><Plus size={14} /> {t('shootAdd')}</button>
            <input ref={file} type="file" accept="image/*,video/*" multiple className="hidden" data-testid="shoot-file" onChange={(e) => onFiles(e.target.files)} />
          </div>
        </div>
      ) : search}
      <div className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4">
        <Chip active={!cat} onClick={() => setCat(null)}>{t('all')} · {shown.length}</Chip>
        {SHOOT_CATS.map((c) => <Chip key={c} active={cat === c} onClick={() => setCat(cat === c ? null : c)}>{t(`gcat_${c}`)} · {shown.filter((p) => p.cat === c).length}</Chip>)}
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {cols.map((col, k) => <div key={k}>{col.map(({ p }) => <Tile key={p.id} p={p} onOpen={() => setOpen(Math.max(0, viewable.indexOf(p)))}
          onOwner={owner ? () => ownerAct(p) : undefined} ownerLabel={p.hidden ? t('shootRestore') : t('shootDel')} />)}</div>)}
      </div>
      {open !== null && viewable.length > 0 && <Viewer list={viewable} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />}
    </div>
  )
}

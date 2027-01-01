import { useState } from 'react'
import { Check, Copy, Crown, Lock, Share2, Ticket, Users } from 'lucide-react'
import { useT } from '../i18n'
import { Button, Header } from '../components/ui'
import { IN_APP } from '../lib/appMode'
import { REFERRAL, SHOW_REFERRAL_PLATINUM_OFFER } from '../config/plans'
import { referralUrl, useReferral } from '../lib/referral'
import { useWallet } from '../lib/wallet'
import { useApp } from '../store/app'

/** Invite offer tiers (t349u): joined-friends count -> Free Platinum. */
const TIERS = [
  { target: 1, who: 'refTier1Who', reward: 'refTier1Reward', note: 'refTier1Note' },
  { target: 3, who: 'refTier3Who', reward: 'refTier3Reward', note: null },
  { target: 5, who: 'refTier5Who', reward: 'refTier5Reward', note: null },
] as const

function OfferTiers({ count }: { count: number }) {
  const t = useT()
  return (
    <div className="card mt-3 p-3.5" data-testid="ref-offer">
      <div className="flex items-center gap-2">
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-violet-400/15 text-violet-200"><Crown size={16} /></span>
        <div className="text-[15px] font-extrabold tracking-tight">{t('refOfferTitle')}</div>
      </div>
      <div className="mt-2.5 space-y-2">
        {TIERS.map((tier) => {
          const done = count >= tier.target
          const left = tier.target - count
          const pct = Math.min(100, Math.round((count / tier.target) * 100))
          return (
            <div key={tier.target} data-testid={`ref-tier-${tier.target}`} data-earned={done ? '1' : '0'} className={`rounded-xl border px-3 py-2 ${done ? 'border-gold/50 bg-gold/[0.08]' : 'border-white/10 bg-white/[0.03]'}`}>
              <div className="flex items-center gap-3">
                <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border font-mono text-[14px] font-extrabold ${done ? 'border-gold/60 bg-gold/15 text-gold' : 'border-white/15 text-frost'}`}>{tier.target}</span>
                <div className="min-w-0 flex-1">
                  <div className="text-[12px] font-semibold uppercase tracking-wide text-muted">{t(tier.who)}</div>
                  <div className="text-[14.5px] font-bold leading-snug text-frost">{t(tier.reward)}</div>
                  {tier.note && <div className="text-[11.5px] leading-snug text-cyan">{t(tier.note)}</div>}
                </div>
                {done ? (
                  <span className="flex shrink-0 items-center gap-1 rounded-full border border-gold/50 bg-gold/15 px-2 py-0.5 text-[11px] font-bold text-gold"><Check size={12} /> {t('refTierEarned')}</span>
                ) : (
                  <span className="flex shrink-0 items-center gap-1 rounded-full border border-white/10 px-2 py-0.5 text-[11px] font-semibold text-muted"><Lock size={11} /> {left === 1 ? t('refMoreOne') : t('refMoreMany', { n: left })}</span>
                )}
              </div>
              <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white/[0.08]">
                <div className={`h-full rounded-full ${done ? 'bg-gold' : 'bg-cyan/70'}`} style={{ width: `${pct}%` }} />
              </div>
            </div>
          )
        })}
      </div>
      <p className="mt-2.5 text-[11.5px] leading-snug text-muted" data-testid="ref-offer-track">{t('refOfferTrack')}</p>
    </div>
  )
}

export function Referral() {
  const t = useT()
  const stats = useReferral((s) => s.stats)
  const bal = useWallet((s) => s.balance)
  const [copied, setCopied] = useState(false)
  const user = useApp((s) => s.user)
  const link = user && stats.code ? referralUrl(stats.code) : ''

  const copy = async () => {
    if (!link) return
    try {
      await navigator.clipboard.writeText(link)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch { /* ignore */ }
  }
  const share = async () => {
    if (!link) return
    try {
      if (navigator.share) await navigator.share({ title: 'D31.UNIVERSE', text: `${t(SHOW_REFERRAL_PLATINUM_OFFER ? 'refShareOffer' : 'refSharePlain')}\n${link}` })
      else await copy()
    } catch { /* dismissed */ }
  }

  return (
    <div>
      <Header title={t('refTitle')} back />
      <div className="text-center">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-cyan/12 text-cyan"><Users size={24} /></span>
        <h1 className="mt-2 text-[24px] font-extrabold tracking-tight">{t('refTitle')}</h1>
        {!IN_APP && user && <p className="mt-1 text-[13px] leading-snug text-muted">{t('refSub', { n: REFERRAL.rewardInr, m: REFERRAL.maxPerMember })}</p>}
        {user && <p className="mt-1.5 text-[13.5px] font-semibold leading-snug text-frost" data-testid="ref-plain">{t(SHOW_REFERRAL_PLATINUM_OFFER ? 'refOfferHead' : 'refInviteHead')}</p>}
      </div>

      {!user && (
        <div className="card mt-4 p-4 text-center" data-testid="ref-guest">
          <p className="text-[13px] leading-snug text-muted">{t('refGuest')}</p>
          <Button size="sm" className="mt-3 w-full" onClick={() => void import('../lib/loginAsk').then((m) => m.askLogin('progress', true))}>{t('signIn')}</Button>
        </div>
      )}

      {!IN_APP && user && (
        <div className="card mt-4 flex items-center gap-3 p-4" data-testid="wallet-balance">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-gold/12 text-gold"><Ticket size={18} /></span>
          <div>
            <div className="text-[15px] font-bold tabular-nums">{t('walletBal', { n: bal })}</div>
            <p className="text-[12px] leading-snug text-muted">{t('walletSub')}</p>
          </div>
        </div>
      )}

      {SHOW_REFERRAL_PLATINUM_OFFER && user && <OfferTiers count={stats.attached} />}

      {link && (
        <div className="card mt-3 p-3.5" data-testid="ref-link">
          <div className="label">{t('refShare')}</div>
          <div className="mt-1.5 break-all rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 font-mono text-[12px] leading-snug">
            {link.includes('?') ? <>{link.slice(0, link.indexOf('?'))}<wbr />{link.slice(link.indexOf('?'))}</> : link}
          </div>
          <div className="mt-2.5 grid grid-cols-2 gap-2">
            <Button size="sm" variant="outline" onClick={() => void copy()} data-testid="ref-copy"><Copy size={14} /> {copied ? t('refCopied') : t('refCopy')}</Button>
            <Button size="sm" onClick={() => void share()} data-testid="ref-share"><Share2 size={14} /> {t('refShare')}</Button>
          </div>
        </div>
      )}

      {user && (
        <div className="mt-3 text-center text-[13px] text-muted" data-testid="ref-joined">{t('refJoined', { n: stats.attached })}</div>
      )}
      {!IN_APP && user && (
        <div className="mt-3 text-center text-[13px] text-muted" data-testid="ref-stats">
          {stats.rewarded > 0 ? t('refStats', { n: stats.rewarded, m: stats.max }) : t('refNone')}
        </div>
      )}
    </div>
  )
}

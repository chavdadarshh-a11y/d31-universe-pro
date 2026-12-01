import type { ImgHTMLAttributes } from 'react'
import { postPhotoBlurred } from '../config/postBlur'
import { useT } from '../i18n'

/**
 * A Post photo <img>. Photos listed in config/postBlur.ts (AI-made / AI-edited) are blurred for everyone but the
 * owner; the owner sees them clear with a small "Blurred for users" tag. Unlisted photos render exactly as before.
 * `seen` = useSeesBlurredPhotos() from the screen, so the owner check runs once per screen.
 */
export function PostImg({ fileId, seen, tag = true, className = '', ...rest }: ImgHTMLAttributes<HTMLImageElement> & { fileId: string; seen: boolean; tag?: boolean }) {
  const t = useT()
  if (!postPhotoBlurred(fileId)) return <img {...rest} className={className} />
  if (seen)
    return (
      <>
        <img {...rest} className={className} data-ai-blur="owner" />
        {tag && <span className="ai-blur-tag" data-testid="ai-blur-tag">{t('aiBlurTag')}</span>}
      </>
    )
  return <img {...rest} className={`${className} ai-blur`} data-ai-blur="1" draggable={false} onContextMenu={(e) => e.preventDefault()} />
}

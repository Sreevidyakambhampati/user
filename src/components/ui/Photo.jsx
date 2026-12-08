import { useState } from 'react'
import { cx } from '../../utils/format'

/**
 * Shows an uploaded image, or an on-brand placeholder when no image exists yet.
 * `tone` picks the placeholder style, e.g. "person", "scene", "warm person", "dark".
 */
export function Photo({ src, tone = 'scene', alt = '', caption, className = '', imgClassName = '', children, eager = false }) {
  const [failed, setFailed] = useState(false)
  const showImage = src && !failed
  return (
    <div className={cx('relative overflow-hidden', !showImage && cx('ph', tone), className)} role={!showImage && alt ? 'img' : undefined} aria-label={!showImage && alt ? alt : undefined}>
      {showImage && (
        <img
          src={src}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => setFailed(true)}
          className={cx('absolute inset-0 h-full w-full object-cover', imgClassName)}
        />
      )}
      {caption && !showImage && (
        <span className="absolute bottom-2.5 left-2.5 z-[2] rounded bg-white/80 px-2 py-0.5 text-[9.5px] font-medium uppercase tracking-[0.14em] text-[#5A4C40] backdrop-blur">
          {caption}
        </span>
      )}
      {children}
    </div>
  )
}

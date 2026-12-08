import { useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, ExternalLink, Play, X } from 'lucide-react'
import { Photo } from './ui/Photo'
import { formatDate } from '../utils/format'

/** Full-screen media viewer: Esc closes, arrow keys navigate, swipe on touch. Focus stays inside. */
export function Lightbox({ items, index, onClose, onIndex }) {
  const open = index !== null && index >= 0
  const item = open ? items[index] : null
  const dialogRef = useRef(null)
  const touchX = useRef(null)

  useEffect(() => {
    if (!open) return
    const prevFocus = document.activeElement
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') onIndex((index + 1) % items.length)
      if (e.key === 'ArrowLeft') onIndex((index - 1 + items.length) % items.length)
      if (e.key === 'Tab') {
        const f = dialogRef.current?.querySelectorAll('button, a[href]')
        if (!f?.length) return
        const first = f[0]
        const last = f[f.length - 1]
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
      }
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    dialogRef.current?.querySelector('button')?.focus()
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      prevFocus?.focus?.()
    }
  }, [open, index, items.length, onClose, onIndex])

  const go = (d) => onIndex((index + d + items.length) % items.length)

  return (
    <AnimatePresence>
      {open && item && (
        <motion.div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={item.title}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[70] flex flex-col bg-[#141010] text-[#E9DED3]"
          onTouchStart={(e) => { touchX.current = e.touches[0].clientX }}
          onTouchEnd={(e) => {
            if (touchX.current === null) return
            const dx = e.changedTouches[0].clientX - touchX.current
            if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1)
            touchX.current = null
          }}
        >
          <div className="flex items-center justify-between px-5 py-4 text-[12px] text-[#A79B90] md:px-7">
            <span>{item.category} · {index + 1} / {items.length}</span>
            <button type="button" onClick={onClose} aria-label="Close" className="grid h-10 w-10 place-items-center rounded-full hover:bg-white/10"><X size={22} /></button>
          </div>
          <div className="grid flex-1 grid-cols-[48px_1fr_48px] items-center gap-2 px-2 md:grid-cols-[70px_1fr_70px] md:px-5">
            <button type="button" onClick={() => go(-1)} aria-label="Previous" className="grid h-11 w-11 place-items-center justify-self-center rounded-full border border-[#3A3232] hover:border-gold"><ChevronLeft size={20} /></button>
            <motion.div key={item.id} initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.25 }} className="relative mx-auto h-[55vh] w-full max-w-5xl md:h-[64vh]">
              {item.url ? (
                <img src={item.url} alt={item.alt || item.title} className="h-full w-full object-contain" />
              ) : (
                <Photo tone={item.tone} alt={item.alt || item.title} className="h-full w-full rounded-sm" />
              )}
              {item.type === 'video' && (
                <div className="absolute inset-0 grid place-items-center">
                  {item.videoUrl ? (
                    <a href={item.videoUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-maroon shadow-lg">
                      <Play size={16} fill="currentColor" /> Watch video <ExternalLink size={14} />
                    </a>
                  ) : (
                    <span className="rounded-full bg-black/55 px-4 py-2 text-xs">Video link will be added by the media team</span>
                  )}
                </div>
              )}
            </motion.div>
            <button type="button" onClick={() => go(1)} aria-label="Next" className="grid h-11 w-11 place-items-center justify-self-center rounded-full border border-[#3A3232] hover:border-gold"><ChevronRight size={20} /></button>
          </div>
          <div className="px-5 pt-4 pb-6 text-center">
            <p className="font-serif text-xl text-[#F1E7D1]">{item.title}</p>
            {item.date && <p className="text-[12px] text-[#8E8278]">{formatDate(item.date)}</p>}
            <div className="mt-4 hidden justify-center gap-2 md:flex">
              {items.slice(Math.max(0, index - 3), index + 4).map((it) => {
                const i = items.indexOf(it)
                return (
                  <button key={it.id} type="button" onClick={() => onIndex(i)} aria-label={`Show ${it.title}`} className={`h-12 w-[72px] overflow-hidden rounded-[3px] ${i === index ? 'opacity-100 outline-2 outline-offset-2 outline-gold' : 'opacity-50 hover:opacity-80'}`}>
                    {it.url ? <img src={it.url} alt="" className="h-full w-full object-cover" /> : <Photo tone={it.tone} className="h-full w-full" />}
                  </button>
                )
              })}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

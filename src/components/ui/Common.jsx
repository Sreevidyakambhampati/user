import { motion, useReducedMotion } from 'framer-motion'
import { Search, X } from 'lucide-react'
import { cx, dateParts } from '../../utils/format'

export function Monogram({ dark = false, size = 40 }) {
  return (
    <span
      style={{ width: size, height: size, fontSize: size * 0.4 }}
      className={cx(
        'relative grid flex-none place-items-center rounded-full border font-serif font-semibold tracking-wide',
        'after:absolute after:inset-[3px] after:rounded-full after:border after:border-gold/60 after:content-[""]',
        dark ? 'border-gold bg-maroon text-gold' : 'border-gold bg-ivory text-maroon',
      )}
      aria-hidden="true"
    >
      VA
    </span>
  )
}

/** Section heading with eyebrow and an emphasised word: heading = [before, emphasis, after]. */
export function SectionHeading({ eyebrow, heading, aside, center = false, className = '' }) {
  const [pre, em, post] = heading
  return (
    <div className={cx('mb-10 flex flex-col gap-5 md:mb-12 md:flex-row md:items-end md:justify-between', center && 'items-center text-center md:flex-col md:items-center', className)}>
      <div>
        <div className={cx('eyebrow', center && 'eyebrow-center')}>{eyebrow}</div>
        <h2 className="h-section">{pre}<em>{em}</em>{post}</h2>
      </div>
      {aside}
    </div>
  )
}

/** Fades content up once when it scrolls into view. Content is visible without JS motion too. */
export function Reveal({ children, delay = 0, className = '', y = 18 }) {
  const reduce = useReducedMotion()
  if (reduce) return <div className={className}>{children}</div>
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}

export function DateBlock({ date, className = '' }) {
  const p = dateParts(date)
  return (
    <div className={cx('h-fit rounded-md border border-line bg-white px-2 py-2 text-center', className)}>
      <b className="block font-serif text-[32px] leading-none font-semibold text-maroon">{p.day}</b>
      <span className="text-[10px] tracking-[0.16em] text-mute uppercase">{p.month}</span>
    </div>
  )
}

export function FilterChips({ options, value, onChange, label = 'Filter', className = '' }) {
  return (
    <div role="group" aria-label={label} className={cx('flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] md:flex-wrap', className)}>
      {options.map((opt) => {
        const v = typeof opt === 'string' ? opt : opt.value
        const l = typeof opt === 'string' ? opt : opt.label
        const on = v === value
        return (
          <button
            key={v}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(v)}
            className={cx(
              'flex-none rounded-full border px-4 py-2 text-[12.5px] transition',
              on ? 'border-char bg-char text-white' : 'border-line bg-white text-char hover:border-maroon/40',
            )}
          >
            {l}
          </button>
        )
      })}
    </div>
  )
}

export function SearchInput({ value, onChange, placeholder, className = '', id = 'search' }) {
  return (
    <label htmlFor={id} className={cx('flex h-12 w-full items-center gap-2.5 rounded-full border border-line bg-white px-4 text-[13.5px] text-mute focus-within:border-maroon focus-within:ring-4 focus-within:ring-maroon/10 md:w-[340px]', className)}>
      <Search size={16} aria-hidden="true" />
      <span className="sr-only">{placeholder}</span>
      <input
        id={id}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-full flex-1 bg-transparent text-ink outline-none placeholder:text-mute/70"
      />
      {value && (
        <button type="button" onClick={() => onChange('')} aria-label="Clear search" className="rounded-full p-1 hover:bg-ivory-2">
          <X size={14} />
        </button>
      )}
    </label>
  )
}

export function Pagination({ page, pages, onChange }) {
  if (pages <= 1) return null
  return (
    <nav aria-label="Pagination" className="mt-12 flex items-center justify-center gap-1.5">
      <button type="button" disabled={page === 1} onClick={() => onChange(page - 1)} className="h-9 rounded-full border border-line px-3 text-sm disabled:opacity-40">←</button>
      {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
        <button
          key={n}
          type="button"
          aria-current={n === page ? 'page' : undefined}
          onClick={() => onChange(n)}
          className={cx('h-9 w-9 rounded-full text-sm', n === page ? 'bg-maroon text-white' : 'hover:bg-ivory-2')}
        >
          {n}
        </button>
      ))}
      <button type="button" disabled={page === pages} onClick={() => onChange(page + 1)} className="h-9 rounded-full border border-line px-3 text-sm disabled:opacity-40">→</button>
    </nav>
  )
}

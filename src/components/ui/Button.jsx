import { Link } from 'react-router-dom'
import { cx } from '../../utils/format'

const variants = {
  primary: 'bg-maroon text-white hover:bg-maroon-800 hover:shadow-[0_8px_18px_-8px_rgba(112,35,47,.6)]',
  ghost: 'border border-maroon/35 text-maroon hover:bg-maroon-50',
  gold: 'bg-gold text-maroon-900 hover:brightness-105',
  light: 'border border-white/35 text-white hover:bg-white/10',
  plain: 'text-char hover:bg-ivory-2',
}
const sizes = {
  lg: 'h-12 px-7 text-[14px]',
  md: 'h-11 px-6 text-[13.5px]',
  sm: 'h-9 px-4 text-[12.5px]',
  xs: 'h-8 px-3 text-[12px]',
}

export function buttonClass({ variant = 'primary', size = 'md', className = '' } = {}) {
  return cx(
    'inline-flex items-center justify-center gap-2 rounded-full font-semibold tracking-[0.01em] whitespace-nowrap transition duration-200 disabled:cursor-not-allowed disabled:opacity-50',
    variants[variant],
    sizes[size],
    className,
  )
}

/** Internal route link (to), external link (href, opens new tab) or a regular button. */
export function Button({ to, href, variant, size, className, children, ...rest }) {
  const cls = buttonClass({ variant, size, className })
  if (to) return <Link to={to} className={cls} {...rest}>{children}</Link>
  if (href) return <a href={href} target="_blank" rel="noopener noreferrer" className={cls} {...rest}>{children}</a>
  return <button type="button" className={cls} {...rest}>{children}</button>
}

export function TextLink({ to, href, children, className = '' }) {
  const cls = cx('inline-flex items-center gap-1.5 border-b border-gold pb-0.5 text-[13px] font-semibold text-maroon transition hover:gap-2.5', className)
  if (href) return <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>{children}</a>
  return <Link to={to} className={cls}>{children}</Link>
}

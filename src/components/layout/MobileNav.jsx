import { useEffect, useRef } from 'react'
import { NavLink } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, CalendarDays, Home, Images, MessageCircle, Newspaper, X } from 'lucide-react'
import { useLang } from '../../i18n/LanguageContext'
import { useSite } from '../../context/ContentContext'
import { navItems } from '../../config/routes'
import { Monogram } from '../ui/Common'
import { LanguageSwitch, SocialLinks } from './Header'
import { cx } from '../../utils/format'

export function MobileDrawer({ open, onClose }) {
  const { t } = useLang()
  const { data } = useSite()
  const closeRef = useRef(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-maroon-900 px-7 pt-6 pb-8 text-[#F1E7D1]"
        >
          <div className="flex items-center justify-between">
            <Monogram dark size={40} />
            <button ref={closeRef} type="button" onClick={onClose} aria-label="Close menu" className="grid h-10 w-10 place-items-center rounded-full hover:bg-white/10">
              <X size={24} />
            </button>
          </div>
          <nav aria-label="Mobile" className="mt-8 flex flex-col">
            {navItems(data?.settings).map((n, i) => (
              <motion.div key={n.key} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 * i }}>
                <NavLink
                  to={n.to}
                  end={n.to === '/'}
                  onClick={onClose}
                  className={({ isActive }) => cx('flex items-center justify-between border-b border-gold/15 py-2.5 font-serif text-[30px]', isActive && 'text-gold')}
                >
                  {t(`nav.${n.key}`)}
                  <ArrowRight size={18} className="opacity-50" />
                </NavLink>
              </motion.div>
            ))}
          </nav>
          <div className="mt-auto space-y-5 pt-10">
            <LanguageSwitch dark />
            <SocialLinks social={data?.profile?.social} className="gap-2" itemClass="h-10 w-10 border border-gold/30 text-gold" />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

const TABS = [
  { to: '/', key: 'home', icon: Home },
  { to: '/events', key: 'events', icon: CalendarDays },
  { to: '/updates', key: 'updates', icon: Newspaper },
  { to: '/gallery', key: 'gallery', icon: Images },
  { to: '/connect', key: 'contact', icon: MessageCircle },
]

export function BottomTabs() {
  const { t } = useLang()
  return (
    <nav aria-label="Quick links" className="fixed inset-x-0 bottom-0 z-30 flex justify-around border-t border-line bg-white/95 px-1 pt-2 pb-[max(10px,env(safe-area-inset-bottom))] backdrop-blur md:hidden">
      {TABS.map(({ to, key, icon: Icon }) => (
        <NavLink key={key} to={to} end={to === '/'} className={({ isActive }) => cx('flex min-w-14 flex-col items-center gap-0.5 text-[10px]', isActive ? 'font-semibold text-maroon' : 'text-mute')}>
          <Icon size={20} strokeWidth={1.7} />
          {t(`nav.${key}`)}
        </NavLink>
      ))}
    </nav>
  )
}

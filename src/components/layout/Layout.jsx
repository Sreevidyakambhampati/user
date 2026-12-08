import { useCallback, useEffect, useState } from 'react'
import { useLocation, useOutlet } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Info } from 'lucide-react'
import { Header } from './Header'
import { Footer } from './Footer'
import { BottomTabs, MobileDrawer } from './MobileNav'
import { useLang } from '../../i18n/LanguageContext'
import { useSite } from '../../context/ContentContext'
import { env, configProblems } from '../../config/env'
import { ErrorState, PageLoading } from '../ui/States'

/** Renders the page only once content is loaded; otherwise a loading or error screen. */
function ContentGate({ children }) {
  const { status, error, reload } = useSite()
  const problems = configProblems()
  if (problems.length) {
    return <div className="wrap py-20"><ErrorState title="Website configuration problem" message={problems.join(' ')} /></div>
  }
  if (status === 'loading') return <PageLoading />
  if (status === 'error') {
    return <div className="wrap py-20"><ErrorState title="We couldn't load this page" message={error?.message} onRetry={reload} /></div>
  }
  return children
}

function SampleBanner() {
  const { t } = useLang()
  if (!env.showSampleBanner) return null
  return (
    <div className="flex items-center justify-center gap-2 bg-gold-l px-4 py-1.5 text-center text-[11.5px] text-gold-ink">
      <Info size={13} className="flex-none" /> {t('sampleBanner')}
    </div>
  )
}

export function Layout() {
  const location = useLocation()
  const outlet = useOutlet()
  const [menuOpen, setMenuOpen] = useState(false)
  const openMenu = useCallback(() => setMenuOpen(true), [])
  const closeMenu = useCallback(() => setMenuOpen(false), [])

  // Scroll to top on page change (but keep in-page hash links working).
  useEffect(() => {
    if (!location.hash) window.scrollTo({ top: 0, behavior: 'instant' })
  }, [location.pathname, location.hash])

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only z-[60] rounded bg-maroon px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3">Skip to content</a>
      <SampleBanner />
      <Header onOpenMenu={openMenu} />
      <MobileDrawer open={menuOpen} onClose={closeMenu} />
      <main id="main" className="flex-1">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.28, ease: 'easeOut' }}
          >
            <ContentGate>{outlet}</ContentGate>
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer />
      <BottomTabs />
    </div>
  )
}

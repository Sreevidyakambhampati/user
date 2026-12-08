import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Menu } from 'lucide-react'
import { useLang } from '../../i18n/LanguageContext'
import { useSite } from '../../context/ContentContext'
import { navItems } from '../../config/routes'
import { Monogram } from '../ui/Common'
import { BrandIcon } from '../ui/BrandIcon'
import { cx } from '../../utils/format'

export function LanguageSwitch({ dark = false }) {
  const { lang, setLang } = useLang()
  return (
    <div role="group" aria-label="Language" className={cx('flex rounded-full border p-0.5 text-[11.5px]', dark ? 'border-gold/35' : 'border-line bg-white')}>
      {[['en', 'EN'], ['te', 'తెలుగు']].map(([code, label]) => (
        <button
          key={code}
          type="button"
          lang={code}
          aria-pressed={lang === code}
          onClick={() => setLang(code)}
          className={cx(
            'rounded-full px-3 py-1 transition',
            lang === code ? (dark ? 'bg-gold text-maroon-900' : 'bg-maroon text-white') : dark ? 'text-[#E6D6C2]' : 'text-mute hover:text-maroon',
          )}
        >
          {label}
        </button>
      ))}
    </div>
  )
}

export function SocialLinks({ social = {}, className = '', itemClass = '' }) {
  const items = ['instagram', 'facebook', 'youtube', 'x', 'linkedin', 'whatsappChannel'].filter((k) => social[k])
  if (!items.length) return null
  return (
    <div className={cx('flex gap-1', className)}>
      {items.map((k) => (
        <a key={k} href={social[k]} target="_blank" rel="noopener noreferrer" aria-label={k} className={cx('grid h-8 w-8 place-items-center rounded-full transition', itemClass)}>
          <BrandIcon name={k} size={15} />
        </a>
      ))}
    </div>
  )
}

export function Logo({ compact = false }) {
  const { data } = useSite()
  const p = data?.profile || {}
  return (
    <Link to="/" className="flex items-center gap-3" aria-label="Home">
      <Monogram size={compact ? 34 : 40} />
      <span className="leading-tight">
        <b className={cx('block font-semibold tracking-[0.24em] text-char', compact ? 'text-[9.5px]' : 'text-[11.5px]')}>{(p.nameEn || 'Vangaveeti Asha Kiran').toUpperCase()}</b>
        {!compact && <span lang="te" className="block font-telugu text-[10.5px] text-mute">{p.nameTe}</span>}
      </span>
    </Link>
  )
}

export function Header({ onOpenMenu }) {
  const { t } = useLang()
  const { data } = useSite()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const items = navItems(data?.settings)

  return (
    <header className={cx('sticky top-0 z-40 border-b transition-all duration-300', scrolled ? 'border-line bg-ivory/95 py-2.5 backdrop-blur-md' : 'border-transparent bg-ivory py-4')}>
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-6 px-5 sm:px-8 xl:px-12">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-5 xl:flex">
          {items.map((n) => (
            <NavLink
              key={n.key}
              to={n.to}
              end={n.to === '/'}
              className={({ isActive }) => cx('border-b-[1.5px] py-1.5 text-[12.5px] font-medium transition', isActive ? 'border-gold text-maroon' : 'border-transparent text-char hover:text-maroon')}
            >
              {t(`nav.${n.key}`)}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <SocialLinks social={data?.profile?.social} className="hidden 2xl:flex" itemClass="text-maroon hover:bg-maroon-50" />
          <div className="hidden sm:block"><LanguageSwitch /></div>
          <button type="button" onClick={onOpenMenu} aria-label="Open menu" className="grid h-10 w-10 place-items-center rounded-full text-char hover:bg-ivory-2 xl:hidden">
            <Menu size={22} />
          </button>
        </div>
      </div>
    </header>
  )
}

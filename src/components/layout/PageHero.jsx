import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { useLang } from '../../i18n/LanguageContext'

/** Shared inner-page header: breadcrumb, serif title with emphasis, intro and optional right slot. */
export function PageHero({ crumbs = [], title, em, after = '', intro, aside, children }) {
  const { t } = useLang()
  return (
    <section className="border-b border-line pt-12 pb-10 md:pt-16 md:pb-14">
      <div className="wrap">
        <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-2 text-[12px] text-mute">
          <Link to="/" className="hover:text-maroon">{t('nav.home')}</Link>
          {crumbs.map((c, i) => (
            <span key={i} className="flex items-center gap-2">
              <ChevronRight size={13} />
              {c.to ? <Link to={c.to} className="hover:text-maroon">{c.label}</Link> : <b className="font-medium text-maroon">{c.label}</b>}
            </span>
          ))}
        </nav>
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="font-serif text-5xl leading-none font-medium text-maroon md:text-[76px]">
              {title}{em && <em className="text-burg">{em}</em>}{after}
            </h1>
            {intro && <p className="lead mt-4 max-w-2xl">{intro}</p>}
          </div>
          {aside}
        </div>
        {children}
      </div>
    </section>
  )
}

import { Link } from 'react-router-dom'
import { Mail, MapPin } from 'lucide-react'
import { useLang } from '../../i18n/LanguageContext'
import { useSite } from '../../context/ContentContext'
import { Monogram } from '../ui/Common'
import { BrandIcon } from '../ui/BrandIcon'
import { Button } from '../ui/Button'
import { SocialLinks } from './Header'

export function Footer() {
  const { t, lang } = useLang()
  const { data } = useSite()
  const p = data?.profile || {}
  const year = new Date().getFullYear()

  const explore = [['about', '/about'], ['journey', '/journey'], ['service', '/public-service'], ['events', '/events'], ['updates', '/updates']]
  const media = [['gallery', '/gallery'], ['social', '/social'], ['appointments', '/appointments'], ['contact', '/connect']]

  return (
    <footer className="bg-night pt-16 pb-28 text-[#BDB3AA] md:pt-20 md:pb-8">
      <div className="wrap">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.3fr]">
          <div>
            <div className="flex items-center gap-3">
              <Monogram dark />
              <div>
                <b className="block text-[11.5px] font-semibold tracking-[0.24em] text-white">{(p.nameEn || '').toUpperCase()}</b>
                <span lang="te" className="font-telugu text-[11px] text-[#9A8F86]">{p.nameTe}</span>
              </div>
            </div>
            <p className="my-5 max-w-xs text-[13px]">{(lang === 'te' ? data?.settings?.footerIntroTe : data?.settings?.footerIntro) || t('footerIntro')}</p>
            <SocialLinks social={p.social} className="gap-2" itemClass="border border-[#3A3232] text-gold hover:border-gold" />
          </div>
          <div>
            <h3 className="mb-4 text-[11px] font-semibold tracking-[0.22em] text-gold uppercase">{t('explore')}</h3>
            <ul className="space-y-2.5 text-[13px]">
              {explore.map(([k, to]) => <li key={k}><Link to={to} className="hover:text-white">{t(`nav.${k}`)}</Link></li>)}
            </ul>
          </div>
          <div>
            <h3 className="mb-4 text-[11px] font-semibold tracking-[0.22em] text-gold uppercase">{t('media')}</h3>
            <ul className="space-y-2.5 text-[13px]">
              {media.map(([k, to]) => <li key={k}><Link to={to} className="hover:text-white">{t(`nav.${k}`)}</Link></li>)}
              <li><Link to="/privacy" className="hover:text-white">{t('privacy')}</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="mb-4 text-[11px] font-semibold tracking-[0.22em] text-gold uppercase">{t('contactTitle')}</h3>
            <ul className="space-y-3 text-[13px]">
              {p.email && <li className="flex gap-2.5"><Mail size={15} className="mt-0.5 flex-none text-gold" /><a href={`mailto:${p.email}`} className="break-all select-all hover:text-white">{p.email}</a></li>}
              {p.whatsapp && <li className="flex gap-2.5"><BrandIcon name="whatsapp" size={15} className="mt-0.5 flex-none text-gold" /><span className="select-all">{p.whatsapp}</span></li>}
              {p.address && <li className="flex gap-2.5"><MapPin size={15} className="mt-0.5 flex-none text-gold" />{p.address}</li>}
              {!p.email && !p.whatsapp && !p.address && <li className="text-[#857B73]">Contact details will be published by the office.</li>}
              <li className="pt-2"><Button to="/connect" variant="gold" size="sm">{t('publicConnect')}</Button></li>
            </ul>
          </div>
        </div>
        <div className="mt-14 flex flex-col gap-2 border-t border-[#332B2B] pt-6 text-[12px] text-[#857B73] md:flex-row md:justify-between">
          <span>© {year} {p.nameEn}. {t('rights')}</span>
          <Link to="/privacy" className="hover:text-white">{t('privacy')}</Link>
        </div>
      </div>
    </footer>
  )
}

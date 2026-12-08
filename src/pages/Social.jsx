import { ShieldCheck } from 'lucide-react'
import { useSite } from '../context/ContentContext'
import { useLang } from '../i18n/LanguageContext'
import { PageHero } from '../components/layout/PageHero'
import { Photo } from '../components/ui/Photo'
import { Button } from '../components/ui/Button'
import { Reveal } from '../components/ui/Common'
import { BrandIcon, PLATFORMS, PlatformBadge } from '../components/ui/BrandIcon'
import { TextLink } from '../components/ui/Button'

export default function Social() {
  const { data } = useSite()
  const { t } = useLang()
  const p = data.profile

  return (
    <>
      <PageHero
        crumbs={[{ label: t('nav.social') }]}
        title="Stay "
        em="Connected"
        intro="Her only official channels. Every account on this page is verified by her office."
        aside={
          <div className="flex max-w-md gap-3 rounded-xl border border-line bg-white p-4 text-[13px] text-char">
            <ShieldCheck size={20} className="flex-none text-gold-ink" />
            <div><b>Beware of impersonation.</b> If an account is not listed here, it is not official. <TextLink to="/connect?purpose=Other">Report a page</TextLink></div>
          </div>
        }
      />
      <div className="wrap grid gap-6 py-14 pb-20 sm:grid-cols-2 lg:grid-cols-3">
        {PLATFORMS.map((pl, i) => {
          const url = p.social?.[pl.key]
          return (
            <Reveal key={pl.key} delay={(i % 3) * 0.06}>
              <article className="h-full overflow-hidden rounded-2xl border border-line bg-white">
                <div className={`relative h-24 ${pl.cover}`}><div className="absolute top-4 right-4"><PlatformBadge platform={pl.key} /></div></div>
                <Photo src={p.portraitUrl} tone="person" className="relative -mt-[38px] ml-5 h-[76px] w-[76px] rounded-full border-4 border-white" />
                <div className="px-5 pt-3 pb-6">
                  <h2 className="text-lg font-semibold">{pl.label}</h2>
                  <span className="font-mono text-[12px] text-gold-ink">{p.socialHandles?.[pl.key] || t('linkToBeAdded')}</span>
                  <p className="my-3 text-[13px] text-mute">{pl.blurb}</p>
                  {url ? (
                    <Button href={url} size="sm" className="w-full"><BrandIcon name={pl.key} size={14} />{pl.cta} on {pl.label.split(' /')[0]}</Button>
                  ) : (
                    <div className="flex h-9 items-center justify-center rounded-full border border-dashed border-line text-[12px] text-mute">{t('linkToBeAdded')}</div>
                  )}
                </div>
              </article>
            </Reveal>
          )
        })}
      </div>
    </>
  )
}

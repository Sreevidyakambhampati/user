import { Link } from 'react-router-dom'
import { ArrowRight, Clock, MapPin } from 'lucide-react'
import { Photo } from '../ui/Photo'
import { DateBlock } from '../ui/Common'
import { Button, TextLink } from '../ui/Button'
import { BrandIcon, PlatformBadge } from '../ui/BrandIcon'
import { useLang } from '../../i18n/LanguageContext'
import { formatDate, readingTime, timeRange } from '../../utils/format'

const goldCats = ['Press Release', 'Media Coverage', 'Event Announcement']

export function EventCard({ event }) {
  const { t } = useLang()
  return (
    <article className="card group flex h-full flex-col transition hover:-translate-y-1 hover:shadow-soft">
      <Link to={`/events/${event.slug}`} tabIndex={-1} aria-hidden="true">
        <Photo src={event.posterUrl} tone={event.tone} alt="" caption="Event poster" className="h-52 transition duration-500 group-hover:scale-[1.02]" />
      </Link>
      <div className="grid flex-1 grid-cols-[62px_1fr] gap-4 p-5">
        <DateBlock date={event.date} />
        <div className="flex flex-col">
          <h3 className="font-serif text-[22px] leading-tight font-semibold text-char">
            <Link to={`/events/${event.slug}`} className="hover:text-maroon">{event.title}</Link>
          </h3>
          <ul className="my-3 space-y-1.5 text-[12.5px] text-mute">
            <li className="flex items-center gap-2"><Clock size={14} className="text-gold-ink" />{timeRange(event.startTime, event.endTime)}</li>
            <li className="flex items-center gap-2"><MapPin size={14} className="text-gold-ink" />{[event.venue, event.city].filter(Boolean).join(', ')}</li>
          </ul>
          <div className="mt-auto"><Button to={`/events/${event.slug}`} size="xs">{t('viewDetails')}</Button></div>
        </div>
      </div>
    </article>
  )
}

export function UpdateCard({ update, size = 'md' }) {
  const { t } = useLang()
  return (
    <article className="group flex flex-col">
      <Link to={`/updates/${update.slug}`} tabIndex={-1} aria-hidden="true" className="overflow-hidden rounded-md">
        <Photo src={update.imageUrl} tone={update.tone} alt="" className={`${size === 'sm' ? 'h-36' : 'h-56'} transition duration-500 group-hover:scale-[1.03]`} />
      </Link>
      <div className="mt-4 flex flex-wrap items-center gap-3 text-[12px] text-mute">
        <span className={`chip ${goldCats.includes(update.category) ? 'chip-gold' : ''}`}>{update.category}</span>
        <span>{formatDate(update.publishAt)}</span>
      </div>
      <h3 className={`mt-3 mb-2 font-serif leading-tight font-semibold text-char ${size === 'sm' ? 'text-[19px]' : 'text-2xl'}`}>
        <Link to={`/updates/${update.slug}`} className="hover:text-maroon">{update.title}</Link>
      </h3>
      {size !== 'sm' && <p className="mb-3 text-[13.5px] text-mute">{update.summary}</p>}
      <div><TextLink to={`/updates/${update.slug}`}>{t('readMore')}<ArrowRight size={14} /></TextLink></div>
    </article>
  )
}

export function UpdateRow({ update }) {
  const { t } = useLang()
  return (
    <article className="grid grid-cols-[110px_1fr] gap-4 border-b border-line py-5 first:pt-0 sm:grid-cols-[150px_1fr] sm:gap-5">
      <Link to={`/updates/${update.slug}`} tabIndex={-1} aria-hidden="true"><Photo src={update.imageUrl} tone={update.tone} className="h-24 rounded sm:h-28" /></Link>
      <div>
        <div className="flex flex-wrap items-center gap-3 text-[12px] text-mute">
          <span className={`chip ${goldCats.includes(update.category) ? 'chip-gold' : ''}`}>{update.category}</span>
          <span>{formatDate(update.publishAt)}</span>
        </div>
        <h3 className="mt-2 mb-1.5 font-serif text-xl leading-tight font-semibold text-char sm:text-[22px]">
          <Link to={`/updates/${update.slug}`} className="hover:text-maroon">{update.title}</Link>
        </h3>
        <TextLink to={`/updates/${update.slug}`}>{t('readMore')}</TextLink>
      </div>
    </article>
  )
}

export function FeaturedUpdate({ update }) {
  const { t } = useLang()
  return (
    <article className="group">
      <Link to={`/updates/${update.slug}`} tabIndex={-1} aria-hidden="true" className="block overflow-hidden rounded-md">
        <Photo src={update.imageUrl} tone={update.tone} caption="Featured" className="h-72 transition duration-500 group-hover:scale-[1.02] md:h-[380px]" />
      </Link>
      <div className="mt-5 flex flex-wrap items-center gap-3 text-[12px] text-mute">
        <span className="chip">{update.category}</span>
        <span>{formatDate(update.publishAt)}</span>
        <span className="h-1 w-1 rounded-full bg-gold" />
        <span>{readingTime(update.body)} min read</span>
      </div>
      <h3 className="mt-3.5 mb-2.5 font-serif text-3xl leading-[1.1] font-medium text-char md:text-[34px]">
        <Link to={`/updates/${update.slug}`} className="hover:text-maroon">{update.title}</Link>
      </h3>
      <p className="text-mute">{update.summary}</p>
      <div className="mt-4"><TextLink to={`/updates/${update.slug}`}>{t('readMore')}<ArrowRight size={14} /></TextLink></div>
    </article>
  )
}

export function ServiceCard({ item, big = false }) {
  return (
    <article className="card flex h-full flex-col">
      <Photo src={item.imageUrl} tone={item.tone} alt="" caption={item.category} className={big ? 'h-64 md:h-[330px]' : 'h-56 md:h-60'} />
      <div className="p-6">
        <div className="flex flex-wrap items-center gap-3 text-[12px] text-mute">
          <span className="chip">{item.category}</span>
          {item.date && <span>{formatDate(item.date)}</span>}
        </div>
        <h3 className="mt-3 mb-2 font-serif text-[25px] leading-tight font-semibold text-char">{item.title}</h3>
        <p className="text-[13.5px] text-mute">{item.description}</p>
      </div>
    </article>
  )
}

export function SocialCard({ platform, url, handle }) {
  const { t } = useLang()
  return (
    <article className="flex flex-col gap-3.5 rounded-2xl border border-line bg-white p-6">
      <div className="flex items-center justify-between">
        <PlatformBadge platform={platform.key} size="lg" />
        <span className="inline-flex items-center gap-1.5 rounded-full bg-ok-bg px-2 py-0.5 text-[11px] font-semibold text-ok"><span className="h-1.5 w-1.5 rounded-full bg-ok" />{t('official')}</span>
      </div>
      <h3 className="text-[17px] font-semibold text-char">{platform.label}</h3>
      <span className="w-fit rounded-md border border-dashed border-gold bg-ivory px-2.5 py-1 font-mono text-[12px] text-gold-ink">{handle || t('linkToBeAdded')}</span>
      <p className="flex-1 text-[13.5px] text-mute">{platform.blurb}</p>
      <div className="flex items-center justify-between border-t border-line pt-3.5">
        <span className="text-[12px] text-mute">{url ? new URL(url).hostname.replace('www.', '') : t('linkToBeAdded')}</span>
        {url ? (
          <Button href={url} size="xs"><BrandIcon name={platform.key} size={13} />{platform.cta}</Button>
        ) : (
          <span className="text-[12px] font-medium text-mute/80">{t('linkToBeAdded')}</span>
        )}
      </div>
    </article>
  )
}

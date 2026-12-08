import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Clock, MapPin } from 'lucide-react'
import { useSite } from '../context/ContentContext'
import { useLang } from '../i18n/LanguageContext'
import { splitEvents } from '../services/contentService'
import { PageHero } from '../components/layout/PageHero'
import { Photo } from '../components/ui/Photo'
import { Button } from '../components/ui/Button'
import { DateBlock, Reveal, SearchInput } from '../components/ui/Common'
import { EmptyState } from '../components/ui/States'
import { cx, dateParts, formatDate, mapsLink, timeRange } from '../utils/format'

function UpcomingRow({ e }) {
  const p = dateParts(e.date)
  const map = mapsLink(e)
  return (
    <article className="mb-5 grid overflow-hidden rounded-lg border border-line bg-white md:grid-cols-[300px_1fr_220px]">
      <Link to={`/events/${e.slug}`} tabIndex={-1} aria-hidden="true"><Photo src={e.posterUrl} tone={e.tone} caption="Event poster" className="h-52 md:h-full md:min-h-[220px]" /></Link>
      <div className="p-6 md:px-8 md:py-7">
        <span className="chip">{e.category}</span>
        <h2 className="my-2.5 font-serif text-3xl leading-tight font-medium text-char"><Link to={`/events/${e.slug}`} className="hover:text-maroon">{e.title}</Link></h2>
        <p className="line-clamp-3 text-[14px] text-mute">{e.description}</p>
        <div className="mt-5 flex flex-wrap gap-2.5">
          <Button to={`/events/${e.slug}`} size="sm">Event Details</Button>
          {map && <Button href={map} variant="ghost" size="sm"><MapPin size={14} />View Location</Button>}
        </div>
      </div>
      <div className="flex flex-row items-center gap-5 border-t border-line p-6 md:flex-col md:items-start md:justify-center md:border-t-0 md:border-l">
        <DateBlock date={e.date} className="w-[72px]" />
        <div className="space-y-3 text-[13px]">
          <div className="flex gap-2.5"><Clock size={15} className="mt-0.5 text-gold-ink" /><div>{timeRange(e.startTime, e.endTime)}<small className="block text-[11px] text-mute">{p.weekday}</small></div></div>
          <div className="flex gap-2.5"><MapPin size={15} className="mt-0.5 text-gold-ink" /><div>{e.venue}<small className="block text-[11px] text-mute">{e.city}</small></div></div>
        </div>
      </div>
    </article>
  )
}

export default function Events() {
  const { data } = useSite()
  const { t } = useLang()
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') === 'past' ? 'past' : 'upcoming'
  const [q, setQ] = useState('')
  const { upcoming, past } = useMemo(() => splitEvents(data.events), [data.events])

  const filter = (list) => {
    const s = q.trim().toLowerCase()
    return s ? list.filter((e) => `${e.title} ${e.city} ${e.venue} ${e.category}`.toLowerCase().includes(s)) : list
  }
  const list = filter(tab === 'past' ? past : upcoming)

  return (
    <>
      <PageHero crumbs={[{ label: t('nav.events') }]} title="" em="Events" intro="Where to meet her next, and a record of where she has been." aside={<SearchInput id="event-search" value={q} onChange={setQ} placeholder="Search by event or city" />} />
      <div className="wrap pb-20">
        <div role="tablist" aria-label="Event lists" className="my-9 flex gap-9 border-b border-line">
          {[['upcoming', t('upcomingEvents'), upcoming.length], ['past', t('pastEvents'), past.length]].map(([key, label, count]) => (
            <button
              key={key}
              role="tab"
              type="button"
              aria-selected={tab === key}
              onClick={() => setParams(key === 'past' ? { tab: 'past' } : {})}
              className={cx('-mb-px flex items-baseline gap-2.5 border-b-2 pb-3 font-serif text-2xl transition', tab === key ? 'border-maroon text-maroon' : 'border-transparent text-mute hover:text-char')}
            >
              {label}<small className="rounded-full bg-maroon-50 px-2 py-0.5 font-sans text-[11px] text-maroon">{count}</small>
            </button>
          ))}
        </div>

        {!list.length && (
          <EmptyState
            title={q ? t('noResults') : tab === 'upcoming' ? 'No upcoming events right now' : 'No past events yet'}
            message={tab === 'upcoming' ? 'New events are announced here and on her official social channels.' : undefined}
            action={q ? <Button variant="ghost" size="sm" onClick={() => setQ('')}>{t('clearFilters')}</Button> : null}
          />
        )}

        {tab === 'upcoming' && list.map((e) => <Reveal key={e.id}><UpcomingRow e={e} /></Reveal>)}

        {tab === 'past' && list.length > 0 && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {list.map((e, i) => (
              <Reveal key={e.id} delay={(i % 4) * 0.05}>
                <Link to={`/events/${e.slug}`} className="card group block h-full transition hover:shadow-soft">
                  <Photo src={e.posterUrl} tone={e.tone} className="h-40" />
                  <div className="p-4">
                    <span className="text-[11.5px] text-mute">{formatDate(e.date)} · {e.city}</span>
                    <h3 className="my-1.5 font-serif text-[19px] leading-tight font-semibold group-hover:text-maroon">{e.title}</h3>
                    <p className="line-clamp-2 text-[12px] text-mute">{e.summary || e.description}</p>
                    {e.mediaCount > 0 && <p className="mt-2 text-[12px] font-semibold text-maroon">{e.mediaCount} photos</p>}
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </>
  )
}

import { Link, useParams } from 'react-router-dom'
import { CalendarPlus, ChevronRight, MapPin } from 'lucide-react'
import { useSite } from '../context/ContentContext'
import { useLang } from '../i18n/LanguageContext'
import { splitEvents } from '../services/contentService'
import { Photo } from '../components/ui/Photo'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/States'
import { EventCard } from '../components/cards/Cards'
import { ShareBar } from '../components/ShareBar'
import { dateParts, formatTime, mapsLink, calendarLink, timeRange } from '../utils/format'

export default function EventDetail() {
  const { slug } = useParams()
  const { data } = useSite()
  const { t } = useLang()
  const event = data.events.find((e) => e.slug === slug)

  if (!event) {
    return (
      <div className="wrap py-24">
        <EmptyState title="Event not found" message="This event may have been moved or is no longer published." action={<Button to="/events" size="sm">See all events</Button>} />
      </div>
    )
  }

  const { upcoming } = splitEvents(data.events)
  const isUpcoming = upcoming.some((e) => e.id === event.id)
  const p = dateParts(event.date)
  const map = mapsLink(event)
  const [w1, ...wr] = event.title.split(' ')
  const others = upcoming.filter((e) => e.id !== event.id).slice(0, 3)

  return (
    <div className="wrap">
      <nav aria-label="Breadcrumb" className="mt-8 flex flex-wrap items-center gap-2 text-[12px] text-mute">
        <Link to="/" className="hover:text-maroon">{t('nav.home')}</Link><ChevronRight size={13} />
        <Link to="/events" className="hover:text-maroon">{t('nav.events')}</Link><ChevronRight size={13} />
        <b className="font-medium text-maroon">{event.title}</b>
      </nav>
      <div className="grid gap-10 py-10 pb-16 lg:grid-cols-[1fr_360px] lg:gap-12">
        <div>
          <span className="chip">{isUpcoming ? 'Upcoming' : 'Past event'} · {event.category}</span>
          <h1 className="mt-3.5 mb-6 font-serif text-5xl leading-[1.02] font-medium text-char md:text-[64px]">{wr.length ? <>{w1} {wr.slice(0, -1).join(' ')} <em className="text-maroon">{wr.at(-1)}</em></> : event.title}</h1>
          <Photo src={event.posterUrl} tone={event.tone} caption="Event poster" alt={`${event.title} poster`} className="h-64 rounded-md md:h-[440px]" />
          <h2 className="mt-9 mb-3 font-serif text-3xl font-medium">About this event</h2>
          {event.description.split('\n\n').map((para, i) => <p key={i} className="mb-3 text-[15px] leading-relaxed text-mute">{para}</p>)}
          {!isUpcoming && event.summary && (
            <>
              <h2 className="mt-8 mb-3 font-serif text-3xl font-medium">Summary</h2>
              <p className="text-[15px] leading-relaxed text-mute">{event.summary}</p>
            </>
          )}
          {event.agenda?.length > 0 && (
            <>
              <h2 className="mt-8 mb-4 font-serif text-3xl font-medium">Agenda</h2>
              <ol className="border-t border-line">
                {event.agenda.map((a, i) => (
                  <li key={i} className="grid grid-cols-[110px_1fr] border-b border-line py-3.5 text-[14px]"><b className="text-maroon">{formatTime(a.time)}</b>{a.item}</li>
                ))}
              </ol>
            </>
          )}
        </div>
        <aside className="flex h-fit flex-col gap-4 rounded-xl border border-line bg-white p-6 lg:sticky lg:top-24">
          <div className="flex items-center gap-3.5">
            <div className="w-[68px] rounded-md border border-line py-2 text-center"><b className="block font-serif text-3xl leading-none text-maroon">{p.day}</b><span className="text-[10px] tracking-[0.16em] text-mute uppercase">{p.month}</span></div>
            <div><b className="text-[15px]">{p.weekday}, {p.day} {p.month} {p.year}</b><div className="text-[12.5px] text-mute">{timeRange(event.startTime, event.endTime)} IST</div></div>
          </div>
          <div className="gline" />
          <div className="flex gap-2.5 text-[13px]"><MapPin size={16} className="mt-0.5 text-gold-ink" /><div>{event.venue}<small className="block text-[11.5px] text-mute">{event.city}</small></div></div>
          {map && (
            <a href={map} target="_blank" rel="noopener noreferrer" aria-label="Open location in maps" className="relative block h-36 overflow-hidden rounded-lg bg-[#F1ECE3] bg-[repeating-linear-gradient(35deg,#E3DCCF_0_2px,transparent_2px_38px),repeating-linear-gradient(-55deg,#E3DCCF_0_3px,transparent_3px_52px)]">
              <span className="absolute top-[44%] left-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2 -rotate-45 rounded-[50%_50%_50%_0] bg-maroon shadow-[0_0_0_6px_rgba(112,35,47,.15)]" />
            </a>
          )}
          {map && <Button href={map}><MapPin size={15} />Open in Maps</Button>}
          {isUpcoming && <Button href={calendarLink(event)} variant="ghost"><CalendarPlus size={15} />Add to Calendar</Button>}
          <ShareBar path={`/events/${event.slug}`} title={event.title} />
        </aside>
      </div>
      {others.length > 0 && (
        <section className="border-t border-line py-16">
          <h2 className="mb-8 font-serif text-3xl font-medium">More upcoming events</h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{others.map((e) => <EventCard key={e.id} event={e} />)}</div>
        </section>
      )}
    </div>
  )
}

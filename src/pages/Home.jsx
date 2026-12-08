import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { AlertCircle, ArrowRight, CalendarDays, HandHeart, Megaphone, MessageCircle, Play, Star } from 'lucide-react'
import { useSite } from '../context/ContentContext'
import { useLang } from '../i18n/LanguageContext'
import { splitEvents } from '../services/contentService'
import { Photo } from '../components/ui/Photo'
import { Button, TextLink } from '../components/ui/Button'
import { Reveal, SectionHeading } from '../components/ui/Common'
import { EmptyState } from '../components/ui/States'
import { EventCard, FeaturedUpdate, ServiceCard, SocialCard, UpdateRow } from '../components/cards/Cards'
import { PLATFORMS, BrandIcon } from '../components/ui/BrandIcon'
import { Lightbox } from '../components/Lightbox'
import { dateParts, timeRange } from '../utils/format'

function Hero({ profile, nextEvent }) {
  const { t, lang } = useLang()
  const reduce = useReducedMotion()
  const rise = (delay) => (reduce ? {} : { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] } })
  const [first, ...rest] = (profile.nameEn || '').split(' ')
  const tagline = lang === 'te' && profile.taglineTe ? profile.taglineTe : profile.tagline
  const np = nextEvent ? dateParts(nextEvent.date) : null

  return (
    <section className="relative grid lg:min-h-[700px] lg:grid-cols-[1.08fr_.92fr]">
      <div className="relative flex flex-col justify-center px-5 pt-10 pb-14 sm:px-10 lg:py-20 lg:pr-14 lg:pl-[max(56px,calc((100vw-1200px)/2))]">
        <motion.div {...rise(0)} className="eyebrow">{t('officialWebsite')}</motion.div>
        <motion.h1 {...rise(0.08)} className="mt-5 mb-2.5 font-serif text-[54px] leading-[0.95] font-medium tracking-[-0.01em] text-maroon sm:text-[76px] xl:text-[104px]">
          {first}
          <span className="block font-normal text-burg italic">{rest.join(' ')}</span>
        </motion.h1>
        <motion.div {...rise(0.16)} lang="te" className="mb-6 font-telugu text-xl text-gold-ink md:text-[22px]">{profile.nameTe}</motion.div>
        <motion.p {...rise(0.22)} className="max-w-[520px] font-serif text-2xl leading-tight text-char italic md:text-[28px]">{tagline}</motion.p>
        <motion.p {...rise(0.28)} className="mt-5 mb-8 max-w-[480px] text-mute">{profile.shortBio}</motion.p>
        <motion.div {...rise(0.34)} className="flex flex-col gap-3 sm:flex-row">
          <Button to="/journey" size="lg">{t('knowJourney')}<ArrowRight size={16} /></Button>
          <Button to="/connect" variant="ghost" size="lg">{t('connectWithHer')}</Button>
        </motion.div>
        <div className="absolute bottom-7 hidden items-center gap-2.5 text-[10.5px] tracking-[0.24em] text-mute uppercase before:h-7 before:w-px before:bg-gold lg:flex">{t('scroll')}</div>
      </div>
      <div className="relative px-5 pb-10 sm:px-10 lg:py-14 lg:pr-[max(56px,calc((100vw-1200px)/2+56px))] lg:pl-0">
        <div className="pointer-events-none absolute top-9 right-[max(36px,calc((100vw-1200px)/2+36px))] bottom-[76px] -left-5 hidden rounded-t-[240px] rounded-b-md border border-gold/70 lg:block" />
        <motion.div
          initial={reduce ? false : { clipPath: 'inset(100% 0 0 0 round 240px 240px 6px 6px)' }}
          animate={{ clipPath: 'inset(0% 0 0 0 round 240px 240px 6px 6px)' }}
          transition={{ duration: 1, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          className="h-[420px] sm:h-[520px] lg:h-full lg:min-h-[600px]"
        >
          <Photo src={profile.portraitUrl} tone="person" alt={`Portrait of ${profile.nameEn}`} caption="Official portrait" className="arch h-full" eager />
        </motion.div>
        {nextEvent && (
          <motion.div {...rise(0.6)} className="absolute bottom-16 left-5 z-10 sm:left-10 lg:bottom-24 lg:-left-14">
            <Link to={`/events/${nextEvent.slug}`} className="flex w-[270px] gap-3 rounded-2xl bg-white p-4 shadow-soft transition hover:-translate-y-0.5">
              <div className="w-11 border-r border-line pr-3 text-center">
                <b className="block font-serif text-[28px] leading-none text-maroon">{np.day}</b>
                <small className="text-[10px] tracking-[0.1em] text-mute uppercase">{np.month}</small>
              </div>
              <div>
                <p className="text-[12.5px] leading-snug font-semibold text-char">{t('next')}: {nextEvent.title}</p>
                <span className="text-[11px] text-mute">{timeRange(nextEvent.startTime, nextEvent.endTime)} · {nextEvent.city}</span>
              </div>
            </Link>
          </motion.div>
        )}
      </div>
    </section>
  )
}

export default function Home() {
  const { data } = useSite()
  const { t } = useLang()
  const [lightbox, setLightbox] = useState(null)
  const { profile, journey, services, updates, events, gallery } = data
  const { upcoming } = splitEvents(events)
  const featuredGallery = (gallery.filter((g) => g.featured).length >= 6 ? gallery.filter((g) => g.featured) : gallery).slice(0, 6)
  const stats = (profile.stats || []).filter((s) => s.value)
  const featured = updates.find((u) => u.important) || updates[0]
  const otherUpdates = updates.filter((u) => u.id !== featured?.id).slice(0, 3)
  const gallerySpans = ['col-span-2 row-span-2', '', 'row-span-2', '', '', 'col-span-2']

  return (
    <>
      <Hero profile={profile} nextEvent={upcoming[0]} />

      {/* Introduction */}
      <section className="border-t border-line bg-white py-20 md:py-24">
        <div className="wrap grid items-center gap-12 lg:grid-cols-[5fr_7fr] lg:gap-20">
          <Reveal>
            <div className="eyebrow">{t('introduction')}</div>
            <blockquote className="mt-6 font-serif text-[28px] leading-snug text-char italic before:block before:font-serif before:text-[90px] before:leading-[0.6] before:text-gold before:not-italic before:content-['\201C'] md:text-[34px]">
              {profile.quote}
            </blockquote>
            <p className="mt-4 text-[12px] text-mute">— {profile.nameEn}</p>
          </Reveal>
          <Reveal delay={0.1}>
            <h2 className="h-section">{t('h.intro')[0]}<em>{t('h.intro')[1]}</em>{t('h.intro')[2]}</h2>
            <p className="lead mt-5">{profile.intro}</p>
            {stats.length > 0 && (
              <dl className="mt-10 grid grid-cols-3 border-t border-line">
                {stats.map((s) => (
                  <div key={s.label} className="py-5">
                    <dd className="font-serif text-4xl font-medium text-maroon">{s.value}</dd>
                    <dt className="text-[12px] text-mute">{s.label}</dt>
                  </div>
                ))}
              </dl>
            )}
            <div className="mt-8"><TextLink to="/about">{t('readMoreAbout')}<ArrowRight size={14} /></TextLink></div>
          </Reveal>
        </div>
      </section>

      {/* Journey */}
      <section className="py-20 md:py-24">
        <div className="wrap">
          <SectionHeading eyebrow={t('herJourney')} heading={t('h.journey')} aside={<p className="max-w-sm text-mute">Milestones from her personal and public life, in order.</p>} />
          <div className="relative grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-7">
            <div className="absolute top-[252px] right-0 left-0 hidden h-px bg-gold lg:block" />
            {journey.slice(0, 4).map((j, i) => (
              <Reveal key={j.id} delay={i * 0.08}>
                <Photo src={j.imageUrl} tone={j.tone} alt="" className="h-56 rounded-md" />
                <div className={`relative z-[1] my-6 h-[13px] w-[13px] rounded-full border-2 border-maroon ${i === journey.length - 1 || i === 3 ? 'bg-maroon' : 'bg-ivory'}`} />
                <div className="font-serif text-3xl text-gold-ink">{j.year}</div>
                <h3 className="mt-1 mb-2 font-serif text-2xl font-semibold text-char">{j.title}</h3>
                <p className="text-[13.5px] text-mute">{j.description}</p>
              </Reveal>
            ))}
          </div>
          <div className="mt-10"><Button to="/journey" variant="ghost" size="sm">{t('exploreJourney')}<ArrowRight size={14} /></Button></div>
        </div>
      </section>

      {/* Public service */}
      <section className="bg-white py-20 md:py-24">
        <div className="wrap">
          <SectionHeading eyebrow={t('publicService')} heading={t('h.service')} aside={<TextLink to="/public-service">{t('allInitiatives')}<ArrowRight size={14} /></TextLink>} />
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr]">
            {services.slice(0, 3).map((s, i) => (
              <Reveal key={s.id} delay={i * 0.08} className={i === 0 ? 'md:col-span-2 lg:col-span-1' : ''}><ServiceCard item={s} big={i === 0} /></Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Updates */}
      <section className="py-20 md:py-24">
        <div className="wrap">
          <SectionHeading eyebrow={t('latestUpdates')} heading={t('h.updates')} aside={<Button to="/updates" variant="ghost" size="sm">{t('viewAllUpdates')}<ArrowRight size={14} /></Button>} />
          {featured ? (
            <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:gap-8">
              <Reveal><FeaturedUpdate update={featured} /></Reveal>
              <Reveal delay={0.1}><div className="flex flex-col">{otherUpdates.map((u) => <UpdateRow key={u.id} update={u} />)}</div></Reveal>
            </div>
          ) : (
            <EmptyState title="No updates yet" message="News and announcements will appear here." />
          )}
        </div>
      </section>

      {/* Events */}
      <section className="bg-white py-20 md:py-24">
        <div className="wrap">
          <SectionHeading eyebrow={t('upcomingEvents')} heading={t('h.events')} aside={<TextLink to="/events">{t('allEvents')}<ArrowRight size={14} /></TextLink>} />
          {upcoming.length ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {upcoming.slice(0, 3).map((e, i) => <Reveal key={e.id} delay={i * 0.08}><EventCard event={e} /></Reveal>)}
            </div>
          ) : (
            <EmptyState title="No upcoming events" message="New events will be announced here and on her official channels." action={<Button to="/events" variant="ghost" size="sm">See past events</Button>} />
          )}
        </div>
      </section>

      {/* Gallery */}
      <section className="py-20 md:py-24">
        <div className="wrap">
          <SectionHeading eyebrow={t('photoGallery')} heading={t('h.gallery')} aside={<Button to="/gallery" variant="ghost" size="sm">{t('viewGallery')}<ArrowRight size={14} /></Button>} />
          <div className="grid auto-rows-[130px] grid-cols-2 gap-3 md:auto-rows-[150px] md:grid-cols-4 md:gap-3.5">
            {featuredGallery.map((g, i) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setLightbox(i)}
                aria-label={`Open ${g.title}`}
                className={`group relative overflow-hidden rounded ${gallerySpans[i] || ''}`}
              >
                {g.url ? <img src={g.url} alt={g.alt} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105" /> : <Photo tone={g.tone} alt={g.alt} caption={g.category} className="absolute inset-0 transition duration-500 group-hover:scale-105" />}
                {g.type === 'video' && <span className="absolute inset-0 z-[2] m-auto grid h-12 w-12 place-items-center rounded-full bg-white/90 text-maroon shadow-soft"><Play size={18} fill="currentColor" /></span>}
              </button>
            ))}
          </div>
        </div>
      </section>
      <Lightbox items={featuredGallery} index={lightbox} onClose={() => setLightbox(null)} onIndex={setLightbox} />

      {/* Social */}
      <section className="bg-ivory-2 py-20 md:py-24">
        <div className="wrap">
          <SectionHeading eyebrow={t('socialMedia')} heading={t('h.social')} aside={<p className="max-w-sm text-mute">Only accounts verified by the office are linked here. Beware of unofficial pages using her name.</p>} />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {PLATFORMS.map((p, i) => (
              <Reveal key={p.key} delay={(i % 3) * 0.06}><SocialCard platform={p} url={profile.social?.[p.key]} handle={profile.socialHandles?.[p.key]} /></Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Public connect */}
      <section className="py-20 md:py-24">
        <div className="wrap">
          <Reveal>
            <div className="relative grid items-center gap-12 overflow-hidden rounded-lg bg-maroon px-7 py-14 text-[#F4EAE0] md:px-16 md:py-[72px] lg:grid-cols-[1.3fr_1fr] lg:gap-16">
              <div className="pointer-events-none absolute -top-32 -right-32 h-[420px] w-[420px] rounded-full border border-gold/35" />
              <div className="pointer-events-none absolute -top-16 -right-16 h-[300px] w-[300px] rounded-full border border-gold/25" />
              <div className="relative z-[1]">
                <div className="eyebrow text-gold!">{t('publicConnect')}</div>
                <h2 className="mt-5 mb-4 font-serif text-[44px] leading-none font-medium text-white md:text-[56px]">
                  {t('h.connect')[0]}<em className="text-gold">{t('h.connect')[1]}</em>
                </h2>
                <p className="max-w-md text-[#D9C6BC]">{t('connectCta')}</p>
                <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                  <Button to="/connect" variant="gold">{t('writeToTeam')}<ArrowRight size={15} /></Button>
                  {profile.whatsapp && <Button href={`https://wa.me/${profile.whatsapp.replace(/\D/g, '')}`} variant="light"><BrandIcon name="whatsapp" size={15} />{t('officialWhatsapp')}</Button>}
                </div>
              </div>
              <ul className="relative z-[1] grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {[
                  [MessageCircle, 'General Enquiry'], [AlertCircle, 'Public Grievance'], [CalendarDays, 'Event Invitation'],
                  [HandHeart, 'Social Service Request'], [Star, 'Suggestion'], [Megaphone, 'Media Enquiry'],
                ].map(([Icon, label]) => (
                  <li key={label}>
                    <Link to={`/connect?purpose=${encodeURIComponent(label)}`} className="flex items-center gap-2.5 rounded-lg border border-white/15 px-4 py-3.5 text-[13px] transition hover:border-gold/60 hover:bg-white/5">
                      <Icon size={17} className="text-gold" />{label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}

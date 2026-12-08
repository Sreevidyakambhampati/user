import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ChevronRight } from 'lucide-react'
import { useSite } from '../context/ContentContext'
import { useLang } from '../i18n/LanguageContext'
import { Photo } from '../components/ui/Photo'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/States'
import { UpdateCard } from '../components/cards/Cards'
import { ShareBar } from '../components/ShareBar'
import { formatDate, readingTime } from '../utils/format'
import { RichText } from '../utils/richText'

export default function UpdateDetail() {
  const { slug } = useParams()
  const { data } = useSite()
  const { t } = useLang()
  const update = data.updates.find((u) => u.slug === slug)

  if (!update) {
    return (
      <div className="wrap py-24">
        <EmptyState title="Update not found" message="This update may have been removed or is not yet published." action={<Button to="/updates" size="sm">See all updates</Button>} />
      </div>
    )
  }

  const related = data.updates.filter((u) => u.id !== update.id && u.category === update.category).concat(data.updates.filter((u) => u.id !== update.id && u.category !== update.category)).slice(0, 3)

  return (
    <article>
      <header className="wrap max-w-[860px]! pt-10 text-center md:pt-14">
        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center justify-center gap-2 text-[12px] text-mute">
          <Link to="/" className="hover:text-maroon">{t('nav.home')}</Link><ChevronRight size={13} />
          <Link to="/updates" className="hover:text-maroon">{t('nav.updates')}</Link><ChevronRight size={13} />
          <b className="font-medium text-maroon">{update.category}</b>
        </nav>
        <span className="chip">{update.category}</span>
        <h1 className="mt-5 font-serif text-4xl leading-[1.08] font-medium text-char md:text-[56px]">{update.title}</h1>
        <p className="lead mx-auto mt-5 max-w-2xl">{update.summary}</p>
        <div className="mt-5 flex items-center justify-center gap-3 text-[12.5px] text-mute">
          <span>{formatDate(update.publishAt, { long: true })}</span><span className="h-1 w-1 rounded-full bg-gold" /><span>{readingTime(update.body)} min read</span>
        </div>
      </header>
      <div className="wrap mt-10 max-w-[1000px]!">
        <Photo src={update.imageUrl} tone={update.tone} alt="" className="h-64 rounded-md md:h-[460px]" />
      </div>
      <div className="wrap max-w-[720px]! py-12">
        <div className="text-[17px] leading-[1.85] text-char">
          <RichText text={update.body} />
        </div>
        <div className="mt-10 flex flex-col gap-5 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
          <Link to="/updates" className="inline-flex items-center gap-2 text-[13px] font-semibold text-maroon"><ArrowLeft size={15} />All updates</Link>
          <div className="sm:w-64"><ShareBar path={`/updates/${update.slug}`} title={update.title} /></div>
        </div>
      </div>
      {related.length > 0 && (
        <section className="border-t border-line bg-white py-16">
          <div className="wrap">
            <h2 className="mb-8 font-serif text-3xl font-medium">More updates</h2>
            <div className="grid gap-9 sm:grid-cols-2 lg:grid-cols-3">{related.map((u) => <UpdateCard key={u.id} update={u} />)}</div>
          </div>
        </section>
      )}
    </article>
  )
}

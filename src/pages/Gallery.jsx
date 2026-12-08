import { useMemo, useState } from 'react'
import { Play } from 'lucide-react'
import { useSite } from '../context/ContentContext'
import { useLang } from '../i18n/LanguageContext'
import { PageHero } from '../components/layout/PageHero'
import { FilterChips } from '../components/ui/Common'
import { Photo } from '../components/ui/Photo'
import { EmptyState } from '../components/ui/States'
import { Button } from '../components/ui/Button'
import { Lightbox } from '../components/Lightbox'

const CATEGORIES = ['Personal', 'Public Meetings', 'Events', 'Public Service', 'Media Coverage', 'Videos']
const SPANS = ['row-span-2', 'col-span-2', '', '', 'row-span-2', '', 'col-span-2', '']
const STEP = 12

export default function Gallery() {
  const { data } = useSite()
  const { t } = useLang()
  const [cat, setCat] = useState('All')
  const [shown, setShown] = useState(STEP)
  const [open, setOpen] = useState(null)

  const items = useMemo(() => data.gallery.filter((g) => {
    if (cat === 'All') return true
    if (cat === 'Videos') return g.type === 'video'
    return g.category === cat
  }), [data.gallery, cat])
  const visible = items.slice(0, shown)

  return (
    <>
      <PageHero crumbs={[{ label: t('nav.gallery') }]} title="The " em="Gallery">
        <FilterChips className="mt-7" options={[{ value: 'All', label: t('all') }, ...CATEGORIES]} value={cat} onChange={(v) => { setCat(v); setShown(STEP) }} label="Filter gallery" />
      </PageHero>
      <div className="wrap py-10 pb-20">
        {visible.length ? (
          <div className="grid auto-rows-[140px] grid-cols-2 gap-2.5 md:auto-rows-[170px] md:grid-cols-4 md:gap-3.5">
            {visible.map((g, i) => (
              <button key={g.id} type="button" onClick={() => setOpen(i)} aria-label={`Open ${g.title}`} className={`group relative overflow-hidden rounded ${SPANS[i % SPANS.length]}`}>
                {g.url ? (
                  <img src={g.url} alt={g.alt || g.title} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                ) : (
                  <Photo tone={g.tone} alt={g.alt || g.title} caption={g.type === 'video' ? 'Video' : g.category} className="absolute inset-0 transition duration-500 group-hover:scale-105" />
                )}
                <span className="absolute inset-x-0 bottom-0 z-[3] translate-y-full bg-gradient-to-t from-black/70 to-transparent p-3 text-left text-[12.5px] text-white transition group-hover:translate-y-0 group-focus-visible:translate-y-0">{g.title}</span>
                {g.type === 'video' && <span className="absolute inset-0 z-[2] m-auto grid h-12 w-12 place-items-center rounded-full bg-white/90 text-maroon shadow-soft"><Play size={18} fill="currentColor" /></span>}
              </button>
            ))}
          </div>
        ) : (
          <EmptyState title="Nothing in this category yet" action={<Button variant="ghost" size="sm" onClick={() => setCat('All')}>{t('clearFilters')}</Button>} />
        )}
        {shown < items.length && (
          <div className="mt-10 text-center"><Button variant="ghost" size="sm" onClick={() => setShown((s) => s + STEP)}>{t('loadMore')}</Button></div>
        )}
      </div>
      <Lightbox items={visible} index={open} onClose={() => setOpen(null)} onIndex={setOpen} />
    </>
  )
}

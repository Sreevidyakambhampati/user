import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useSite } from '../context/ContentContext'
import { useLang } from '../i18n/LanguageContext'
import { PageHero } from '../components/layout/PageHero'
import { FilterChips, Pagination, Reveal, SearchInput } from '../components/ui/Common'
import { FeaturedUpdate, UpdateCard } from '../components/cards/Cards'
import { EmptyState } from '../components/ui/States'
import { Button } from '../components/ui/Button'

const CATEGORIES = ['Announcement', 'Important Update', 'Press Release', 'Event Announcement', 'Public Statement', 'Media Coverage']
const PER_PAGE = 6

export default function Updates() {
  const { data } = useSite()
  const { t } = useLang()
  const [params, setParams] = useSearchParams()
  const cat = params.get('category') || 'All'
  const [q, setQ] = useState('')
  const [page, setPage] = useState(1)

  useEffect(() => { setPage(1) }, [cat, q])

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase()
    return data.updates.filter((u) => (cat === 'All' || u.category === cat) && (!s || `${u.title} ${u.summary} ${u.body}`.toLowerCase().includes(s)))
  }, [data.updates, cat, q])

  const showFeatured = cat === 'All' && !q && page === 1
  const featured = showFeatured ? filtered.find((u) => u.important) || filtered[0] : null
  const rest = filtered.filter((u) => u.id !== featured?.id)
  const pages = Math.max(1, Math.ceil(rest.length / PER_PAGE))
  const pageItems = rest.slice((page - 1) * PER_PAGE, page * PER_PAGE)

  return (
    <>
      <PageHero crumbs={[{ label: t('nav.updates') }]} title="Updates & " em="Announcements" aside={<SearchInput id="updates-search" value={q} onChange={setQ} placeholder="Search updates, statements, press…" />} />
      <div className="wrap py-9 pb-20">
        <FilterChips
          className="mb-10"
          options={[{ value: 'All', label: t('all') }, ...CATEGORIES]}
          value={cat}
          onChange={(v) => setParams(v === 'All' ? {} : { category: v })}
          label="Filter by category"
        />
        {!filtered.length && (
          <EmptyState title={t('noResults')} message="Try another category or search term." action={<Button variant="ghost" size="sm" onClick={() => { setQ(''); setParams({}) }}>{t('clearFilters')}</Button>} />
        )}
        {featured && (
          <div className="mb-12 border-b border-line pb-12">
            <FeaturedUpdate update={featured} />
          </div>
        )}
        <div className="grid gap-9 sm:grid-cols-2 lg:grid-cols-3">
          {pageItems.map((u, i) => <Reveal key={u.id} delay={(i % 3) * 0.06}><UpdateCard update={u} /></Reveal>)}
        </div>
        <Pagination page={page} pages={pages} onChange={(n) => { setPage(n); window.scrollTo({ top: 0, behavior: 'smooth' }) }} />
      </div>
    </>
  )
}

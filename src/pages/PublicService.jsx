import { useMemo, useState } from 'react'
import { useSite } from '../context/ContentContext'
import { useLang } from '../i18n/LanguageContext'
import { PageHero } from '../components/layout/PageHero'
import { FilterChips, Reveal, SearchInput } from '../components/ui/Common'
import { ServiceCard } from '../components/cards/Cards'
import { EmptyState } from '../components/ui/States'
import { Button } from '../components/ui/Button'

const CATEGORIES = ['Community Interactions', 'Public Meetings', 'Social Initiatives', 'Public Grievances', 'Women & Youth', 'Community Development']

export default function PublicService() {
  const { data } = useSite()
  const { t } = useLang()
  const [cat, setCat] = useState('All')
  const [q, setQ] = useState('')

  const items = useMemo(() => {
    const s = q.trim().toLowerCase()
    return data.services.filter((x) => (cat === 'All' || x.category === cat) && (!s || `${x.title} ${x.description} ${x.category}`.toLowerCase().includes(s)))
  }, [data.services, cat, q])

  return (
    <>
      <PageHero
        crumbs={[{ label: t('nav.service') }]}
        title="Public "
        em="Service"
        intro="Activities and initiatives, organised by the way people experience them."
        aside={<SearchInput id="service-search" value={q} onChange={setQ} placeholder="Search activities" />}
      />
      <div className="wrap py-10 pb-20">
        <FilterChips className="mb-9" options={[{ value: 'All', label: t('all') }, ...CATEGORIES]} value={cat} onChange={setCat} label="Filter by category" />
        {items.length ? (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((s, i) => <Reveal key={s.id} delay={(i % 3) * 0.06}><ServiceCard item={s} /></Reveal>)}
          </div>
        ) : (
          <EmptyState title={t('noResults')} message="Try another category or search term." action={<Button variant="ghost" size="sm" onClick={() => { setCat('All'); setQ('') }}>{t('clearFilters')}</Button>} />
        )}
      </div>
    </>
  )
}

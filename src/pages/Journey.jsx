import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { Link2 } from 'lucide-react'
import { useSite } from '../context/ContentContext'
import { useLang } from '../i18n/LanguageContext'
import { PageHero } from '../components/layout/PageHero'
import { FilterChips } from '../components/ui/Common'
import { Photo } from '../components/ui/Photo'
import { EmptyState } from '../components/ui/States'
import { Button } from '../components/ui/Button'
import { cx } from '../utils/format'

function Entry({ item, index, last }) {
  const reduce = useReducedMotion()
  const right = index % 2 === 1
  const related = item.relatedUrl ? (
    item.relatedUrl.startsWith('/') ? (
      <Link to={item.relatedUrl} className="mt-3 inline-flex items-center gap-1.5 text-[12px] font-semibold text-maroon hover:underline"><Link2 size={13} />{item.relatedLabel || 'Related'}</Link>
    ) : (
      <a href={item.relatedUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-[12px] font-semibold text-maroon hover:underline"><Link2 size={13} />{item.relatedLabel || 'Related'}</a>
    )
  ) : null

  const card = (
    <motion.div
      initial={reduce ? false : { opacity: 0, x: right ? 24 : -24 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="grid overflow-hidden rounded-lg border border-line bg-white sm:grid-cols-[190px_1fr]"
    >
      <Photo src={item.imageUrl} tone={item.tone} alt="" className="min-h-44 sm:min-h-[190px]" />
      <div className="p-6">
        <span className="chip chip-gold">{item.category}</span>
        <h2 className="mt-3 mb-1.5 font-serif text-2xl leading-tight font-semibold text-char">{item.title}</h2>
        <p className="text-[13.5px] text-mute">{item.description}</p>
        {related}
      </div>
    </motion.div>
  )
  const year = <div className={cx('font-serif text-5xl leading-none font-medium text-gold-ink md:text-[56px]', right ? 'md:text-left' : 'md:text-right')}>{item.year}</div>
  const node = <div className={cx('mx-auto hidden h-[18px] w-[18px] rounded-full border-2 border-maroon shadow-[0_0_0_6px_var(--color-ivory),0_0_0_7px_rgba(212,180,119,.5)] md:block', last ? 'bg-maroon' : 'bg-ivory')} />

  return (
    <div className="relative mb-12 grid items-center gap-4 pl-8 md:grid-cols-[1fr_80px_1fr] md:gap-0 md:pl-0">
      <span className={cx('absolute top-2 left-0 h-3.5 w-3.5 rounded-full border-2 border-maroon md:hidden', last ? 'bg-maroon' : 'bg-ivory')} />
      {right ? (<><div className="md:order-1">{card}</div><div className="md:order-2">{node}</div><div className="order-first md:order-3 md:pl-2.5">{year}</div></>) : (<><div className="md:pr-2.5">{year}</div>{node}{card}</>)}
    </div>
  )
}

export default function Journey() {
  const { data } = useSite()
  const { t } = useLang()
  const [cat, setCat] = useState('All')
  const cats = useMemo(() => ['All', ...new Set(data.journey.map((j) => j.category))], [data.journey])
  const items = cat === 'All' ? data.journey : data.journey.filter((j) => j.category === cat)

  return (
    <>
      <PageHero crumbs={[{ label: t('nav.journey') }]} title="Her " em="Journey" intro="A chronological record of milestones in her personal and public life.">
        <FilterChips className="mt-7" options={cats.map((c) => ({ value: c, label: c === 'All' ? t('all') : c }))} value={cat} onChange={setCat} label="Filter milestones" />
      </PageHero>
      <div className="wrap">
        <div className="relative py-16 md:py-20">
          <div className="absolute top-16 bottom-16 left-[6px] w-px bg-[linear-gradient(var(--color-gold),var(--color-gold)_80%,transparent)] md:left-1/2" />
          {items.length ? items.map((j, i) => <Entry key={j.id} item={j} index={i} last={i === items.length - 1} />) : <EmptyState title="No milestones in this category" action={<Button variant="ghost" size="sm" onClick={() => setCat('All')}>{t('clearFilters')}</Button>} />}
        </div>
      </div>
    </>
  )
}

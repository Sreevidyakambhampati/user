import { ArrowRight, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useSite } from '../context/ContentContext'
import { useLang } from '../i18n/LanguageContext'
import { Photo } from '../components/ui/Photo'
import { Button, TextLink } from '../components/ui/Button'
import { Reveal } from '../components/ui/Common'

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI']

function Section({ eyebrow, title, em, text, tone, image, reverse, link }) {
  return (
    <Reveal>
      <div className="grid items-center gap-10 border-t border-line py-14 md:grid-cols-2 md:gap-16">
        <Photo src={image} tone={tone} alt="" className={`h-72 rounded md:h-[380px] ${reverse ? 'md:order-2' : ''}`} />
        <div>
          <div className="eyebrow">{eyebrow}</div>
          <h2 className="mt-3 mb-4 font-serif text-4xl leading-tight font-medium text-char md:text-[40px]">{title} <em className="text-maroon">{em}</em></h2>
          {text.split('\n\n').map((p, i) => <p key={i} className="mb-3 text-mute">{p}</p>)}
          {link}
        </div>
      </div>
    </Reveal>
  )
}

export default function About() {
  const { data } = useSite()
  const { t } = useLang()
  const p = data.profile
  const a = p.about || {}
  const [first, ...rest] = (p.nameEn || '').split(' ')

  return (
    <div className="wrap">
      <section className="grid items-center gap-12 py-12 md:py-16 lg:grid-cols-[.9fr_1.1fr] lg:gap-16">
        <Photo src={p.portraitUrl} tone="person" alt={`Portrait of ${p.nameEn}`} caption="Profile photograph" className="h-[440px] rounded-t-[260px] rounded-b md:h-[560px]" eager />
        <div>
          <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-2 text-[12px] text-mute">
            <Link to="/" className="hover:text-maroon">{t('nav.home')}</Link><ChevronRight size={13} /><b className="font-medium text-maroon">{t('nav.about')}</b>
          </nav>
          <div className="eyebrow">{t('nav.about')}</div>
          <h1 className="mt-4 mb-2 font-serif text-6xl leading-[0.95] font-medium text-maroon md:text-[80px]">{first}<br /><em className="text-burg">{rest.join(' ')}</em></h1>
          <div lang="te" className="font-telugu text-xl text-gold-ink">{p.nameTe}</div>
          {p.designation && <p className="mt-3 text-sm font-semibold tracking-[0.12em] text-char uppercase">{p.designation}</p>}
          <p className="lead mt-6">{p.intro}</p>
        </div>
      </section>

      <Section eyebrow="Personal Background" title="Where it all" em="began" text={a.background || ''} image={a.backgroundImage} tone="warm person" />
      <Section eyebrow="Family Legacy" title="A legacy carried" em="forward" text={a.legacy || ''} image={a.legacyImage} tone="dark person" reverse />
      <Section eyebrow="Public Journey" title="Stepping into" em="public life" text={a.journey || ''} image={a.journeyImage} tone="scene" link={<TextLink to="/journey">See the full timeline<ArrowRight size={14} /></TextLink>} />

      <section className="border-t border-line pt-14 text-center">
        <div className="eyebrow eyebrow-center">Vision &amp; Values</div>
        <h2 className="h-section">What guides her <em>work</em></h2>
      </section>
      <div className="mt-10 mb-16 grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
        {(a.values || []).map((v, i) => (
          <Reveal key={v.title} delay={i * 0.06} className="bg-white p-7">
            <span className="font-serif text-sm text-gold-ink">{ROMAN[i]}</span>
            <b className="mt-2 mb-1.5 block font-serif text-2xl font-semibold text-maroon">{v.title}</b>
            <span className="text-[13px] text-mute">{v.text}</span>
          </Reveal>
        ))}
      </div>

      <Reveal>
        <div className="relative mb-20 grid items-center gap-8 overflow-hidden rounded-lg bg-maroon px-8 py-12 md:grid-cols-[1.6fr_1fr] md:px-14">
          <div className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full border border-gold/30" />
          <div className="relative">
            <div className="eyebrow text-gold">Commitment to Public Service</div>
            <p className="mt-4 font-serif text-2xl leading-snug text-white italic md:text-3xl">{a.commitment}</p>
          </div>
          <div className="relative md:justify-self-end"><Button to="/connect" variant="gold">{t('connectWithHer')}</Button></div>
        </div>
      </Reveal>
    </div>
  )
}

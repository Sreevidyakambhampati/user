import { PageHero } from '../components/layout/PageHero'
import { Button } from '../components/ui/Button'
import { useLang } from '../i18n/LanguageContext'

export function Privacy() {
  const { t } = useLang()
  const sections = [
    ['What we collect', 'When you use Public Connect we collect the details you enter: your name, mobile number, optional email address, district, the purpose and text of your message, and any file you choose to attach.'],
    ['How we use it', 'Your details are used only to read, route and respond to your message, and to follow up on the concern you raised. They are not sold or used for advertising.'],
    ['Who can see it', 'Only authorised members of the office team can see your message. Access to the admin console is restricted and logged.'],
    ['How long we keep it', 'Messages are kept for as long as needed to resolve them and to meet record-keeping obligations, after which they are deleted or archived.'],
    ['Cookies and storage', 'This website does not use advertising cookies. It stores your language choice in your browser so the site opens in the language you picked.'],
    ['Your choices', 'You can ask for your message or details to be corrected or deleted by writing to us through Public Connect and quoting your reference number.'],
  ]
  return (
    <>
      <PageHero crumbs={[{ label: t('privacy') }]} title="Privacy " em="Policy" intro="How this website handles the information you share with us." />
      <div className="wrap max-w-[760px]! py-12 pb-20">
        <p className="mb-8 rounded-lg bg-gold-l px-4 py-3 text-[13px] text-gold-ink">This policy is a starting draft and should be reviewed by the office before launch.</p>
        {sections.map(([h, p]) => (
          <section key={h} className="mb-7">
            <h2 className="mb-2 font-serif text-2xl font-semibold text-char">{h}</h2>
            <p className="leading-relaxed text-mute">{p}</p>
          </section>
        ))}
      </div>
    </>
  )
}

export function NotFound() {
  return (
    <section className="wrap py-28 text-center">
      <p className="font-serif text-[120px] leading-none text-gold">404</p>
      <h1 className="mt-2 font-serif text-4xl font-medium text-maroon">This page could not be found</h1>
      <p className="lead mx-auto mt-3 max-w-md">The link may be old or mistyped. Try the home page or one of the sections below.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button to="/">Go to Home</Button>
        <Button to="/events" variant="ghost">Events</Button>
        <Button to="/updates" variant="ghost">Updates</Button>
      </div>
    </section>
  )
}

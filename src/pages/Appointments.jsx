import { useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { AlertCircle, CalendarCheck, CalendarX2, Check, ChevronLeft, ChevronRight, Clock, Copy, Info, Loader2, MapPin, Search } from 'lucide-react'
import { useLang } from '../i18n/LanguageContext'
import { PageHero } from '../components/layout/PageHero'
import { Button } from '../components/ui/Button'
import { ErrorState } from '../components/ui/States'
import { useToast } from '../components/ui/Toast'
import { appointmentService, bookingAvailable } from '../services/appointmentService'
import { cx } from '../utils/format'

const DISTRICTS = ['NTR', 'Krishna', 'Guntur', 'Eluru', 'West Godavari', 'East Godavari', 'Bapatla', 'Palnadu', 'Prakasam', 'Visakhapatnam', 'Other']
const WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const DAY_STYLE = {
  available: 'border-[#CFE3D5] bg-white text-char hover:border-maroon hover:bg-maroon-50 cursor-pointer',
  full: 'border-transparent bg-[#F3EFEA] text-mute line-through',
  programme: 'border-transparent bg-gold/15 text-gold-ink',
  holiday: 'border-transparent bg-[#F3EFEA] text-mute',
  closed: 'border-transparent text-[#C2B8AC]',
  past: 'border-transparent text-[#D3CBC1]',
  unavailable: 'border-transparent text-[#C2B8AC]',
}
const STATUS_TEXT = {
  requested: ['Awaiting confirmation', 'bg-info-bg text-info'],
  confirmed: ['Confirmed', 'bg-ok-bg text-ok'],
  rejected: ['Not possible', 'bg-err-bg text-err'],
  cancelled: ['Cancelled', 'bg-[#F0EEEE] text-mute'],
  completed: ['Completed', 'bg-[#F0EEEE] text-mute'],
  no_show: ['Missed', 'bg-warn-bg text-warn'],
}

const ym = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
const fmtTime = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}` }
const fmtLong = (iso) => new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

const schema = z.object({
  name: z.string().trim().min(2, 'Enter your full name').max(80, 'Name is too long'),
  mobile: z.string().trim().regex(/^(\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}$/, 'Enter a valid 10-digit Indian mobile number'),
  email: z.union([z.literal(''), z.email('Enter a valid email, e.g. name@example.com')]),
  district: z.string().max(60),
  purpose: z.string().min(1, 'Choose the purpose of the meeting'),
  notes: z.string().trim().max(1000, 'Keep the note under 1000 characters'),
  consent: z.literal(true, { error: 'Please agree so the office can contact you' }),
  'bot-field': z.string().max(0).optional(),
})

const inputCls = (err) => cx('h-12 w-full rounded-lg border bg-white px-3.5 text-[14px] outline-none transition placeholder:text-[#9C928A] focus:border-maroon focus:ring-4 focus:ring-maroon/10', err ? 'border-err ring-4 ring-err/10' : 'border-[#D9D0C3]')

function Field({ label, hint, error, children, id, className = '' }) {
  return (
    <div className={cx('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-[12.5px] font-semibold text-char">{label}{hint && <small className="ml-1 font-normal text-mute">{hint}</small>}</label>
      {children}
      {error && <p role="alert" className="flex items-center gap-1.5 text-[11.5px] text-err"><AlertCircle size={13} />{error}</p>}
    </div>
  )
}

function StepTitle({ n, children, done }) {
  return (
    <h2 className="mb-4 flex items-center gap-3 font-serif text-[26px] leading-none font-medium text-maroon">
      <span className={cx('grid h-8 w-8 place-items-center rounded-full font-sans text-[13px] font-bold', done ? 'bg-maroon text-gold' : 'bg-ivory-2 text-maroon')}>{done ? <Check size={15} /> : n}</span>
      {children}
    </h2>
  )
}

/* ---------------- Calendar ---------------- */
function Calendar({ value, onPick, windowDays }) {
  const today = new Date()
  const first = new Date(today.getFullYear(), today.getMonth(), 1)
  const [cursor, setCursor] = useState(first)
  const [state, setState] = useState({ status: 'loading', days: [] })
  const [nonce, setNonce] = useState(0)
  const maxMonth = new Date(today.getFullYear(), today.getMonth() + Math.ceil((windowDays || 60) / 30), 1)

  useEffect(() => {
    let live = true
    setState((s) => ({ ...s, status: 'loading' }))
    appointmentService.month(ym(cursor))
      .then((r) => live && setState({ status: 'ready', days: r.days }))
      .catch((e) => live && setState({ status: 'error', days: [], error: e.message }))
    return () => { live = false }
  }, [cursor, nonce])

  const lead = (cursor.getDay() + 6) % 7 // Monday-first grid
  const canPrev = cursor > first
  const canNext = cursor < maxMonth

  return (
    <div className="rounded-2xl border border-line bg-white p-5 md:p-6">
      <div className="mb-4 flex items-center justify-between">
        <button type="button" disabled={!canPrev} onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))} aria-label="Previous month" className="grid h-9 w-9 place-items-center rounded-full border border-line transition hover:border-maroon disabled:opacity-30"><ChevronLeft size={17} /></button>
        <b className="font-serif text-[22px] font-medium text-maroon" aria-live="polite">{MONTHS[cursor.getMonth()]} {cursor.getFullYear()}</b>
        <button type="button" disabled={!canNext} onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))} aria-label="Next month" className="grid h-9 w-9 place-items-center rounded-full border border-line transition hover:border-maroon disabled:opacity-30"><ChevronRight size={17} /></button>
      </div>
      {state.status === 'error' ? (
        <ErrorState title="Availability could not be loaded" message={state.error} onRetry={() => setNonce((n) => n + 1)} />
      ) : (
        <div className={cx('grid grid-cols-7 gap-1.5 transition', state.status === 'loading' && 'opacity-40')}>
          {WEEK.map((w) => <span key={w} className="pb-1 text-center text-[11px] font-semibold tracking-wider text-mute uppercase">{w}</span>)}
          {Array.from({ length: lead }).map((_, i) => <span key={`l${i}`} />)}
          {state.days.map((d) => {
            const day = Number(d.date.slice(8))
            const ok = d.status === 'available'
            const sel = value === d.date
            return (
              <button
                key={d.date}
                type="button"
                disabled={!ok}
                onClick={() => onPick(d.date)}
                title={d.reason || (ok ? `${d.freeSlots} slots free` : '')}
                aria-label={`${fmtLong(d.date)}: ${ok ? `${d.freeSlots} slots free` : d.reason || d.status}`}
                aria-pressed={sel}
                className={cx('relative flex aspect-square flex-col items-center justify-center rounded-lg border text-[14px] font-semibold transition', sel ? 'border-maroon bg-maroon text-white' : DAY_STYLE[d.status])}
              >
                {day}
                {d.status === 'programme' && <span className="absolute bottom-1 h-1 w-1 rounded-full bg-gold" />}
                {ok && !sel && <span className="absolute bottom-1 h-1 w-1 rounded-full bg-ok" />}
              </button>
            )
          })}
        </div>
      )}
      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-[11.5px] text-mute">
        <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-ok" />Available</span>
        <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-gold" />Public programme — no appointments</span>
        <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-[#D3CBC1]" />Closed / full</span>
      </div>
    </div>
  )
}

/* ---------------- Booking flow ---------------- */
function Book({ config }) {
  const toast = useToast()
  const [date, setDate] = useState('')
  const [day, setDay] = useState(null)
  const [slot, setSlot] = useState('')
  const [done, setDone] = useState(null)

  const { register, handleSubmit, watch, setValue, setError, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { name: '', mobile: '', email: '', district: '', purpose: '', notes: '', consent: false, 'bot-field': '' },
    mode: 'onTouched',
  })
  const purpose = watch('purpose')

  const pick = (d) => {
    setDate(d)
    setSlot('')
    setDay(null)
    appointmentService.slots(d).then(setDay).catch((e) => setDay({ status: 'error', reason: e.message, slots: [] }))
  }

  const onSubmit = async ({ consent: _c, ...values }) => {
    if (!date || !slot) return toast.error('Choose a date and time', 'Pick a day on the calendar, then a time slot.')
    try {
      const r = await appointmentService.book({ ...values, date, slot })
      setDone(r)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (e) {
      Object.entries(e.fieldErrors || {}).forEach(([k, msg]) => { if (k !== 'date' && k !== 'slot') setError(k, { message: msg }) })
      toast.error('Request not sent', e.message)
      if (e.status === 409) pick(date) // slot or day changed meanwhile — refresh it
    }
  }

  if (done) return <Booked result={done} location={config.location} instructions={config.instructions} />

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-10">
      <section>
        <StepTitle n={1} done={!!date}>Choose a day</StepTitle>
        <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
          <Calendar value={date} onPick={pick} windowDays={config.bookingWindowDays} />
          <div className="rounded-2xl bg-ivory-2 p-6">
            <StepTitle n={2} done={!!slot}>Pick a time</StepTitle>
            {!date && <p className="text-[13px] text-mute">Select an available day on the calendar to see open time slots.</p>}
            {date && !day && <p className="flex items-center gap-2 text-[13px] text-mute"><Loader2 size={15} className="animate-spin" />Loading slots…</p>}
            {day && (
              <>
                <p className="mb-3 text-[13px] font-semibold text-char">{fmtLong(date)}</p>
                {day.status !== 'available' ? (
                  <p className="flex gap-2 rounded-lg bg-warn-bg p-3 text-[12.5px] text-warn"><AlertCircle size={15} className="mt-0.5 flex-none" />{day.reason || 'This day is not available.'}</p>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    {day.slots.map((s) => (
                      <button key={s.time} type="button" disabled={!s.available} aria-pressed={slot === s.time} onClick={() => setSlot(s.time)}
                        className={cx('rounded-lg border px-3 py-2.5 text-left text-[13px] transition disabled:cursor-not-allowed disabled:opacity-40', slot === s.time ? 'border-maroon bg-maroon text-white' : 'border-[#D9D0C3] bg-white hover:border-maroon')}>
                        <b className="block">{fmtTime(s.time)}</b>
                        <span className={cx('text-[11px]', slot === s.time ? 'text-white/80' : 'text-mute')}>{s.available ? `${s.remaining} place${s.remaining > 1 ? 's' : ''} left` : 'Taken'}</span>
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
            <div className="gline my-5" />
            <p className="flex gap-2 text-[12.5px] text-mute"><Clock size={15} className="mt-0.5 flex-none text-gold-ink" />Each meeting is about {config.slotMinutes} minutes. Book at least {config.minNoticeHours} hours ahead.</p>
            {config.location && <p className="mt-2 flex gap-2 text-[12.5px] text-mute"><MapPin size={15} className="mt-0.5 flex-none text-gold-ink" />{config.location}</p>}
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-line bg-white p-6 md:p-9">
        <StepTitle n={3}>Your details</StepTitle>
        <div className="grid gap-5 md:grid-cols-2">
          <Field id="name" label="Full Name" error={errors.name?.message}><input id="name" autoComplete="name" className={inputCls(errors.name)} {...register('name')} /></Field>
          <Field id="mobile" label="Mobile Number" error={errors.mobile?.message}><input id="mobile" type="tel" inputMode="tel" autoComplete="tel" placeholder="98480 12345" className={inputCls(errors.mobile)} {...register('mobile')} /></Field>
          <Field id="email" label="Email Address" hint="(optional)" error={errors.email?.message}><input id="email" type="email" autoComplete="email" className={inputCls(errors.email)} {...register('email')} /></Field>
          <Field id="district" label="District / City" hint="(optional)" error={errors.district?.message}>
            <select id="district" className={inputCls(errors.district)} {...register('district')}><option value="">Select district</option>{DISTRICTS.map((d) => <option key={d}>{d}</option>)}</select>
          </Field>
          <fieldset className="md:col-span-2">
            <legend className="mb-2 text-[12.5px] font-semibold text-char">Purpose of the meeting</legend>
            <div className="flex flex-wrap gap-2">
              {config.purposes.map((pp) => (
                <button key={pp} type="button" aria-pressed={purpose === pp} onClick={() => setValue('purpose', pp, { shouldValidate: true })}
                  className={cx('rounded-lg border px-3.5 py-2.5 text-[12.5px] transition', purpose === pp ? 'border-maroon bg-maroon-50 font-semibold text-maroon' : 'border-[#D9D0C3] bg-white hover:border-maroon/40')}>{pp}</button>
              ))}
            </div>
            {errors.purpose && <p role="alert" className="mt-1.5 flex items-center gap-1.5 text-[11.5px] text-err"><AlertCircle size={13} />{errors.purpose.message}</p>}
          </fieldset>
          <Field id="notes" label="What would you like to discuss?" hint="(optional)" error={errors.notes?.message} className="md:col-span-2">
            <textarea id="notes" rows={4} className={cx(inputCls(errors.notes), 'h-auto py-3')} {...register('notes')} />
          </Field>
          <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" {...register('bot-field')} />
          <div className="md:col-span-2">
            <label className="flex items-start gap-2.5 text-[12.5px] text-mute">
              <input type="checkbox" className="mt-0.5 h-4 w-4 accent-maroon" {...register('consent')} />
              I agree that the office may contact me about this appointment, as described in the Privacy Policy.
            </label>
            {errors.consent && <p role="alert" className="mt-1.5 flex items-center gap-1.5 text-[11.5px] text-err"><AlertCircle size={13} />{errors.consent.message}</p>}
          </div>
        </div>
        <div className="mt-7 flex flex-col gap-4 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
          <span className="text-[13px] text-mute">{date && slot ? <>Requesting <b className="text-char">{fmtLong(date)}</b> at <b className="text-char">{fmtTime(slot)}</b></> : 'Choose a day and time above.'}</span>
          <button type="submit" disabled={isSubmitting} className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-maroon px-7 text-[14px] font-semibold text-white transition hover:bg-maroon-800 disabled:opacity-70">
            {isSubmitting ? <><Loader2 size={16} className="animate-spin" />Sending…</> : <>Request Appointment<CalendarCheck size={16} /></>}
          </button>
        </div>
      </section>
    </form>
  )
}

function Booked({ result, location, instructions }) {
  const toast = useToast()
  const copy = async () => {
    try { await navigator.clipboard.writeText(result.reference); toast.success('Reference copied') } catch { toast.error('Could not copy', 'Please note the reference number down.') }
  }
  return (
    <div className="mx-auto max-w-[620px] py-6 text-center">
      <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 220, damping: 16 }} className="mx-auto mb-7 grid h-[92px] w-[92px] place-items-center rounded-full bg-maroon text-gold shadow-[0_0_0_10px_var(--color-ivory),0_0_0_11px_var(--color-gold)]">
        <CalendarCheck size={38} />
      </motion.div>
      <div className="eyebrow eyebrow-center">Request received</div>
      <h2 className="mt-4 font-serif text-5xl leading-none font-medium text-maroon">Thank you, {result.name}.</h2>
      <p className="lead mt-4">Your request for <b>{fmtLong(result.date)}</b> at <b>{fmtTime(result.slot)}</b> has been sent. The office will confirm it — check the status any time with your reference and mobile number.</p>
      <div className="mx-auto mt-7 flex w-fit items-center gap-3 rounded-xl border border-dashed border-gold bg-white px-5 py-3">
        <span className="text-[12px] text-mute">Reference</span>
        <b className="font-mono text-[18px] tracking-wider text-maroon">{result.reference}</b>
        <button type="button" onClick={copy} aria-label="Copy reference" className="rounded p-1.5 text-mute hover:bg-ivory-2 hover:text-maroon"><Copy size={15} /></button>
      </div>
      {(location || instructions) && <p className="mt-6 text-[13px] text-mute">{location && <><MapPin size={13} className="mr-1 inline" />{location}. </>}{instructions}</p>}
      <div className="mt-8 flex justify-center gap-3">
        <Button to={`/appointments?tab=status&ref=${result.reference}`} variant="ghost">Check status</Button>
        <Button to="/">Back to home</Button>
      </div>
    </div>
  )
}

/* ---------------- Status lookup ---------------- */
function Status() {
  const toast = useToast()
  const [params] = useSearchParams()
  const [ref, setRef] = useState(params.get('ref') || '')
  const [mobile, setMobile] = useState('')
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState(null)
  const [err, setErr] = useState('')
  const [confirming, setConfirming] = useState(false)

  const lookup = async (e) => {
    e.preventDefault()
    setErr('')
    setBusy(true)
    try { setResult(await appointmentService.status(ref, mobile)) } catch (x) { setResult(null); setErr(x.message) } finally { setBusy(false) }
  }
  const cancel = async () => {
    setConfirming(false)
    setBusy(true)
    try { setResult(await appointmentService.cancel(ref, mobile)); toast.success('Appointment cancelled') } catch (x) { toast.error('Could not cancel', x.message) } finally { setBusy(false) }
  }
  const [label, tone] = STATUS_TEXT[result?.status] || [result?.status, '']
  const canCancel = result && ['requested', 'confirmed'].includes(result.status)

  return (
    <div className="mx-auto grid max-w-[880px] gap-6 md:grid-cols-[1fr_1fr]">
      <form onSubmit={lookup} className="h-fit rounded-2xl border border-line bg-white p-6 md:p-8">
        <h2 className="mb-1 font-serif text-[26px] font-medium text-maroon">Check your appointment</h2>
        <p className="mb-5 text-[13px] text-mute">Use the reference shown after booking and the mobile number you gave.</p>
        <div className="flex flex-col gap-4">
          <Field id="ref" label="Reference"><input id="ref" required placeholder="APT-2026-12345" className={cx(inputCls(false), 'font-mono uppercase')} value={ref} onChange={(e) => setRef(e.target.value)} /></Field>
          <Field id="smobile" label="Mobile Number"><input id="smobile" required type="tel" inputMode="tel" className={inputCls(false)} value={mobile} onChange={(e) => setMobile(e.target.value)} /></Field>
          {err && <p role="alert" className="flex items-center gap-1.5 text-[12px] text-err"><AlertCircle size={14} />{err}</p>}
          <button type="submit" disabled={busy || !ref || !mobile} className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-maroon px-7 text-[14px] font-semibold text-white transition hover:bg-maroon-800 disabled:opacity-60">
            {busy ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}Check status
          </button>
        </div>
      </form>
      <div className="rounded-2xl bg-ivory-2 p-6 md:p-8">
        {!result ? (
          <div className="flex h-full flex-col items-center justify-center gap-3 py-8 text-center text-[13px] text-mute"><Info size={22} className="text-gold-ink" />Your appointment details will appear here.</div>
        ) : (
          <div className="flex flex-col gap-4">
            <span className={cx('w-fit rounded-full px-3 py-1 text-[12px] font-semibold', tone)}>{label}</span>
            <div>
              <b className="block font-serif text-[24px] font-medium text-maroon">{fmtLong(result.date)}</b>
              <span className="text-[14px] text-char">{fmtTime(result.slot)} · {result.purpose}</span>
            </div>
            <p className="font-mono text-[12.5px] text-mute">{result.reference} · {result.name}</p>
            {result.statusMessage && <p className="rounded-lg bg-white p-3 text-[13px] text-char">{result.statusMessage}</p>}
            {canCancel && confirming && (
              <div className="flex flex-wrap items-center gap-2 rounded-lg bg-err-bg p-3 text-[12.5px] text-err">
                <span className="flex-1">Cancel this appointment? The slot is released for someone else.</span>
                <button type="button" onClick={cancel} className="rounded-full bg-err px-4 py-1.5 font-semibold text-white">Yes, cancel</button>
                <button type="button" onClick={() => setConfirming(false)} className="rounded-full px-3 py-1.5 font-semibold">Keep it</button>
              </div>
            )}
            {canCancel && !confirming && (
              <button type="button" disabled={busy} onClick={() => setConfirming(true)} className="inline-flex h-10 w-fit items-center gap-2 rounded-full border border-err/40 px-5 text-[13px] font-semibold text-err transition hover:bg-err-bg disabled:opacity-60">
                <CalendarX2 size={15} />Cancel appointment
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default function Appointments() {
  const { t } = useLang()
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') === 'status' ? 'status' : 'book'
  const [config, setConfig] = useState({ status: bookingAvailable() ? 'loading' : 'off' })
  const [nonce, setNonce] = useState(0)

  useEffect(() => {
    if (!bookingAvailable()) return
    appointmentService.config().then((c) => setConfig({ status: 'ready', ...c })).catch((e) => setConfig({ status: 'error', error: e.message }))
  }, [nonce])

  const tabs = useMemo(() => [['book', 'Book a meeting'], ['status', 'Check / cancel']], [])

  return (
    <>
      <PageHero crumbs={[{ label: t('nav.appointments') }]} title="Meet " em="Her." intro="Request a personal meeting at the office. Days with a public programme are closed automatically, so you only see times when she is available." />
      <div className="wrap py-12 pb-20">
        {config.status === 'off' ? (
          <div className="mx-auto max-w-[620px] rounded-2xl border border-line bg-white p-8 text-center">
            <CalendarX2 size={30} className="mx-auto mb-3 text-gold-ink" />
            <h2 className="font-serif text-[28px] font-medium text-maroon">Online booking is coming soon</h2>
            <p className="mt-2 text-[14px] text-mute">Until then, send a request through Public Connect and the office will get back to you.</p>
            <Button to="/connect" className="mt-6">Go to Public Connect</Button>
          </div>
        ) : config.status === 'loading' ? (
          <p className="flex items-center justify-center gap-2 py-16 text-mute"><Loader2 size={18} className="animate-spin" />{t('loading')}</p>
        ) : config.status === 'error' ? (
          <ErrorState title="Booking is unavailable right now" message={config.error} onRetry={() => setNonce((n) => n + 1)} />
        ) : (
          <>
            <div role="tablist" className="mx-auto mb-10 flex w-fit rounded-full border border-line bg-white p-1">
              {tabs.map(([k, l]) => (
                <button key={k} role="tab" type="button" aria-selected={tab === k} onClick={() => setParams(k === 'book' ? {} : { tab: k })}
                  className={cx('rounded-full px-5 py-2 text-[13px] font-semibold transition', tab === k ? 'bg-maroon text-white' : 'text-mute hover:text-maroon')}>{l}</button>
              ))}
            </div>
            {tab === 'status' ? <Status /> : !config.enabled ? (
              <div className="mx-auto max-w-[620px] rounded-2xl border border-line bg-white p-8 text-center">
                <h2 className="font-serif text-[28px] font-medium text-maroon">Online booking is paused</h2>
                <p className="mt-2 text-[14px] text-mute">You can still check or cancel an existing appointment, or reach the office through Public Connect.</p>
                <Button to="/connect" className="mt-6">Go to Public Connect</Button>
              </div>
            ) : <Book config={config} />}
          </>
        )}
      </div>
    </>
  )
}

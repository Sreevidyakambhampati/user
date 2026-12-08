import { useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { AlertCircle, Clock, Loader2, Lock, Mail, MapPin, Paperclip, Send, Upload, X } from 'lucide-react'
import { useSite } from '../context/ContentContext'
import { useLang } from '../i18n/LanguageContext'
import { PageHero } from '../components/layout/PageHero'
import { BrandIcon } from '../components/ui/BrandIcon'
import { useToast } from '../components/ui/Toast'
import { submitEnquiry } from '../services/enquiryService'
import { env } from '../config/env'
import { cx } from '../utils/format'

export const PURPOSES = ['General Enquiry', 'Public Grievance', 'Event Invitation', 'Social Service Request', 'Suggestion', 'Media Enquiry', 'Other']
const DISTRICTS = ['NTR', 'Krishna', 'Guntur', 'Eluru', 'West Godavari', 'East Godavari', 'Bapatla', 'Palnadu', 'Prakasam', 'Visakhapatnam', 'Other']
// Netlify Forms accepts about 8 MB per submission; the backend allows 10 MB.
const MAX_MB = env.enquiryMode === 'netlify' ? 8 : 10
const MAX_FILE = MAX_MB * 1024 * 1024
const FILE_TYPES = ['image/jpeg', 'image/png', 'application/pdf']

const schema = z.object({
  fullName: z.string().trim().min(2, 'Enter your full name').max(80, 'Name is too long'),
  mobile: z.string().trim().regex(/^(\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}$/, 'Enter a valid 10-digit Indian mobile number'),
  email: z.union([z.literal(''), z.email('Enter a valid email, e.g. name@example.com')]),
  district: z.string().min(1, 'Select your district or city'),
  purpose: z.enum(PURPOSES, { error: 'Choose the purpose of your message' }),
  subject: z.string().trim().min(4, 'Add a short subject (at least 4 characters)').max(120, 'Keep the subject under 120 characters'),
  message: z.string().trim().min(20, 'Tell us a little more (at least 20 characters)').max(1500, 'Keep your message under 1500 characters'),
  consent: z.literal(true, { error: 'Please agree so we can respond to you' }),
  website: z.string().max(0).optional(), // honeypot — must stay empty
})

function Field({ label, hint, error, children, id, className = '' }) {
  return (
    <div className={cx('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-[12.5px] font-semibold text-char">{label}{hint && <small className="ml-1 font-normal text-mute">{hint}</small>}</label>
      {children}
      {error && <p id={`${id}-error`} role="alert" className="flex items-center gap-1.5 text-[11.5px] text-err"><AlertCircle size={13} />{error}</p>}
    </div>
  )
}

const inputCls = (err) => cx('h-12 w-full rounded-lg border bg-white px-3.5 text-[14px] outline-none transition placeholder:text-[#9C928A] focus:border-maroon focus:ring-4 focus:ring-maroon/10', err ? 'border-err ring-4 ring-err/10' : 'border-[#D9D0C3]')

export default function Connect() {
  const { data } = useSite()
  const { t } = useLang()
  const toast = useToast()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const fileRef = useRef(null)
  const [file, setFile] = useState(null)
  const [fileError, setFileError] = useState('')
  const initialPurpose = PURPOSES.includes(params.get('purpose')) ? params.get('purpose') : undefined
  const p = data.profile

  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { fullName: '', mobile: '', email: '', district: '', purpose: initialPurpose, subject: '', message: '', consent: false, website: '' },
    mode: 'onTouched',
  })
  const purpose = watch('purpose')
  const messageLen = (watch('message') || '').length

  const onFile = (f) => {
    setFileError('')
    if (!f) return setFile(null)
    if (!FILE_TYPES.includes(f.type)) return setFileError('Only JPG, PNG or PDF files can be attached.')
    if (f.size > MAX_FILE) return setFileError(`The file is larger than ${MAX_MB} MB.`)
    setFile(f)
  }

  const onSubmit = async (values) => {
    if (fileError) return
    try {
      const { website: _hp, consent: _c, ...payload } = values
      const result = await submitEnquiry(payload, file)
      navigate('/connect/thank-you', { state: { reference: result.reference, name: values.fullName.split(' ')[0], mode: result.mode } })
    } catch (err) {
      toast.error('Message not sent', err.message)
    }
  }

  const describe = (name) => (errors[name] ? `${name}-error` : undefined)

  return (
    <>
      <PageHero crumbs={[{ label: t('publicConnect') }]} title="Your Voice " em="Matters." intro="Have a concern, suggestion, invitation or message? Connect with our team." />
      <div className="wrap grid gap-10 py-12 pb-20 lg:grid-cols-[1fr_380px] lg:gap-12">
        <form noValidate onSubmit={handleSubmit(onSubmit)} className="rounded-2xl border border-line bg-white p-6 md:p-9">
          {env.enquiryMode === 'local' && (
            <div className="mb-6 flex gap-2.5 rounded-lg bg-warn-bg p-3 text-[12.5px] text-warn"><AlertCircle size={16} className="mt-0.5 flex-none" />Demo mode: messages are kept only in this browser and are not sent to the office yet.</div>
          )}
          <div className="grid gap-5 md:grid-cols-2">
            <Field id="fullName" label="Full Name" error={errors.fullName?.message}>
              <input id="fullName" autoComplete="name" className={inputCls(errors.fullName)} aria-invalid={!!errors.fullName} aria-describedby={describe('fullName')} {...register('fullName')} />
            </Field>
            <Field id="mobile" label="Mobile Number" error={errors.mobile?.message}>
              <input id="mobile" type="tel" inputMode="tel" autoComplete="tel" placeholder="98480 12345" className={inputCls(errors.mobile)} aria-invalid={!!errors.mobile} aria-describedby={describe('mobile')} {...register('mobile')} />
            </Field>
            <Field id="email" label="Email Address" hint="(optional)" error={errors.email?.message}>
              <input id="email" type="email" autoComplete="email" placeholder="name@example.com" className={inputCls(errors.email)} aria-invalid={!!errors.email} aria-describedby={describe('email')} {...register('email')} />
            </Field>
            <Field id="district" label="District / City" error={errors.district?.message}>
              <select id="district" className={inputCls(errors.district)} aria-invalid={!!errors.district} aria-describedby={describe('district')} {...register('district')}>
                <option value="">Select district</option>
                {DISTRICTS.map((d) => <option key={d}>{d}</option>)}
              </select>
            </Field>
            <fieldset className="md:col-span-2" aria-describedby={describe('purpose')}>
              <legend className="mb-2 text-[12.5px] font-semibold text-char">Purpose of Contact</legend>
              <div className="flex flex-wrap gap-2">
                {PURPOSES.map((pp) => (
                  <button
                    key={pp}
                    type="button"
                    aria-pressed={purpose === pp}
                    onClick={() => setValue('purpose', pp, { shouldValidate: true })}
                    className={cx('rounded-lg border px-3.5 py-2.5 text-[12.5px] transition', purpose === pp ? 'border-maroon bg-maroon-50 font-semibold text-maroon' : 'border-[#D9D0C3] bg-white hover:border-maroon/40')}
                  >
                    {pp}
                  </button>
                ))}
              </div>
              {errors.purpose && <p id="purpose-error" role="alert" className="mt-1.5 flex items-center gap-1.5 text-[11.5px] text-err"><AlertCircle size={13} />{errors.purpose.message}</p>}
            </fieldset>
            <Field id="subject" label="Subject" error={errors.subject?.message} className="md:col-span-2">
              <input id="subject" placeholder="A short title for your message" className={inputCls(errors.subject)} aria-invalid={!!errors.subject} aria-describedby={describe('subject')} {...register('subject')} />
            </Field>
            <Field id="message" label="Message" error={errors.message?.message} className="md:col-span-2">
              <textarea id="message" rows={6} placeholder="Tell us what happened, where, and how we can help…" className={cx(inputCls(errors.message), 'h-auto py-3')} aria-invalid={!!errors.message} aria-describedby={describe('message')} {...register('message')} />
              <span className={cx('text-right text-[11.5px]', messageLen > 1500 ? 'text-err' : 'text-mute')}>{messageLen} / 1500</span>
            </Field>
            <div className="md:col-span-2">
              <span className="mb-1.5 block text-[12.5px] font-semibold text-char">Attachment <small className="font-normal text-mute">(optional · JPG, PNG, PDF · max {MAX_MB} MB)</small></span>
              {file ? (
                <div className="flex items-center gap-3 rounded-lg border border-line bg-ivory p-3 text-[13px]">
                  <Paperclip size={16} className="text-maroon" />
                  <span className="flex-1 truncate">{file.name} <span className="text-mute">· {(file.size / 1024 / 1024).toFixed(1)} MB</span></span>
                  <button type="button" onClick={() => { setFile(null); if (fileRef.current) fileRef.current.value = '' }} aria-label="Remove attachment" className="rounded p-1 hover:bg-white"><X size={15} /></button>
                </div>
              ) : (
                <label
                  htmlFor="attachment"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => { e.preventDefault(); onFile(e.dataTransfer.files?.[0]) }}
                  className="flex cursor-pointer flex-col items-center gap-1.5 rounded-xl border-[1.5px] border-dashed border-[#CDBFAA] bg-[#FBF9F6] p-6 text-center text-[13px] text-mute transition hover:border-maroon/50"
                >
                  <Upload size={22} className="text-maroon" />
                  <span><b className="text-maroon">Upload a file</b> or drag it here</span>
                  <span className="text-[11.5px]">Photos of the issue, an invitation letter, or a document</span>
                </label>
              )}
              <input ref={fileRef} id="attachment" type="file" accept=".jpg,.jpeg,.png,.pdf" className="sr-only" onChange={(e) => onFile(e.target.files?.[0])} />
              {fileError && <p role="alert" className="mt-1.5 flex items-center gap-1.5 text-[11.5px] text-err"><AlertCircle size={13} />{fileError}</p>}
            </div>
            <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" {...register('website')} />
            <div className="md:col-span-2">
              <label className="flex items-start gap-2.5 text-[12.5px] text-mute">
                <input type="checkbox" className="mt-0.5 h-4 w-4 accent-maroon" aria-invalid={!!errors.consent} {...register('consent')} />
                I agree that my details may be used by the office to respond to this message, as described in the Privacy Policy.
              </label>
              {errors.consent && <p role="alert" className="mt-1.5 flex items-center gap-1.5 text-[11.5px] text-err"><AlertCircle size={13} />{errors.consent.message}</p>}
            </div>
          </div>
          <div className="mt-7 flex flex-col gap-4 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
            <span className="flex items-center gap-1.5 text-[12px] text-mute"><Lock size={13} />Your information is kept private</span>
            <button type="submit" disabled={isSubmitting} className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-maroon px-7 text-[14px] font-semibold text-white transition hover:bg-maroon-800 disabled:opacity-70">
              {isSubmitting ? <><Loader2 size={16} className="animate-spin" />Sending…</> : <>Submit Message<Send size={15} /></>}
            </button>
          </div>
        </form>

        <aside className="flex h-fit flex-col gap-5 rounded-2xl bg-ivory-2 p-7">
          <div className="eyebrow">Other ways to reach us</div>
          {[
            [Mail, 'Official email', p.email, p.email ? `mailto:${p.email}` : null],
            [null, 'Official WhatsApp', p.whatsapp, p.whatsapp ? `https://wa.me/${p.whatsapp.replace(/\D/g, '')}` : null],
            [MapPin, 'Office', p.address, null],
            [Clock, 'Response time', p.responseTime, null],
          ].map(([Icon, label, value, href]) => (
            <div key={label} className="flex gap-3 text-[13px]">
              {Icon ? <Icon size={18} className="mt-0.5 flex-none text-gold-ink" /> : <BrandIcon name="whatsapp" size={18} className="mt-0.5 flex-none text-gold-ink" />}
              <div>
                <b className="block">{label}</b>
                {value ? (href ? <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer" className="break-all text-mute select-all hover:text-maroon">{value}</a> : <span className="text-mute">{value}</span>) : <span className="text-mute">To be published by the office</span>}
              </div>
            </div>
          ))}
          <div className="gline" />
          <p className="text-[12.5px] text-mute">For emergencies, please contact local emergency services (112). This form is not monitored around the clock.</p>
        </aside>
      </div>
    </>
  )
}

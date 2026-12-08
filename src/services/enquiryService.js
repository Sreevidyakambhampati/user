import { env } from '../config/env'
import { http, toApiError, ApiError } from './http'

const LOCAL_KEY = 'vak_public_enquiries'

/** Reference numbers look like VAK-2026-04812. The backend issues its own in api mode. */
export function makeReference(date = new Date()) {
  const n = new Uint32Array(1)
  crypto.getRandomValues(n)
  return `VAK-${date.getFullYear()}-${String(n[0] % 100000).padStart(5, '0')}`
}

function toFormData(values, file, extra = {}) {
  const fd = new FormData()
  Object.entries({ ...extra, ...values }).forEach(([k, v]) => {
    if (v !== undefined && v !== null && k !== 'attachment' && k !== 'consent') fd.append(k, String(v))
  })
  if (file) fd.append('attachment', file)
  return fd
}

async function submitApi(values, file) {
  const { data } = await http.post('/public/enquiries', toFormData(values, file), {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return { reference: data?.reference || data?.ref, mode: 'api' }
}

async function submitNetlify(values, file) {
  const reference = makeReference()
  const res = await fetch('/', {
    method: 'POST',
    body: toFormData(values, file, { 'form-name': 'public-connect', reference }),
  })
  if (!res.ok) throw new ApiError('Your message could not be sent. Please try again.', { status: res.status })
  return { reference, mode: 'netlify' }
}

function submitLocal(values, file) {
  // DEMO ONLY: stored in this visitor's browser. The office cannot see it.
  const reference = makeReference()
  try {
    const list = JSON.parse(localStorage.getItem(LOCAL_KEY) || '[]')
    list.unshift({ ...values, consent: undefined, attachmentName: file?.name || '', reference, createdAt: new Date().toISOString() })
    localStorage.setItem(LOCAL_KEY, JSON.stringify(list.slice(0, 50)))
  } catch {
    /* storage unavailable (private mode) — the reference is still shown */
  }
  return { reference, mode: 'local' }
}

export async function submitEnquiry(values, file) {
  try {
    if (env.enquiryMode === 'api') return await submitApi(values, file)
    if (env.enquiryMode === 'netlify') return await submitNetlify(values, file)
    await new Promise((r) => setTimeout(r, 700))
    return submitLocal(values, file)
  } catch (error) {
    throw toApiError(error, 'Your message could not be sent. Please try again.')
  }
}

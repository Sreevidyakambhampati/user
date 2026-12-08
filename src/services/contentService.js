import axios from 'axios'
import { env } from '../config/env'
import { http, toApiError } from './http'

/*
  Content repository for the public website.
  - static mode: reads /data/content.json (exported from the admin console).
  - api mode:    GET {API}/public/site, which must return the same JSON shape.
  Components only call getSiteContent(); they never know which source is used.
*/

async function fetchStatic() {
  const { data } = await axios.get(env.contentUrl, { params: { t: Date.now() } })
  return data
}

async function fetchApi() {
  const { data } = await http.get('/public/site')
  return data
}

const byDateAsc = (a, b) => String(a.date).localeCompare(String(b.date))

/** Applies publishing rules so drafts and future posts never reach visitors. */
export function normalizeContent(raw, now = new Date()) {
  const c = raw || {}
  const nowIso = now.toISOString()
  const events = (c.events || []).filter((e) => e.status === 'published').sort(byDateAsc)
  const updates = (c.updates || [])
    .filter((u) => u.status === 'published' || (u.status === 'scheduled' && u.publishAt && u.publishAt <= nowIso))
    .sort((a, b) => String(b.publishAt).localeCompare(String(a.publishAt)))
  return {
    profile: c.profile || {},
    settings: c.settings || { nav: [] },
    journey: [...(c.journey || [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
    services: [...(c.services || [])].sort((a, b) => String(b.date).localeCompare(String(a.date))),
    events,
    updates,
    albums: c.albums || [],
    gallery: [...(c.gallery || [])].sort((a, b) => String(b.date || '').localeCompare(String(a.date || ''))),
  }
}

export async function getSiteContent() {
  try {
    const raw = env.dataMode === 'api' ? await fetchApi() : await fetchStatic()
    return normalizeContent(raw)
  } catch (error) {
    throw toApiError(error, 'We could not load the website content.')
  }
}

/** Splits events into upcoming and past relative to today (local date). */
export function splitEvents(events, today = new Date()) {
  const t = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime()
  const upcoming = []
  const past = []
  events.forEach((e) => {
    const d = new Date(`${e.date}T00:00:00`).getTime()
    ;(d >= t ? upcoming : past).push(e)
  })
  past.reverse()
  return { upcoming, past }
}

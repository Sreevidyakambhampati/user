const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export function parseDate(value) {
  if (!value) return null
  const d = /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00`) : new Date(value)
  return Number.isNaN(d.getTime()) ? null : d
}

export function formatDate(value, { long = false } = {}) {
  const d = parseDate(value)
  if (!d) return ''
  const month = long ? d.toLocaleString('en-IN', { month: 'long' }) : MONTHS[d.getMonth()]
  return `${String(d.getDate()).padStart(2, '0')} ${month} ${d.getFullYear()}`
}

export function dateParts(value) {
  const d = parseDate(value)
  if (!d) return { day: '--', month: '', year: '', weekday: '' }
  return { day: String(d.getDate()).padStart(2, '0'), month: MONTHS[d.getMonth()], year: d.getFullYear(), weekday: DAYS[d.getDay()] }
}

export function formatTime(hhmm) {
  if (!hhmm) return ''
  const [h, m] = hhmm.split(':').map(Number)
  const suffix = h >= 12 ? 'PM' : 'AM'
  const hour = h % 12 || 12
  return `${hour}:${String(m).padStart(2, '0')} ${suffix}`
}

export function timeRange(start, end) {
  if (!start) return ''
  return end ? `${formatTime(start)} – ${formatTime(end)}` : formatTime(start)
}

export function readingTime(text = '') {
  const words = text.trim().split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(words / 200))
}

export function mapsLink(event) {
  if (event?.mapUrl) return event.mapUrl
  const q = [event?.venue, event?.city].filter(Boolean).join(', ')
  return q ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}` : ''
}

/** Builds a Google Calendar "add event" link (no account data is sent from this site). */
export function calendarLink(event) {
  const d = (event.date || '').replace(/-/g, '')
  const t = (x) => (x || '00:00').replace(':', '') + '00'
  const dates = `${d}T${t(event.startTime)}/${d}T${t(event.endTime || event.startTime)}`
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.title,
    dates,
    ctz: 'Asia/Kolkata',
    details: event.description || '',
    location: [event.venue, event.city].filter(Boolean).join(', '),
  })
  return `https://calendar.google.com/calendar/render?${params.toString()}`
}

export const cx = (...parts) => parts.filter(Boolean).join(' ')

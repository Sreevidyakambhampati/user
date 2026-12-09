import { env } from '../config/env'
import { http, toApiError } from './http'

/* Online appointment booking. Needs the backend (VITE_API_BASE_URL); availability depends on
   her published event schedule, blocked dates and slot capacity, which only the server knows. */

export const bookingAvailable = () => !!env.apiBaseUrl

const call = async (fn, fallback) => {
  try {
    const { data } = await fn()
    return data
  } catch (e) {
    throw toApiError(e, fallback)
  }
}

export const appointmentService = {
  config: () => call(() => http.get('/public/appointments/config'), 'Booking details could not be loaded.'),
  /** { month, days: [{ date, status, reason, freeSlots }] } */
  month: (month) => call(() => http.get('/public/appointments/availability', { params: { month } }), 'Availability could not be loaded.'),
  /** { date, status, reason, freeSlots, slots: [{ time, remaining, available }] } */
  slots: (date) => call(() => http.get('/public/appointments/slots', { params: { date } }), 'Time slots could not be loaded.'),
  book: (body) => call(() => http.post('/public/appointments', body), 'Your request could not be sent. Please try again.'),
  status: (ref, mobile) => call(() => http.get(`/public/appointments/${encodeURIComponent(ref.trim().toUpperCase())}`, { params: { mobile } }), 'We could not find that appointment.'),
  cancel: (ref, mobile) => call(() => http.post(`/public/appointments/${encodeURIComponent(ref.trim().toUpperCase())}/cancel`, { mobile }), 'The appointment could not be cancelled.'),
}

import axios from 'axios'
import { env } from '../config/env'

/** Error shape every service throws, so UI code never depends on axios internals. */
export class ApiError extends Error {
  constructor(message, { status = 0, fieldErrors = {}, cause } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fieldErrors = fieldErrors
    this.cause = cause
  }
}

export function toApiError(error, fallback = 'Something went wrong. Please try again.') {
  if (error instanceof ApiError) return error
  if (axios.isAxiosError(error)) {
    if (!error.response) return new ApiError('We could not reach the server. Check your connection and try again.', { cause: error })
    const { status, data } = error.response
    // Spring Boot style payloads: { message, errors: { field: msg } } or { message, fieldErrors: [...] }
    let fieldErrors = {}
    if (data?.errors && typeof data.errors === 'object' && !Array.isArray(data.errors)) fieldErrors = data.errors
    if (Array.isArray(data?.fieldErrors)) data.fieldErrors.forEach((f) => { fieldErrors[f.field] = f.message })
    else if (data?.fieldErrors && typeof data.fieldErrors === 'object') fieldErrors = { ...fieldErrors, ...data.fieldErrors }
    const message = data?.message || (status >= 500 ? 'The server had a problem. Please try again shortly.' : fallback)
    return new ApiError(message, { status, fieldErrors, cause: error })
  }
  return new ApiError(error?.message || fallback, { cause: error })
}

/** Axios client for the backend API. Base URL comes only from VITE_API_BASE_URL. */
export const http = axios.create({
  baseURL: env.apiBaseUrl || undefined,
  timeout: 20000,
  headers: { Accept: 'application/json' },
})

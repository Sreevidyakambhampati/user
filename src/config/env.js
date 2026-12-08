// Central place for build-time configuration. Components never read import.meta.env directly.
const raw = import.meta.env

const clean = (v) => (typeof v === 'string' ? v.trim() : '')

export const env = {
  dataMode: (clean(raw.VITE_DATA_MODE) || 'static').toLowerCase(), // 'static' | 'api'
  apiBaseUrl: clean(raw.VITE_API_BASE_URL).replace(/\/+$/, ''),
  contentUrl: clean(raw.VITE_CONTENT_URL) || '/data/content.json',
  enquiryMode: (clean(raw.VITE_ENQUIRY_MODE) || 'local').toLowerCase(), // 'local' | 'netlify' | 'api'
  showSampleBanner: clean(raw.VITE_SHOW_SAMPLE_BANNER) !== 'false',
  siteUrl: clean(raw.VITE_SITE_URL).replace(/\/+$/, ''),
  isProd: raw.PROD,
}

/** Returns human-readable configuration problems (shown on screen instead of failing silently). */
export function configProblems() {
  const problems = []
  if (!['static', 'api'].includes(env.dataMode)) problems.push(`VITE_DATA_MODE must be "static" or "api" (got "${env.dataMode}").`)
  if (!['local', 'netlify', 'api'].includes(env.enquiryMode)) problems.push(`VITE_ENQUIRY_MODE must be "local", "netlify" or "api" (got "${env.enquiryMode}").`)
  if ((env.dataMode === 'api' || env.enquiryMode === 'api') && !env.apiBaseUrl) {
    problems.push('VITE_API_BASE_URL is required when VITE_DATA_MODE or VITE_ENQUIRY_MODE is "api".')
  }
  if (import.meta.env.PROD && /\/\/(localhost|127\.0\.0\.1)/.test(env.apiBaseUrl)) problems.push('VITE_API_BASE_URL points to localhost in a production build. Use the public HTTPS API address.')
  return problems
}

export const siteOrigin = () => env.siteUrl || (typeof window !== 'undefined' ? window.location.origin : '')

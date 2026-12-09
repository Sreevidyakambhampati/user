// Navigation keys (as managed in Admin → Website Settings → Navigation) mapped to paths.
export const ROUTES = {
  home: '/',
  about: '/about',
  journey: '/journey',
  service: '/public-service',
  events: '/events',
  updates: '/updates',
  gallery: '/gallery',
  social: '/social',
  appointments: '/appointments',
  contact: '/connect',
}

export const DEFAULT_NAV = Object.keys(ROUTES).map((key) => ({ key, enabled: true }))

export function navItems(settings) {
  let nav = settings?.nav?.length ? settings.nav : DEFAULT_NAV
  // Navigation saved before the Appointments page existed: show it just before Contact.
  if (!nav.some((n) => n.key === 'appointments')) {
    const i = nav.findIndex((n) => n.key === 'contact')
    nav = [...nav.slice(0, i < 0 ? nav.length : i), { key: 'appointments', enabled: true }, ...nav.slice(i < 0 ? nav.length : i)]
  }
  return nav.filter((n) => n.enabled !== false && ROUTES[n.key]).map((n) => ({ key: n.key, to: ROUTES[n.key] }))
}

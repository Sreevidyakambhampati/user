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
  contact: '/connect',
}

export const DEFAULT_NAV = Object.keys(ROUTES).map((key) => ({ key, enabled: true }))

export function navItems(settings) {
  const nav = settings?.nav?.length ? settings.nav : DEFAULT_NAV
  return nav.filter((n) => n.enabled !== false && ROUTES[n.key]).map((n) => ({ key: n.key, to: ROUTES[n.key] }))
}

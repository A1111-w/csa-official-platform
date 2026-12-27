/** Site links are router paths. The router adds the deployment base once. */
export function resolveCarouselTarget(value?: string | null, baseUrl = import.meta.env.BASE_URL) {
  const raw = value?.trim()
  if (!raw || raw.startsWith('//') || /[\\\r\n\t]/.test(raw)) return null
  const absolute = /^https?:\/\/[^/?#\s]/i.test(raw)
  if (!absolute && !/^[/?#]/.test(raw)) return null
  try {
    const url = new URL(raw, window.location.origin)
    if (url.username || url.password) return null
    const base = baseUrl.replace(/\/$/, '')
    const underBase = url.pathname === base || url.pathname.startsWith(base + '/')
    if (absolute && (url.origin !== window.location.origin || !underBase)) {
      return { href: url.href, external: true }
    }
    const path = (underBase ? url.pathname.slice(base.length) : url.pathname) || '/'
    if (path.startsWith('//')) return null
    return { href: path + url.search + url.hash, external: false }
  } catch { return null }
}

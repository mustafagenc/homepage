export const LOCALES = ['tr', 'en'] as const
export type Locale = (typeof LOCALES)[number]
export const DEFAULT_LOCALE: Locale = 'tr'

export type PageKey = 'home' | 'yazilar' | 'projeler' | 'fotograflar' | 'iletisim' | 'aydinlatma'
export type DetailKey = 'yazi' | 'proje' | 'fotograf'

export const ROUTES: Record<PageKey, Record<Locale, string>> = {
  home: { tr: '', en: '' },
  yazilar: { tr: 'yazilar', en: 'writings' },
  projeler: { tr: 'projeler', en: 'projects' },
  fotograflar: { tr: 'fotograflar', en: 'photos' },
  iletisim: { tr: 'iletisim', en: 'contact' },
  aydinlatma: { tr: 'iletisim/aydinlatma', en: 'contact/privacy' },
}

/** Detay sayfasının bağlı olduğu liste sayfası. */
const DETAIL_PARENT: Record<DetailKey, PageKey> = {
  yazi: 'yazilar',
  proje: 'projeler',
  fotograf: 'fotograflar',
}

const SLUG_RE = /^[a-z0-9-]+$/

export const isLocale = (s: string): s is Locale => (LOCALES as readonly string[]).includes(s)

const keyFor = (segment: string, l: Locale): PageKey | null =>
  (Object.keys(ROUTES) as PageKey[]).find((k) => ROUTES[k][l] === segment) ?? null

/** Public URL path for a page in a locale (default locale has no prefix). */
export function localizedPath(key: PageKey, l: Locale): string {
  const seg = ROUTES[key][l]
  const prefix = l === DEFAULT_LOCALE ? '' : `/${l}`
  return `${prefix}/${seg}`.replace(/\/$/, '') || '/'
}

/** Public URL path of a detail page (writing, project or photo). */
export function detailPath(key: DetailKey, slug: string, l: Locale): string {
  return `${localizedPath(DETAIL_PARENT[key], l)}/${slug}`
}

export const yaziPath = (slug: string, l: Locale) => detailPath('yazi', slug, l)
export const projePath = (slug: string, l: Locale) => detailPath('proje', slug, l)
export const fotografPath = (slug: string, l: Locale) => detailPath('fotograf', slug, l)

/** RSS adresi: Türkçe `/rss.xml`, İngilizce `/en/rss.xml`. */
export const rssPath = (l: Locale) => (l === DEFAULT_LOCALE ? '/rss.xml' : `/${l}/rss.xml`)

export type Resolved =
  | { locale: Locale; key: PageKey }
  | { locale: Locale; key: DetailKey; slug: string }
  | { redirect: string }

function detailKeyFor(segments: string[], l: Locale): DetailKey | null {
  if (segments.length !== 2 || !SLUG_RE.test(segments[1])) return null
  return (
    (Object.keys(DETAIL_PARENT) as DetailKey[]).find(
      (k) => ROUTES[DETAIL_PARENT[k]][l] === segments[0],
    ) ?? null
  )
}

/**
 * Matches the segments against pages and detail routes. A default-locale prefix (`/tr/...`) is only valid
 * as a redirect to the bare canonical path.
 */
function match(segments: string[], l: Locale, prefixed: boolean): Resolved | null {
  const key = keyFor(segments.join('/'), l)
  const detailKey = key ? null : detailKeyFor(segments, l)
  if (!key && !detailKey) return null
  if (prefixed && l === DEFAULT_LOCALE) {
    return { redirect: key ? localizedPath(key, l) : detailPath(detailKey!, segments[1], l) }
  }
  return key ? { locale: l, key } : { locale: l, key: detailKey!, slug: segments[1] }
}

/**
 * Maps a public pathname to its page, a canonical redirect, or null (404).
 * Trailing slashes are ignored.
 */
export function resolvePath(pathname: string): Resolved | null {
  const parts = pathname.split('/').filter(Boolean)
  const first = parts[0]
  if (first && isLocale(first)) return match(parts.slice(1), first, true)
  return match(parts, DEFAULT_LOCALE, false)
}

/** Bilinmeyen bir yolun 404 sayfası hangi dilde çizilsin (önekten). */
export function notFoundLocale(pathname: string): Locale {
  const first = pathname.split('/').filter(Boolean)[0]
  return first && isLocale(first) ? first : DEFAULT_LOCALE
}

/** Internal (rewrite target) route of a resolved page. */
export function internalPath(r: {
  locale: Locale
  key: PageKey | DetailKey
  slug?: string
}): string {
  switch (r.key) {
    case 'home':
      return `/${r.locale}`
    case 'aydinlatma':
      return `/${r.locale}/iletisim/aydinlatma`
    case 'yazi':
      return `/${r.locale}/yazilar/${r.slug}`
    case 'proje':
      return `/${r.locale}/projeler/${r.slug}`
    case 'fotograf':
      return `/${r.locale}/fotograflar/${r.slug}`
    default:
      return `/${r.locale}/${r.key}`
  }
}

/** Aynı sayfanın başka dildeki adresi (alt bilgideki dil bağlantısı). */
export function samePathIn(r: { key: PageKey | DetailKey; slug?: string }, l: Locale): string {
  if (r.key === 'yazi' || r.key === 'proje' || r.key === 'fotograf')
    return detailPath(r.key, r.slug!, l)
  return localizedPath(r.key, l)
}

/** Dil tercihi çerezi: alt bilgideki dil bağlantısı yazar, proxy okur. */
export const DIL_COOKIE = 'dil'

/**
 * `Accept-Language` İngilizceyi Türkçeden önde tutuyor mu? Ne Türkçe ne İngilizce varsa ya da başlık yoksa
 * hayır (Türkçe kalır). Ağırlıklar (q) dikkate alınır; eşitlikte önce yazılan kazanır.
 */
export function prefersEnglish(header: string | null | undefined): boolean {
  if (!header) return false
  const langs = header
    .split(',')
    .map((part, i) => {
      const [tag, ...params] = part.trim().toLowerCase().split(';')
      const q = params.map((p) => p.trim()).find((p) => p.startsWith('q='))
      return { base: tag.split('-')[0], q: q ? Number(q.slice(2)) || 0 : 1, i }
    })
    .filter((x) => x.q > 0)
  const best = (base: string) => {
    const xs = langs.filter((x) => x.base === base)
    return xs.length ? xs.reduce((a, b) => (b.q > a.q ? b : a)) : null
  }
  const en = best('en')
  const tr = best('tr')
  if (!en) return false
  if (!tr) return true
  return en.q > tr.q || (en.q === tr.q && en.i < tr.i)
}

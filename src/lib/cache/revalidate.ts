import { revalidateTag } from 'next/cache'
import { after } from 'next/server'
import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  CollectionSlug,
  GlobalAfterChangeHook,
  PayloadRequest,
} from 'payload'

import {
  LOCALES,
  detailPath,
  localizedPath,
  rssPath,
  type DetailKey,
  type PageKey,
} from '@/i18n/config'
import { siteUrl } from '@/lib/site'

import { TAGS_BY_SOURCE, type Tag } from './tags'

export const ALL_PAGES: PageKey[] = [
  'home',
  'yazilar',
  'projeler',
  'fotograflar',
  'iletisim',
  'aydinlatma',
]

export const PAGES_BY_TAG: Record<Tag, PageKey[]> = {
  yazilar: ['yazilar', 'home'],
  projeler: ['projeler', 'home'],
  fotograflar: ['fotograflar', 'home'],
  fotografVarlik: ALL_PAGES, // menüdeki "Fotoğraflar" her sayfada
  yaziVarlik: ALL_PAGES, // menüdeki "Yazılar" her sayfada
  media: ALL_PAGES,
  anasayfa: ['home'],
  iletisim: ['iletisim', 'aydinlatma'],
  ayarlar: ALL_PAGES, // alt bilgideki sosyal bağlantılar
  ui: ALL_PAGES,
  yerimleri: ['home'],
}

/** Tags whose data each kind of detail page renders. */
export const DETAIL_TAGS: Record<DetailKey, Tag[]> = {
  yazi: ['ayarlar', 'ui', 'media', 'yazilar', 'fotografVarlik', 'yaziVarlik'],
  proje: ['ayarlar', 'ui', 'media', 'projeler', 'yazilar', 'fotografVarlik', 'yaziVarlik'], // ilgili yazılar
  fotograf: ['ayarlar', 'ui', 'media', 'fotograflar', 'fotografVarlik', 'yaziVarlik'],
}

/** Tags whose data `/sitemap.xml` renders. */
export const SITEMAP_TAGS: Tag[] = ['yazilar', 'projeler', 'fotograflar', 'media', 'anasayfa']
/** Tags whose data the RSS feeds render. */
export const RSS_TAGS: Tag[] = ['yazilar']

/** The collection whose documents are a detail kind's pages. */
const DETAIL_SOURCE: Record<DetailKey, CollectionSlug> = {
  yazi: 'yazilar',
  proje: 'projeler',
  fotograf: 'fotograflar',
}
const DETAIL_KEYS = Object.keys(DETAIL_SOURCE) as DetailKey[]

/** Public paths of the listed pages for the given tags (deduplicated). */
export function pathsForTags(tags: Tag[]): string[] {
  const paths = new Set<string>()
  for (const tag of tags) {
    for (const page of PAGES_BY_TAG[tag])
      for (const locale of LOCALES) paths.add(localizedPath(page, locale))
  }
  return [...paths]
}

export type Slugs = Partial<Record<DetailKey, string[]>>

/**
 * Paths to warm after a save: the tag pages, sitemap/RSS when they render the source, and `details` —
 * the detail slugs (per kind) whose pages render the changed data.
 */
export function pathsForChange(tags: Tag[], details: Slugs = {}): string[] {
  const paths = new Set(pathsForTags(tags))
  if (tags.some((t) => SITEMAP_TAGS.includes(t))) paths.add('/sitemap.xml')
  if (tags.some((t) => RSS_TAGS.includes(t))) for (const l of LOCALES) paths.add(rssPath(l))
  for (const key of DETAIL_KEYS) {
    for (const slug of new Set(details[key] ?? []))
      for (const l of LOCALES) paths.add(detailPath(key, slug, l))
  }
  return [...paths]
}

type SlugDoc = { slug?: unknown; tarih?: unknown; yayinda?: unknown } | null | undefined

const slugOf = (d: SlugDoc): string | null =>
  typeof d?.slug === 'string' && d.slug ? d.slug : null

/**
 * The detail slugs a save affects, given each kind's published slugs in display order (newest first).
 * A detail kind whose pages render the changed tags is warmed in full, except the source's own kind:
 * there only the saved document and its prev/next neighbours change, unless its position (date) or
 * visibility changed, which reshuffles everyone's neighbours.
 */
export function detailSlugsForChange(
  source: string,
  tags: Tag[],
  ordered: Slugs,
  doc?: SlugDoc,
  previousDoc?: SlugDoc,
): Slugs {
  const out: Slugs = {}
  for (const key of DETAIL_KEYS) {
    const list = ordered[key] ?? []
    if (DETAIL_SOURCE[key] === source) {
      const own = [slugOf(doc), slugOf(previousDoc)].filter((s): s is string => Boolean(s))
      const yerDegisti =
        !doc ||
        !previousDoc ||
        doc.tarih !== previousDoc.tarih ||
        Boolean(doc.yayinda) !== Boolean(previousDoc.yayinda)
      // Yazılar az ve küçük: her kayıtta hepsi ısıtılır (önceki/sonraki başlıkları da yazı listesinden).
      if (yerDegisti || key === 'yazi') {
        out[key] = [...own, ...list]
        continue
      }
      const i = list.findIndex((s) => s === slugOf(doc))
      out[key] = [
        ...own,
        ...(i >= 0 ? [list[i - 1], list[i + 1]].filter((s): s is string => Boolean(s)) : []),
      ]
      continue
    }
    if (tags.some((t) => DETAIL_TAGS[key].includes(t))) out[key] = [...list]
  }
  return out
}

/** Published slugs of a collection, newest first, read inside the save's own request (never fails a save). */
async function orderedSlugs(
  req: PayloadRequest | undefined,
  collection: CollectionSlug,
): Promise<string[]> {
  if (!req?.payload?.collections?.[collection]) return []
  try {
    const res = await req.payload.find({
      collection,
      where: { yayinda: { equals: true } },
      sort: '-tarih',
      select: { slug: true },
      depth: 0,
      pagination: false,
      limit: 0,
      req,
    })
    return res.docs
      .map((d) => (d as { slug?: unknown }).slug)
      .filter((s): s is string => typeof s === 'string' && s.length > 0)
  } catch {
    return []
  }
}

function needsSlugs(source: string, tags: Tag[], key: DetailKey): boolean {
  return DETAIL_SOURCE[key] === source || tags.some((t) => DETAIL_TAGS[key].includes(t))
}

async function invalidate(
  source: string,
  req: PayloadRequest | undefined,
  doc?: SlugDoc,
  previousDoc?: SlugDoc,
  extraTags: Tag[] = [],
): Promise<void> {
  const tags = [...(TAGS_BY_SOURCE[source] ?? []), ...extraTags]
  for (const tag of tags) {
    try {
      // Immediate expiry: the warm-up fetch below must see fresh data.
      revalidateTag(tag, { expire: 0 })
    } catch {
      // Outside a Next request context (scripts, tests): nothing to invalidate.
    }
  }

  const ordered: Slugs = {}
  for (const key of DETAIL_KEYS) {
    if (needsSlugs(source, tags, key)) ordered[key] = await orderedSlugs(req, DETAIL_SOURCE[key])
  }
  const paths = pathsForChange(tags, detailSlugsForChange(source, tags, ordered, doc, previousDoc))
  if (paths.length === 0) return

  // Ordering matters: the hook runs before Payload commits its DB transaction, and revalidateTag only
  // queues the invalidation until the route handler returns. Warming now would read the old row and hit a
  // still-valid cache, so the warm-up is deferred until after the response.
  const warm = () => warmUp(paths)
  try {
    after(warm)
  } catch {
    // Outside a Next request context (scripts, tests): defer on the event loop instead.
    setTimeout(warm, 250)
  }
}

export function warmUp(paths: string[]): void {
  console.log(`[yenile] ${paths.join(',')}`)
  const base = siteUrl()
  for (const path of paths) {
    // Fire-and-forget; must never fail a save.
    try {
      fetch(new URL(path, base).toString()).catch(() => {})
    } catch {
      // ignore
    }
  }
}

/** Menüde varlığı içeriğe bağlı bölümler: kaynak koleksiyon → "en az bir yayında kayıt var mı?" etiketi. */
const VARLIK: Partial<Record<string, { collection: 'yazilar' | 'fotograflar'; tag: Tag }>> = {
  yazilar: { collection: 'yazilar', tag: 'yaziVarlik' },
  fotograflar: { collection: 'fotograflar', tag: 'fotografVarlik' },
}

/**
 * Whether "is there any published writing/photo?" may have flipped with this save: only when at most one
 * is published now (0 → 1 or 1 → 0). Counted inside the save's request.
 */
async function varlikDegisebilir(
  req: PayloadRequest | undefined,
  collection: 'yazilar' | 'fotograflar',
): Promise<boolean> {
  if (!req?.payload?.collections?.[collection]) return false
  try {
    const { totalDocs } = await req.payload.count({
      collection,
      where: { yayinda: { equals: true } },
      req,
    })
    return totalDocs <= 1
  } catch {
    return true
  }
}

export function revalidateHooks(source: string): {
  afterChange: CollectionAfterChangeHook & GlobalAfterChangeHook
  afterDelete: CollectionAfterDeleteHook
} {
  const varlik = VARLIK[source]
  const extra = async (req: PayloadRequest | undefined): Promise<Tag[]> =>
    varlik && (await varlikDegisebilir(req, varlik.collection)) ? [varlik.tag] : []
  return {
    afterChange: async ({ doc, previousDoc, context, req }) => {
      if (!context?.disableRevalidate)
        await invalidate(source, req, doc, previousDoc, await extra(req))
      return doc
    },
    afterDelete: async ({ doc, context, req }) => {
      if (!context?.disableRevalidate) await invalidate(source, req, doc, null, await extra(req))
      return doc
    },
  }
}

/** Raindrop yer imlerini hemen yeniler (site ayarlarındaki "şimdi yenile" kutusu). */
export function yerImleriniYenile(): void {
  try {
    revalidateTag('yerimleri', { expire: 0 })
  } catch {
    // Outside a Next request context: nothing to invalidate.
  }
  const paths = pathsForTags(['yerimleri'])
  try {
    after(() => warmUp(paths))
  } catch {
    setTimeout(() => warmUp(paths), 250)
  }
}

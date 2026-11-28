import { unstable_cache } from 'next/cache'
import { getPayload, type Payload } from 'payload'

import type { Locale } from '@/i18n/config'
import config from '@/payload.config'

import type { Tag } from './cache/tags'
import { fetchYerImleri, type YerImi } from './raindrop'

const opts = (locale: Locale) => ({ locale, fallbackLocale: 'tr' as const, depth: 1 })

/** Plain, serializable copy (drops class instances/undefined). */
const plain = <T>(v: T): T => JSON.parse(JSON.stringify(v))

/**
 * Önbellek anahtarına derleme sürümü eklenir (next.config.ts: Vercel'de commit, yerelde derleme anı): veri
 * önbelleği derlemeler arasında korunur ve migration/seed veriyi panel kancaları olmadan değiştirebilir.
 * Her derleme taze veriyle başlar; panelden kayıtlar ise etiketlerle (revalidateTag) anında yansır.
 */
const SURUM = process.env.DERLEME_SURUMU || 'yerel'

/** Cached by tags only; no time-based revalidation. */
const cached = <A extends unknown[], R>(
  name: string,
  tags: Tag[],
  fn: (...args: A) => Promise<R>,
) =>
  // `tags` is exposed so tests can check every page's getters are covered by the revalidation map.
  Object.assign(
    unstable_cache(async (...args: A) => plain(await fn(...args)), [name, SURUM], { tags }),
    { tags },
  )

const YAYINDA = { yayinda: { equals: true } } as const

/**
 * Türkçe yerelde zorunlu metin alanları (başlık, özet…) şemada isteğe bağlıdır (İngilizce boş kalabilsin
 * diye); fallback'le her zaman doludurlar. Sayfalar için `string`e çevrilir.
 */
function metinli<T, K extends keyof T>(doc: T, keys: K[]): Omit<T, K> & { [P in K]: string } {
  const out = { ...doc } as Record<string, unknown>
  for (const k of keys) out[k as string] = (doc[k] as string | null | undefined) ?? ''
  return out as Omit<T, K> & { [P in K]: string }
}

async function sluglar(payload: Payload, collection: 'yazilar' | 'projeler' | 'fotograflar') {
  const res = await payload.find({
    collection,
    where: YAYINDA,
    sort: '-tarih',
    select: { slug: true },
    depth: 0,
    limit: 1000,
    pagination: false,
  })
  return res.docs
    .map((d) => (d as { slug?: unknown }).slug)
    .filter((s): s is string => typeof s === 'string' && s.length > 0)
}

// ---------- Global'ler ----------

export const getUi = cached('ui-metinleri', ['ui'], async (locale: Locale) => {
  const payload = await getPayload({ config })
  return payload.findGlobal({ slug: 'ui-metinleri', ...opts(locale) })
})

/** Site ayarları; form hedef adresi dahil. Yalnızca sunucuda kullanılır, istemciye `sosyal` geçer. */
export const getSiteAyarlari = cached('site-ayarlari', ['ayarlar'], async () => {
  const payload = await getPayload({ config })
  return payload.findGlobal({ slug: 'site-ayarlari', depth: 0 })
})

export const getAnasayfa = cached('anasayfa', ['anasayfa', 'media'], async (locale: Locale) => {
  const payload = await getPayload({ config })
  return payload.findGlobal({ slug: 'anasayfa', ...opts(locale) })
})

export const getIletisim = cached('iletisim', ['iletisim'], async (locale: Locale) => {
  const payload = await getPayload({ config })
  return payload.findGlobal({ slug: 'iletisim', ...opts(locale) })
})

// ---------- Yazılar ----------

export async function findYazilar(payload: Payload, locale: Locale) {
  const res = await payload.find({
    collection: 'yazilar',
    where: YAYINDA,
    sort: '-tarih',
    limit: 1000,
    pagination: false,
    // Liste ve akış gövdeyi çizmez.
    select: { govde: false, kapak: false },
    ...opts(locale),
  })
  return res.docs.map((d) => metinli(d, ['baslik', 'ozet']))
}

export async function findYazi(payload: Payload, slug: string, locale: Locale) {
  const res = await payload.find({
    collection: 'yazilar',
    where: { and: [YAYINDA, { slug: { equals: slug } }] },
    limit: 1,
    pagination: false,
    ...opts(locale),
  })
  return res.docs[0] ? metinli(res.docs[0], ['baslik', 'ozet']) : null
}

export const getYazilar = cached('yazilar', ['yazilar'], async (locale: Locale) =>
  findYazilar(await getPayload({ config }), locale),
)

export const getYazi = cached('yazi', ['yazilar', 'media'], async (slug: string, locale: Locale) =>
  findYazi(await getPayload({ config }), slug, locale),
)

export const getYaziSluglari = cached('yazi-sluglari', ['yazilar'], async () =>
  sluglar(await getPayload({ config }), 'yazilar'),
)

/** İngilizce çevirisi olan (en yereli dolu) yazıların slug'ları: hreflang ve İngilizce sitemap için. */
export const getCevrilmisYazilar = cached('yazi-cevirileri', ['yazilar'], async () =>
  cevrilmis(await getPayload({ config }), 'yazilar', 'baslik'),
)

// ---------- Projeler ----------

export async function findProjeler(payload: Payload, locale: Locale) {
  const res = await payload.find({
    collection: 'projeler',
    where: YAYINDA,
    sort: '-tarih',
    limit: 1000,
    pagination: false,
    select: { govde: false, ekranGoruntuleri: false, ilgiliYazilar: false },
    ...opts(locale),
  })
  return res.docs.map((d) => metinli(d, ['ad', 'kisaAciklama']))
}

export async function findProje(payload: Payload, slug: string, locale: Locale) {
  const res = await payload.find({
    collection: 'projeler',
    where: { and: [YAYINDA, { slug: { equals: slug } }] },
    limit: 1,
    pagination: false,
    populate: { yazilar: { baslik: true, slug: true, yayinda: true } },
    ...opts(locale),
  })
  return res.docs[0] ? metinli(res.docs[0], ['ad', 'kisaAciklama']) : null
}

export const getProjeler = cached('projeler', ['projeler', 'media'], async (locale: Locale) =>
  findProjeler(await getPayload({ config }), locale),
)

export const getProje = cached(
  'proje',
  ['projeler', 'yazilar', 'media'],
  async (slug: string, locale: Locale) => findProje(await getPayload({ config }), slug, locale),
)

export const getProjeSluglari = cached('proje-sluglari', ['projeler'], async () =>
  sluglar(await getPayload({ config }), 'projeler'),
)

export const getCevrilmisProjeler = cached('proje-cevirileri', ['projeler'], async () =>
  cevrilmis(await getPayload({ config }), 'projeler', 'ad'),
)

// ---------- Fotoğraflar ----------

export async function findFotograflar(payload: Payload, locale: Locale) {
  const res = await payload.find({
    collection: 'fotograflar',
    where: YAYINDA,
    sort: '-tarih',
    limit: 1000,
    pagination: false,
    ...opts(locale),
  })
  return res.docs.map((d) => metinli(d, ['baslik']))
}

export async function findFotografEtiketleri(payload: Payload, locale: Locale) {
  const res = await payload.find({
    collection: 'fotograf-etiketleri',
    sort: 'sira',
    limit: 1000,
    pagination: false,
    ...opts(locale),
  })
  return res.docs.map((d) => metinli(d, ['ad']))
}

export const getFotograflar = cached(
  'fotograflar',
  ['fotograflar', 'media'],
  async (locale: Locale) => findFotograflar(await getPayload({ config }), locale),
)

export const getFotografEtiketleri = cached(
  'fotograf-etiketleri',
  ['fotograflar'],
  async (locale: Locale) => findFotografEtiketleri(await getPayload({ config }), locale),
)

export const getFotografSluglari = cached('fotograf-sluglari', ['fotograflar'], async () =>
  sluglar(await getPayload({ config }), 'fotograflar'),
)

export const getCevrilmisFotograflar = cached('fotograf-cevirileri', ['fotograflar'], async () =>
  cevrilmis(await getPayload({ config }), 'fotograflar', 'baslik'),
)

/**
 * Yayında en az bir fotoğraf var mı? Menüdeki "Fotoğraflar" her sayfada bu bilgiye bağlı. Ayrı etiketle
 * önbelleklenir: yalnızca cevap değişebilecekken (0 ↔ 1) geçersiz kılınır, sıradan bir fotoğraf
 * kaydı bütün sayfaları eskitmez.
 */
export const getFotografVar = cached('fotograf-var', ['fotografVarlik'], async () => {
  const payload = await getPayload({ config })
  const { totalDocs } = await payload.count({ collection: 'fotograflar', where: YAYINDA })
  return totalDocs > 0
})

/** Yayında en az bir yazı var mı? Menüdeki "Yazılar" ve Yazılar sayfası ilk yazı yayınlanana kadar gizli. */
export const getYaziVar = cached('yazi-var', ['yaziVarlik'], async () => {
  const payload = await getPayload({ config })
  const { totalDocs } = await payload.count({ collection: 'yazilar', where: YAYINDA })
  return totalDocs > 0
})

// ---------- Çeviriler ----------

/**
 * `en` yereli gerçekten dolu olan kayıtların slug'ları. Fallback kapalı okunur: İngilizce başlığı boş olan
 * kayıt Türkçeye düşmüş sayılır.
 */
async function cevrilmis(
  payload: Payload,
  collection: 'yazilar' | 'projeler' | 'fotograflar',
  alan: 'baslik' | 'ad',
): Promise<string[]> {
  const res = await payload.find({
    collection,
    where: YAYINDA,
    locale: 'en',
    fallbackLocale: false,
    select: { slug: true, [alan]: true },
    depth: 0,
    limit: 1000,
    pagination: false,
  })
  return res.docs
    .filter((d) => {
      const v = (d as unknown as Record<string, unknown>)[alan]
      return typeof v === 'string' && v.trim().length > 0
    })
    .map((d) => (d as { slug?: unknown }).slug)
    .filter((s): s is string => typeof s === 'string' && s.length > 0)
}

// ---------- Raindrop ----------

/**
 * Raindrop yer imleri: sitedeki tek zamanlı yenileme (6 saat). Veritabanına dokunmaz; koleksiyon numarası
 * çağıran sayfanın önbellekli site ayarlarından gelir. Hata olursa son başarılı önbellek kullanılır
 * (fetchYerImleri hata fırlatır, unstable_cache eski girdiyi korur); hiç yoksa sayfa boş listeyle çizilir.
 */
const yerImleriCache = Object.assign(
  unstable_cache(async (koleksiyon: number) => fetchYerImleri(koleksiyon), ['yerimleri', SURUM], {
    tags: ['yerimleri'],
    revalidate: 21600,
  }),
  { tags: ['yerimleri'] as Tag[] },
)

export async function getYerImleri(koleksiyon: number | null | undefined): Promise<YerImi[]> {
  if (!koleksiyon || !process.env.RAINDROP_TOKEN) return []
  try {
    return await yerImleriCache(koleksiyon)
  } catch (e) {
    console.error('Raindrop: yer imleri alınamadı', e)
    return []
  }
}
getYerImleri.tags = yerImleriCache.tags

export type YaziOzeti = Awaited<ReturnType<typeof findYazilar>>[number]
export type ProjeOzeti = Awaited<ReturnType<typeof findProjeler>>[number]
export type Fotograf = Awaited<ReturnType<typeof findFotograflar>>[number]

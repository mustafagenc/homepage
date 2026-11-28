import type { MetadataRoute } from 'next'

import {
  DEFAULT_LOCALE,
  LOCALES,
  fotografPath,
  localizedPath,
  projePath,
  yaziPath,
  type Locale,
  type PageKey,
} from '@/i18n/config'
import {
  getAnasayfa,
  getCevrilmisFotograflar,
  getCevrilmisProjeler,
  getCevrilmisYazilar,
  getFotograflar,
  getFotografVar,
  getYaziVar,
  getProjeler,
  getYazilar,
} from '@/lib/data'
import { kanonikMediaUrl } from '@/lib/media'
import { mutlak } from '@/lib/seo'
import { siteUrl } from '@/lib/site'
import type { Media } from '@/payload-types'

const gorselAdresi = (m: unknown): string | null => {
  const u = kanonikMediaUrl(m && typeof m === 'object' ? (m as Media) : null)
  return u ? new URL(mutlak(u)).href : null
}
const tekil = (liste: (string | null)[]): string[] => [
  ...new Set(liste.filter((x): x is string => Boolean(x))),
]

/**
 * Sayfalar iki dilde. Detay sayfaları Türkçe adresle; İngilizce adres yalnızca gerçek çevirisi olan
 * kayıtlar için (yoksa İngilizce sayfanın kanoniği zaten Türkçe adrestir). Görseller kendi alan adımızdan.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl()
  const [anasayfa, yazilar, projeler, fotograflar, fotografVar, yaziVar, cYazi, cProje, cFoto] =
    await Promise.all([
      getAnasayfa('tr'),
      getYazilar('tr'),
      getProjeler('tr'),
      getFotograflar('tr'),
      getFotografVar(),
      getYaziVar(),
      getCevrilmisYazilar(),
      getCevrilmisProjeler(),
      getCevrilmisFotograflar(),
    ])

  const sayfaGorselleri: Partial<Record<PageKey, string[]>> = {
    home: tekil([gorselAdresi(anasayfa.portre)]),
    projeler: tekil(projeler.map((p) => gorselAdresi(p.kapak))),
    fotograflar: tekil(fotograflar.map((f) => gorselAdresi(f.gorsel))),
  }

  const sayfa = (key: PageKey): MetadataRoute.Sitemap =>
    LOCALES.map((l) => ({
      url: base + localizedPath(key, l),
      alternates: {
        languages: Object.fromEntries(LOCALES.map((x) => [x, base + localizedPath(key, x)])),
      },
      ...(sayfaGorselleri[key]?.length ? { images: sayfaGorselleri[key] } : {}),
    }))

  const detay = (
    yol: (slug: string, l: Locale) => string,
    slug: string,
    cevrilmis: boolean,
    images: string[],
    lastModified?: string,
  ): MetadataRoute.Sitemap =>
    (cevrilmis ? LOCALES : [DEFAULT_LOCALE]).map((l) => ({
      url: base + yol(slug, l),
      ...(cevrilmis
        ? {
            alternates: {
              languages: Object.fromEntries(LOCALES.map((x) => [x, base + yol(slug, x)])),
            },
          }
        : {}),
      ...(lastModified ? { lastModified } : {}),
      ...(images.length ? { images } : {}),
    }))

  const sayfalar: PageKey[] = [
    'home',
    ...(yaziVar ? (['yazilar'] as const) : []),
    'projeler',
    ...(fotografVar ? (['fotograflar'] as const) : []),
    'iletisim',
    'aydinlatma',
  ]

  return [
    ...sayfalar.flatMap(sayfa),
    ...yazilar.flatMap((y) =>
      y.slug ? detay(yaziPath, y.slug, cYazi.includes(y.slug), [], y.updatedAt) : [],
    ),
    ...projeler.flatMap((p) =>
      p.slug
        ? detay(
            projePath,
            p.slug,
            cProje.includes(p.slug),
            tekil([gorselAdresi(p.kapak)]),
            p.updatedAt,
          )
        : [],
    ),
    ...fotograflar.flatMap((f) =>
      f.slug
        ? detay(
            fotografPath,
            f.slug,
            cFoto.includes(f.slug),
            tekil([gorselAdresi(f.gorsel)]),
            f.updatedAt,
          )
        : [],
    ),
  ]
}

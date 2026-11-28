import type { Metadata } from 'next'

import { DEFAULT_LOCALE, LOCALES, rssPath, type Locale } from '@/i18n/config'
import { siteUrl } from '@/lib/site'

export const SITE_NAME = 'Mustafa Genç'

/** Paylaşım kartlarında kullanılan varsayılan görsel (public/og.png, 1200×630). */
export const OG_DEFAULT: { url: string; width?: number; height?: number; alt?: string } = {
  url: '/og.png',
  width: 1200,
  height: 630,
}

const OG_LOCALE: Record<Locale, string> = { tr: 'tr_TR', en: 'en_US' }

/** Göreli adresleri (ör. /media/x.jpg) site adresine göre tam adrese çevirir. */
export const mutlak = (url: string): string => (/^https?:\/\//.test(url) ? url : siteUrl() + url)

type Secenek = {
  locale: Locale
  /** Bu sayfanın her dildeki yolu (ör. l => localizedPath('yazilar', l)). */
  yol: (l: Locale) => string
  /**
   * Gerçek çevirisi var mı? Yoksa (yalnızca Türkçe yereli dolu bir kayıt) İngilizce adresin kanoniği Türkçe
   * adrestir ve hreflang çifti yazılmaz: arama motoru aynı metni iki ayrı sayfa sanmasın.
   */
  cevrilmis?: boolean
  /** Sayfa adı; site adı başlık şablonuyla eklenir. Boşsa yalnızca site adı. */
  baslik?: string | null
  aciklama?: string | null
  gorsel?: {
    url: string
    width?: number | null
    height?: number | null
    alt?: string | null
  } | null
  makale?: { yayin?: string | null; guncelleme?: string | null }
}

/** Bir sayfanın arama ve paylaşım bilgileri: kanonik adres, hreflang, Open Graph ve X kartı. */
export function sayfaMeta({
  locale,
  yol,
  cevrilmis = true,
  baslik,
  aciklama,
  gorsel,
  makale,
}: Secenek): Metadata {
  const base = siteUrl()
  const kanonik = base + yol(cevrilmis ? locale : DEFAULT_LOCALE)
  const languages: Record<string, string> = cevrilmis
    ? {
        ...Object.fromEntries(LOCALES.map((l) => [l, base + yol(l)])),
        'x-default': base + yol(DEFAULT_LOCALE),
      }
    : {}
  const tamBaslik = baslik ? `${baslik} · ${SITE_NAME}` : SITE_NAME
  const g = gorsel
    ? {
        url: mutlak(gorsel.url),
        width: gorsel.width ?? undefined,
        height: gorsel.height ?? undefined,
        alt: gorsel.alt || tamBaslik,
      }
    : { ...OG_DEFAULT, url: mutlak(OG_DEFAULT.url), alt: tamBaslik }
  return {
    // Boş başlık/açıklama anahtarı hiç verilmez: verilirse yerleşimdeki varsayılanı siler.
    ...(baslik ? { title: baslik } : {}),
    ...(aciklama ? { description: aciklama } : {}),
    alternates: {
      canonical: kanonik,
      ...(cevrilmis ? { languages } : {}),
      types: {
        'application/rss+xml': [{ url: base + rssPath(locale), title: `${SITE_NAME} — RSS` }],
      },
    },
    robots: { 'max-image-preview': 'large' },
    openGraph: {
      title: tamBaslik,
      description: aciklama || undefined,
      url: base + yol(locale),
      siteName: SITE_NAME,
      locale: OG_LOCALE[locale],
      alternateLocale: LOCALES.filter((l) => l !== locale).map((l) => OG_LOCALE[l]),
      images: [g],
      ...(makale
        ? {
            type: 'article' as const,
            publishedTime: makale.yayin ?? undefined,
            modifiedTime: makale.guncelleme ?? undefined,
            authors: [SITE_NAME],
          }
        : { type: 'website' as const }),
    },
    twitter: {
      card: 'summary_large_image',
      title: tamBaslik,
      description: aciklama || undefined,
      images: [g],
    },
  }
}

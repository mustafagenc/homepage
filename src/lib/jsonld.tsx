import { localizedPath, type Locale } from '@/i18n/config'
import { kanonikGorselYolu } from '@/lib/media'
import { mutlak, SITE_NAME } from '@/lib/seo'
import { siteUrl } from '@/lib/site'

/** schema.org yapılandırılmış verisi; arama motorlarının sayfayı anlaması için. */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  // `<` kaçırılır ki metin içindeki "</script>" etiketi kapatamasın.
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  )
}

const yazar = () => ({
  '@type': 'Person',
  '@id': `${siteUrl()}/#kisi`,
  name: SITE_NAME,
  url: siteUrl(),
})

/** Mustafa Genç'i tanımlayan Person; ana sayfada. */
export function kisi(opts: {
  locale: Locale
  sosyal: string[]
  unvan?: string | null
  aciklama?: string | null
  portre?: string | null
}): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': `${siteUrl()}/#kisi`,
    name: SITE_NAME,
    url: siteUrl() + localizedPath('home', opts.locale),
    ...(opts.unvan ? { jobTitle: opts.unvan.replace(/\.$/, '') } : {}),
    ...(opts.aciklama ? { description: opts.aciklama } : {}),
    ...(opts.portre ? { image: mutlak(kanonikGorselYolu(opts.portre)) } : {}),
    worksFor: { '@type': 'Organization', name: 'ENKA İnşaat ve Sanayi A.Ş.' },
    knowsAbout: [
      '.NET',
      'C#',
      'TypeScript',
      'Next.js',
      'React',
      'Rust',
      'Hüsn-i Hat',
      "Rik'a",
      'Sülüs',
      'Islamic Calligraphy',
    ],
    sameAs: opts.sosyal,
  }
}

export function webSitesi(locale: Locale): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${siteUrl()}/#site`,
    url: siteUrl() + localizedPath('home', locale),
    name: SITE_NAME,
    inLanguage: locale,
    publisher: { '@id': `${siteUrl()}/#kisi` },
  }
}

export function makale(opts: {
  url: string
  baslik: string
  ozet?: string | null
  yayin?: string | null
  guncelleme?: string | null
  kapak?: string | null
  dil: string
  etiketler?: string[]
}): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: opts.baslik,
    ...(opts.ozet ? { description: opts.ozet } : {}),
    ...(opts.yayin ? { datePublished: opts.yayin } : {}),
    ...(opts.guncelleme ? { dateModified: opts.guncelleme } : {}),
    ...(opts.kapak ? { image: mutlak(kanonikGorselYolu(opts.kapak)) } : {}),
    ...(opts.etiketler?.length ? { keywords: opts.etiketler.join(', ') } : {}),
    inLanguage: opts.dil,
    mainEntityOfPage: opts.url,
    url: opts.url,
    author: yazar(),
  }
}

export function yazilimKodu(opts: {
  url: string
  ad: string
  aciklama?: string | null
  repo?: string | null
  dil?: string | null
  site?: string | null
  kapak?: string | null
}): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareSourceCode',
    name: opts.ad,
    url: opts.url,
    ...(opts.aciklama ? { description: opts.aciklama } : {}),
    ...(opts.repo ? { codeRepository: opts.repo } : {}),
    ...(opts.dil ? { programmingLanguage: opts.dil } : {}),
    ...(opts.site ? { sameAs: opts.site } : {}),
    ...(opts.kapak ? { image: mutlak(kanonikGorselYolu(opts.kapak)) } : {}),
    author: yazar(),
  }
}

export function gorselNesnesi(opts: {
  url: string
  ad: string
  aciklama?: string | null
  src: string
  tarih?: string | null
  width?: number | null
  height?: number | null
}): Record<string, unknown> {
  const contentUrl = mutlak(kanonikGorselYolu(opts.src))
  return {
    '@context': 'https://schema.org',
    '@type': 'ImageObject',
    name: opts.ad,
    url: opts.url,
    contentUrl,
    ...(opts.aciklama ? { description: opts.aciklama } : {}),
    ...(opts.tarih ? { datePublished: opts.tarih } : {}),
    ...(opts.width ? { width: opts.width } : {}),
    ...(opts.height ? { height: opts.height } : {}),
    creator: yazar(),
    creditText: SITE_NAME,
    copyrightNotice: `© ${SITE_NAME}`,
  }
}

/** Liste sayfaları: CollectionPage + ItemList. */
export function koleksiyon(opts: {
  url: string
  ad: string
  aciklama?: string | null
  ogeler: { url: string; ad: string }[]
}): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    url: opts.url,
    name: opts.ad,
    ...(opts.aciklama ? { description: opts.aciklama } : {}),
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: opts.ogeler.map((o, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        url: o.url,
        name: o.ad,
      })),
    },
  }
}

import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Akis } from '@/components/Akis'
import { akisOgeleri, type AkisTur } from '@/components/akisVerisi'
import { GirisMetni } from '@/components/Giris'
import { isLocale, localizedPath } from '@/i18n/config'
import {
  getAnasayfa,
  getFotograflar,
  getProjeler,
  getSiteAyarlari,
  getUi,
  getYazilar,
  getYerImleri,
} from '@/lib/data'
import { duyarli } from '@/lib/img'
import { JsonLd, kisi, webSitesi } from '@/lib/jsonld'
import { mediaUrl } from '@/lib/media'
import { sayfaMeta } from '@/lib/seo'
import { uiMetinleri } from '@/lib/ui'
import type { Media } from '@/payload-types'

import '../styles/anasayfa.css'

// Raindrop yer imleri 6 saatte bir yenilenir; veritabanı verisi kendi etiketli önbelleğinden gelir (sorgusuz).
export const revalidate = 21600

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const anasayfa = await getAnasayfa(locale)
  return sayfaMeta({
    locale,
    yol: (l) => localizedPath('home', l),
    baslik: anasayfa.meta?.baslik,
    aciklama: anasayfa.meta?.aciklama,
  })
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const [uiDoc, ayarlar, anasayfa, yazilar, projeler, fotograflar] = await Promise.all([
    getUi(locale),
    getSiteAyarlari(),
    getAnasayfa(locale),
    getYazilar(locale),
    getProjeler(locale),
    getFotograflar(locale),
  ])
  const yerImleri = await getYerImleri(ayarlar.raindropKoleksiyon)
  const ui = uiMetinleri(uiDoc)
  const portre =
    anasayfa.portre && typeof anasayfa.portre === 'object' ? (anasayfa.portre as Media) : null
  const portreUrl = mediaUrl(portre)
  const ogeler = akisOgeleri(ui, locale, yazilar, projeler, fotograflar, yerImleri)

  // İçeriği olmayan süzgeç düğmesi çizilmez.
  const turler = new Set(ogeler.map((o) => o.tur))
  const suzgecler = [
    { key: 'hepsi' as const, label: ui.hepsi },
    ...(
      [
        ['yazi', ui.suzYazilar],
        ['proje', ui.suzProjeler],
        ['fotograf', ui.suzFotograflar],
        ['yerimi', ui.suzYerImleri],
      ] as [AkisTur, string][]
    )
      .filter(([k]) => turler.has(k))
      .map(([key, label]) => ({ key, label })),
  ]
  const sosyal = [
    ayarlar.sosyal?.github,
    ayarlar.sosyal?.linkedin,
    ayarlar.sosyal?.instagram,
    'https://apps.apple.com/us/developer/mustafa-genc/id1745509919',
    'https://play.google.com/store/apps/dev?id=5076256850617798638',
  ].filter((x): x is string => Boolean(x))

  return (
    <div className="wrap">
      <JsonLd
        data={kisi({
          locale,
          sosyal,
          unvan: anasayfa.unvan,
          aciklama: anasayfa.meta?.aciklama,
          portre: portreUrl,
        })}
      />
      <JsonLd data={webSitesi(locale)} />

      <section className="giris">
        <div>
          <h1>{anasayfa.selam}</h1>
          {anasayfa.unvan && <div className="alt-baslik">{anasayfa.unvan}</div>}
          <GirisMetni
            data={anasayfa.giris}
            kartlar={anasayfa.bilgiKartlari ?? []}
            locale={locale}
          />
        </div>
        {portreUrl && (
          <figure className="portre">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              {...duyarli(portreUrl, '(max-width: 860px) 260px, 330px', 1200)}
              alt={portre?.alt ?? ''}
              width={portre?.width || 912}
              height={portre?.height || 684}
              fetchPriority="high"
            />
          </figure>
        )}
      </section>

      <div className="gul-ayrac" aria-hidden="true" />

      {ogeler.length > 0 && (
        <Akis
          ogeler={ogeler}
          suzgecler={suzgecler}
          baslik={ui.sonPaylasimlar}
          dahaFazla={ui.dahaFazla}
        />
      )}
    </div>
  )
}

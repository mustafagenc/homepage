import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Galeri } from '@/components/Galeri'
import { etiketleriOf, galeriOgesi } from '@/components/fotograf'
import { isLocale, localizedPath } from '@/i18n/config'
import { getFotografEtiketleri, getFotograflar, getFotografVar, getUi } from '@/lib/data'
import { JsonLd, koleksiyon } from '@/lib/jsonld'
import { sayfaMeta } from '@/lib/seo'
import { siteUrl } from '@/lib/site'
import { uiMetinleri } from '@/lib/ui'

import '../../styles/fotograflar.css'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale) || !(await getFotografVar())) return {}
  const ui = uiMetinleri(await getUi(locale))
  return sayfaMeta({
    locale,
    yol: (l) => localizedPath('fotograflar', l),
    baslik: ui.fotograflarBaslik,
    aciklama: ui.fotograflarAciklama,
  })
}

export default async function FotograflarPage({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  // İçerik gelene kadar bölüm gizli: yayında fotoğraf yoksa 404.
  if (!(await getFotografVar())) notFound()
  const [uiDoc, fotograflar, etiketler] = await Promise.all([
    getUi(locale),
    getFotograflar(locale),
    getFotografEtiketleri(locale),
  ])
  const ui = uiMetinleri(uiDoc)
  const ogeler = fotograflar.map((f) => galeriOgesi(f, locale)).filter((o) => o !== null)

  // Süzgeç düğmeleri etiket sırasıyla ve yalnızca kullanılan etiketler için.
  const kullanilan = new Set(fotograflar.flatMap((f) => etiketleriOf(f).map((e) => e.id)))
  const suzgecler = [
    { key: 'hepsi', label: ui.hepsi },
    ...etiketler
      .filter((e) => kullanilan.has(e.id))
      .map((e) => ({ key: e.slug ?? String(e.id), label: e.ad })),
  ]

  return (
    <div className="wrap">
      <JsonLd
        data={koleksiyon({
          url: siteUrl() + localizedPath('fotograflar', locale),
          ad: ui.fotograflarBaslik,
          aciklama: ui.fotograflarAciklama,
          ogeler: ogeler.map((o) => ({ url: siteUrl() + o.href, ad: o.baslik ?? '' })),
        })}
      />
      <div className="sayfa-bas">
        <h1>{ui.fotograflarBaslik}</h1>
        {ui.fotograflarAciklama && <p>{ui.fotograflarAciklama}</p>}
      </div>
      <Galeri
        ogeler={ogeler}
        suzgecler={suzgecler}
        sayac={ui.fotografSayaci}
        kapat={ui.kapat}
        onceki={ui.onceki}
        sonraki={ui.sonraki}
      />
    </div>
  )
}

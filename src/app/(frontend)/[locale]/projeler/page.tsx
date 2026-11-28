import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { ProjeListesi, type ProjeKarti } from '@/components/ProjeListesi'
import { isLocale, localizedPath, projePath } from '@/i18n/config'
import { getProjeler, getUi, type ProjeOzeti } from '@/lib/data'
import { alanAdi, fill } from '@/lib/format'
import { JsonLd, koleksiyon } from '@/lib/jsonld'
import { mediaUrl } from '@/lib/media'
import { sayfaMeta } from '@/lib/seo'
import { siteUrl } from '@/lib/site'
import { uiMetinleri } from '@/lib/ui'
import type { Media, Projeler } from '@/payload-types'

import '../../styles/projeler.css'

type Props = { params: Promise<{ locale: string }> }

/** Süzgeç değerlerinin etiketleri; "Diğer" yalnızca başka değer varken anlamlı. */
type SuzgecDegeri = Projeler['suzgec'][number]
const SUZGEC_ADI: Record<SuzgecDegeri, string> = {
  typescript: 'TypeScript',
  csharp: 'C# · .NET',
  rust: 'Rust',
  swift: 'Swift',
  kotlin: 'Kotlin',
  'react-native': 'React Native',
  flutter: 'Flutter',
  diger: '',
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const ui = uiMetinleri(await getUi(locale))
  return sayfaMeta({
    locale,
    yol: (l) => localizedPath('projeler', l),
    baslik: ui.projelerBaslik,
    aciklama: ui.projelerAciklama,
  })
}

export default async function ProjelerPage({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const [uiDoc, projeler] = await Promise.all([getUi(locale), getProjeler(locale)])
  const ui = uiMetinleri(uiDoc)

  const kart = (p: ProjeOzeti): ProjeKarti => {
    const kapak = p.kapak && typeof p.kapak === 'object' ? (p.kapak as Media) : null
    const src = mediaUrl(kapak)
    return {
      id: p.id,
      href: projePath(p.slug ?? '', locale),
      ad: p.ad,
      aciklama: p.kisaAciklama,
      anaDil: p.anaDil ?? '',
      suzgec: p.suzgec ?? [],
      lang: p.metinDili && p.metinDili !== locale ? p.metinDili : undefined,
      kapak: src
        ? { src, alt: kapak?.alt ?? '', width: kapak?.width, height: kapak?.height }
        : null,
      teknolojiler: p.teknolojiler ?? [],
      baglar: [p.siteUrl ? `↗ ${alanAdi(p.siteUrl)}` : '', p.githubUrl ? 'GitHub' : ''].filter(
        Boolean,
      ),
    }
  }
  // Öne çıkan: işaretlilerden en yenisi (liste zaten yeniden eskiye).
  const one = projeler.find((p) => p.oneCikan) ?? null
  const oneCikan = one ? kart(one) : null
  const digerleri = projeler.filter((p) => p !== one).map(kart)

  // Düğmeler yalnızca en az bir projesi olan değerler için.
  const kullanilan = new Set(projeler.flatMap((p) => p.suzgec ?? []))
  const suzgecler = [
    { key: 'hepsi', label: ui.hepsi },
    ...(Object.keys(SUZGEC_ADI) as SuzgecDegeri[])
      .filter((k) => kullanilan.has(k) && SUZGEC_ADI[k])
      .map((k) => ({ key: k, label: SUZGEC_ADI[k] })),
  ]

  return (
    <div className="wrap">
      <JsonLd
        data={koleksiyon({
          url: siteUrl() + localizedPath('projeler', locale),
          ad: ui.projelerBaslik,
          aciklama: ui.projelerAciklama,
          ogeler: projeler.map((p) => ({
            url: siteUrl() + projePath(p.slug ?? '', locale),
            ad: p.ad,
          })),
        })}
      />
      <div className="sayfa-bas">
        <h1>{ui.projelerBaslik}</h1>
        {ui.projelerAciklama && <p>{ui.projelerAciklama}</p>}
      </div>
      <ProjeListesi
        oneCikan={oneCikan}
        digerleri={digerleri}
        suzgecler={suzgecler}
        sayac={fill(ui.projeSayaci, { n: projeler.length })}
        oneCikanEtiket={ui.oneCikan}
      />
    </div>
  )
}

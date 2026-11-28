import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { YaziListesi, type YaziSatiri } from '@/components/YaziListesi'
import { isLocale, localizedPath, yaziPath } from '@/i18n/config'
import { getUi, getYaziVar, getYazilar } from '@/lib/data'
import { fill, kisaTarih, yil } from '@/lib/format'
import { JsonLd, koleksiyon } from '@/lib/jsonld'
import { sayfaMeta } from '@/lib/seo'
import { siteUrl } from '@/lib/site'
import { uiMetinleri } from '@/lib/ui'

import '../../styles/yazilar.css'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale) || !(await getYaziVar())) return {}
  const ui = uiMetinleri(await getUi(locale))
  return sayfaMeta({
    locale,
    yol: (l) => localizedPath('yazilar', l),
    baslik: ui.yazilarBaslik,
    aciklama: ui.yazilarAciklama,
  })
}

export default async function YazilarPage({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  // İçerik gelene kadar bölüm gizli: yayında yazı yoksa 404.
  if (!(await getYaziVar())) notFound()
  const [uiDoc, yazilar] = await Promise.all([getUi(locale), getYazilar(locale)])
  const ui = uiMetinleri(uiDoc)

  const satirlar: YaziSatiri[] = yazilar.map((y) => ({
    id: y.id,
    href: yaziPath(y.slug ?? '', locale),
    yil: yil(y.tarih) ?? 0,
    tarih: kisaTarih(y.tarih, locale),
    baslik: y.baslik,
    ozet: y.ozet,
    sure: y.okumaSuresi ? fill(ui.okumaKisa, { n: y.okumaSuresi }) : '',
    kategori: y.kategori,
    lang: y.metinDili && y.metinDili !== locale ? y.metinDili : undefined,
    aranan: [y.baslik, y.ozet, ...(y.etiketler ?? [])].join(' ').toLocaleLowerCase('tr'),
  }))
  // İçeriği olmayan süzgeç çizilmez (ör. henüz hat yazısı yoksa "Hat").
  const kategoriler = new Set(satirlar.map((s) => s.kategori))
  const suzgecler = [
    { key: 'hepsi' as const, label: ui.hepsi },
    ...(kategoriler.has('yazilim') ? [{ key: 'yazilim' as const, label: ui.yazilim }] : []),
    ...(kategoriler.has('hat') ? [{ key: 'hat' as const, label: ui.hat }] : []),
  ]

  return (
    <div className="wrap">
      <JsonLd
        data={koleksiyon({
          url: siteUrl() + localizedPath('yazilar', locale),
          ad: ui.yazilarBaslik,
          aciklama: ui.yazilarAciklama,
          ogeler: satirlar.map((s) => ({ url: siteUrl() + s.href, ad: s.baslik })),
        })}
      />
      <div className="sayfa-bas">
        <h1>{ui.yazilarBaslik}</h1>
        {ui.yazilarAciklama && <p>{ui.yazilarAciklama}</p>}
      </div>
      <YaziListesi
        satirlar={satirlar}
        suzgecler={suzgecler}
        araYer={ui.yazilarAra}
        bos={ui.yazilarBos}
      />
    </div>
  )
}

import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { Icindekiler } from '@/components/Icindekiler'
import { Paylas } from '@/components/Paylas'
import { isLocale, localizedPath, LOCALES, yaziPath } from '@/i18n/config'
import { getCevrilmisYazilar, getUi, getYazi, getYaziSluglari, getYazilar } from '@/lib/data'
import { fill, uzunTarih } from '@/lib/format'
import { JsonLd, makale } from '@/lib/jsonld'
import { mediaUrl } from '@/lib/media'
import { headings, RichText } from '@/lib/richtext'
import { sayfaMeta } from '@/lib/seo'
import { siteUrl } from '@/lib/site'
import { uiMetinleri } from '@/lib/ui'
import type { Media } from '@/payload-types'

import '../../../styles/yazilar.css'

type Props = { params: Promise<{ locale: string; slug: string }> }

export async function generateStaticParams() {
  const slugs = await getYaziSluglari()
  return LOCALES.flatMap((locale) => slugs.map((slug) => ({ locale, slug })))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  if (!isLocale(locale) || !(await getYaziSluglari()).includes(slug)) return {}
  const [yazi, cevrilmis] = await Promise.all([getYazi(slug, locale), getCevrilmisYazilar()])
  if (!yazi) return {}
  const kapak = yazi.kapak && typeof yazi.kapak === 'object' ? (yazi.kapak as Media) : null
  const kapakUrl = mediaUrl(kapak)
  return sayfaMeta({
    locale,
    yol: (l) => yaziPath(slug, l),
    cevrilmis: cevrilmis.includes(slug),
    baslik: yazi.baslik,
    aciklama: yazi.ozet,
    gorsel: kapakUrl
      ? { url: kapakUrl, width: kapak?.width, height: kapak?.height, alt: yazi.baslik }
      : null,
    makale: { yayin: yazi.tarih, guncelleme: yazi.updatedAt },
  })
}

export default async function YaziPage({ params }: Props) {
  const { locale, slug } = await params
  if (!isLocale(locale)) notFound()
  // Bilinmeyen ya da yayından kalkmış adres: başka veriye dokunmadan 404.
  if (!(await getYaziSluglari()).includes(slug)) notFound()
  const [yazi, uiDoc, hepsi] = await Promise.all([
    getYazi(slug, locale),
    getUi(locale),
    getYazilar(locale),
  ])
  if (!yazi) notFound()
  const ui = uiMetinleri(uiDoc)

  const i = hepsi.findIndex((y) => y.slug === slug)
  // Liste yeniden eskiye: önceki yazı listede bir sonraki, sonraki yazı bir önceki.
  const onceki = i >= 0 ? hepsi[i + 1] : undefined
  const sonraki = i > 0 ? hepsi[i - 1] : undefined
  const url = siteUrl() + yaziPath(slug, locale)
  const dil = yazi.metinDili && yazi.metinDili !== locale ? yazi.metinDili : undefined
  const kategori = yazi.kategori === 'hat' ? ui.hat : ui.yazilim
  const kapak = yazi.kapak && typeof yazi.kapak === 'object' ? (yazi.kapak as Media) : null

  return (
    <div className="wrap">
      <JsonLd
        data={makale({
          url,
          baslik: yazi.baslik,
          ozet: yazi.ozet,
          yayin: yazi.tarih,
          guncelleme: yazi.updatedAt,
          kapak: mediaUrl(kapak),
          dil: yazi.metinDili ?? 'tr',
          etiketler: yazi.etiketler ?? [],
        })}
      />
      <Link href={localizedPath('yazilar', locale)} className="geri">
        {ui.geriYazilar}
      </Link>
      <article lang={dil}>
        <header className="yz-bas">
          <div className="meta">
            <span>{uzunTarih(yazi.tarih, locale)}</span>
            {yazi.okumaSuresi ? <span>{fill(ui.okumaUzun, { n: yazi.okumaSuresi })}</span> : null}
            <span>{kategori}</span>
          </div>
          <h1>{yazi.baslik}</h1>
          {yazi.ozet && <p className="ozet">{yazi.ozet}</p>}
        </header>

        <div className="yz-govde">
          <div>
            <RichText data={yazi.govde} locale={locale} className="govde" />
            <div className="yz-son">
              {(yazi.etiketler ?? []).length > 0 ? (
                <div className="etiketler">
                  {yazi.etiketler!.map((e) => (
                    <span key={e}>{e}</span>
                  ))}
                </div>
              ) : (
                <span />
              )}
              <Paylas
                url={url}
                baslik={yazi.baslik}
                etiket={ui.paylas}
                kopyala={ui.baglantiyiKopyala}
                kopyalandi={ui.kopyalandi}
              />
            </div>
          </div>
          <Icindekiler baslik={ui.buYazida} basliklar={headings(yazi.govde)} />
        </div>
      </article>

      {(onceki || sonraki) && (
        <>
          <div className="gul-ayrac son-ayrac" aria-hidden="true" />
          <nav className="komsu" aria-label={ui.navYazilar}>
            {onceki && (
              <Link href={yaziPath(onceki.slug ?? '', locale)}>
                <span>← {ui.onceki}</span>
                {onceki.baslik}
              </Link>
            )}
            {sonraki && (
              <Link href={yaziPath(sonraki.slug ?? '', locale)} className="sag">
                <span>{ui.sonraki} →</span>
                {sonraki.baslik}
              </Link>
            )}
          </nav>
        </>
      )}
    </div>
  )
}

import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { etiketleriOf } from '@/components/fotograf'
import { fotografPath, isLocale, localizedPath, LOCALES } from '@/i18n/config'
import { getCevrilmisFotograflar, getFotografSluglari, getFotograflar, getUi } from '@/lib/data'
import { uzunTarih } from '@/lib/format'
import { duyarli } from '@/lib/img'
import { gorselNesnesi, JsonLd } from '@/lib/jsonld'
import { mediaUrl } from '@/lib/media'
import { sayfaMeta } from '@/lib/seo'
import { siteUrl } from '@/lib/site'
import { uiMetinleri } from '@/lib/ui'
import type { Media } from '@/payload-types'

import '../../../styles/fotograflar.css'

type Props = { params: Promise<{ locale: string; slug: string }> }

export async function generateStaticParams() {
  const slugs = await getFotografSluglari()
  return LOCALES.flatMap((locale) => slugs.map((slug) => ({ locale, slug })))
}

async function bul(slug: string, locale: 'tr' | 'en') {
  const hepsi = await getFotograflar(locale)
  const i = hepsi.findIndex((f) => f.slug === slug)
  return { hepsi, i, f: i >= 0 ? hepsi[i] : null }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  if (!isLocale(locale) || !(await getFotografSluglari()).includes(slug)) return {}
  const [{ f }, cevrilmis] = await Promise.all([bul(slug, locale), getCevrilmisFotograflar()])
  if (!f) return {}
  const m = f.gorsel && typeof f.gorsel === 'object' ? (f.gorsel as Media) : null
  const src = mediaUrl(m)
  return sayfaMeta({
    locale,
    yol: (l) => fotografPath(slug, l),
    cevrilmis: cevrilmis.includes(slug),
    baslik: f.baslik,
    aciklama: f.not || m?.alt,
    // Paylaşım görseli fotoğrafın kendisi.
    gorsel: src ? { url: src, width: m?.width, height: m?.height, alt: m?.alt } : null,
  })
}

/** Doğrudan gelen ziyaretçi ve arama motoru için fotoğrafın tam sayfası (büyük görünümün düzeni). */
export default async function FotografPage({ params }: Props) {
  const { locale, slug } = await params
  if (!isLocale(locale)) notFound()
  if (!(await getFotografSluglari()).includes(slug)) notFound()
  const [{ hepsi, i, f }, uiDoc] = await Promise.all([bul(slug, locale), getUi(locale)])
  if (!f) notFound()
  const ui = uiMetinleri(uiDoc)
  const m = f.gorsel && typeof f.gorsel === 'object' ? (f.gorsel as Media) : null
  const src = mediaUrl(m)
  if (!src) notFound()
  const etiketler = etiketleriOf(f)
  const onceki = i > 0 ? hepsi[i - 1] : undefined
  const sonraki = hepsi[i + 1]

  return (
    <div className="wrap">
      <JsonLd
        data={gorselNesnesi({
          url: siteUrl() + fotografPath(slug, locale),
          ad: f.baslik,
          aciklama: f.not || m?.alt,
          src,
          tarih: f.tarih,
          width: m?.width,
          height: m?.height,
        })}
      />
      <Link href={localizedPath('fotograflar', locale)} className="geri">
        {ui.geriFotograflar}
      </Link>
      <figure className="ft-sayfa">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          {...duyarli(src, '(max-width: 1080px) 100vw, 1000px', 1920)}
          alt={m?.alt ?? f.baslik}
          width={m?.width ?? undefined}
          height={m?.height ?? undefined}
          fetchPriority="high"
        />
        <figcaption className="lb-bilgi">
          <div>
            <h1 className="lb-baslik">{f.baslik}</h1>
            <span className="lb-alt">
              {[etiketler.map((e) => e.ad).join(' · '), uzunTarih(f.tarih, locale)]
                .filter(Boolean)
                .join(' · ')}
            </span>
          </div>
        </figcaption>
        {f.not && <p className="ft-not">{f.not}</p>}
      </figure>

      {(onceki || sonraki) && (
        <>
          <div className="gul-ayrac son-ayrac" aria-hidden="true" />
          <nav className="komsu" aria-label={ui.navFotograflar}>
            {onceki?.slug && (
              <Link href={fotografPath(onceki.slug, locale)}>
                <span>← {ui.onceki}</span>
                {onceki.baslik}
              </Link>
            )}
            {sonraki?.slug && (
              <Link href={fotografPath(sonraki.slug, locale)} className="sag">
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

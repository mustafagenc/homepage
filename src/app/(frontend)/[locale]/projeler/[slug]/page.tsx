import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { EkranGoruntuleri } from '@/components/EkranGoruntuleri'
import { isLocale, localizedPath, LOCALES, projePath, yaziPath } from '@/i18n/config'
import { getCevrilmisProjeler, getProje, getProjeler, getProjeSluglari, getUi } from '@/lib/data'
import { duyarli } from '@/lib/img'
import { JsonLd, yazilimKodu } from '@/lib/jsonld'
import { mediaUrl } from '@/lib/media'
import { RichText } from '@/lib/richtext'
import { sayfaMeta } from '@/lib/seo'
import { siteUrl } from '@/lib/site'
import { uiMetinleri } from '@/lib/ui'
import type { Media, Projeler, Yazilar } from '@/payload-types'

import '../../../styles/projeler.css'

type Props = { params: Promise<{ locale: string; slug: string }> }

const DURUM_RENK: Record<Projeler['durum'], string> = {
  gelistiriliyor: '#7fd1a3',
  tamamlandi: 'var(--accent)',
  arsiv: 'var(--muted)',
}

export async function generateStaticParams() {
  const slugs = await getProjeSluglari()
  return LOCALES.flatMap((locale) => slugs.map((slug) => ({ locale, slug })))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params
  if (!isLocale(locale) || !(await getProjeSluglari()).includes(slug)) return {}
  const [proje, cevrilmis] = await Promise.all([getProje(slug, locale), getCevrilmisProjeler()])
  if (!proje) return {}
  const kapak = proje.kapak && typeof proje.kapak === 'object' ? (proje.kapak as Media) : null
  const kapakUrl = mediaUrl(kapak)
  return sayfaMeta({
    locale,
    yol: (l) => projePath(slug, l),
    cevrilmis: cevrilmis.includes(slug),
    baslik: proje.ad,
    aciklama: proje.kisaAciklama,
    gorsel: kapakUrl
      ? { url: kapakUrl, width: kapak?.width, height: kapak?.height, alt: kapak?.alt || proje.ad }
      : null,
  })
}

export default async function ProjePage({ params }: Props) {
  const { locale, slug } = await params
  if (!isLocale(locale)) notFound()
  if (!(await getProjeSluglari()).includes(slug)) notFound()
  const [proje, uiDoc, hepsi] = await Promise.all([
    getProje(slug, locale),
    getUi(locale),
    getProjeler(locale),
  ])
  if (!proje) notFound()
  const ui = uiMetinleri(uiDoc)

  const i = hepsi.findIndex((p) => p.slug === slug)
  const onceki = i > 0 ? hepsi[i - 1] : undefined
  const sonraki = i >= 0 ? hepsi[i + 1] : undefined
  const dil = proje.metinDili && proje.metinDili !== locale ? proje.metinDili : undefined
  const kapak = proje.kapak && typeof proje.kapak === 'object' ? (proje.kapak as Media) : null
  const kapakUrl = mediaUrl(kapak)
  const ekranlar = (proje.ekranGoruntuleri ?? [])
    .filter((m): m is Media => typeof m === 'object' && m !== null)
    .map((m) => ({
      src: mediaUrl(m)!,
      alt: m.alt ?? '',
      width: m.width,
      height: m.height,
      baslik: proje.ad,
    }))
    .filter((m) => m.src)
  const ilgili = (proje.ilgiliYazilar ?? []).filter(
    (y): y is Yazilar =>
      typeof y === 'object' && y !== null && Boolean(y.yayinda) && Boolean(y.slug),
  )
  const durum = {
    gelistiriliyor: ui.durumGelistiriliyor,
    tamamlandi: ui.durumTamamlandi,
    arsiv: ui.durumArsiv,
  }[proje.durum]

  return (
    <div className="wrap">
      <JsonLd
        data={yazilimKodu({
          url: siteUrl() + projePath(slug, locale),
          ad: proje.ad,
          aciklama: proje.kisaAciklama,
          repo: proje.githubUrl,
          dil: proje.anaDil,
          site: proje.siteUrl,
          kapak: kapakUrl,
        })}
      />
      <Link href={localizedPath('projeler', locale)} className="geri">
        {ui.geriProjeler}
      </Link>

      <div className="dt-bas">
        <div lang={dil}>
          <h1>{proje.ad}</h1>
          <p className="ozet">{proje.kisaAciklama}</p>
        </div>
        {(proje.siteUrl || proje.githubUrl) && (
          <div className="dt-dugmeler">
            {proje.siteUrl && (
              <a
                href={proje.siteUrl}
                className="dugme dolu"
                target="_blank"
                rel="noopener noreferrer"
              >
                {ui.siteyiAc} ↗
              </a>
            )}
            {proje.githubUrl && (
              <a href={proje.githubUrl} className="dugme" target="_blank" rel="noopener noreferrer">
                GitHub
              </a>
            )}
          </div>
        )}
      </div>

      <dl className="kunye">
        {proje.tur && (
          <div>
            <dt>{ui.kunyeTur}</dt>
            <dd>{proje.tur}</dd>
          </div>
        )}
        {(proje.teknolojiler ?? []).length > 0 && (
          <div>
            <dt>{ui.kunyeTeknolojiler}</dt>
            <dd>{proje.teknolojiler!.join(', ')}</dd>
          </div>
        )}
        <div>
          <dt>{ui.kunyeDurum}</dt>
          <dd>
            <span className="durum-nokta" style={{ background: DURUM_RENK[proje.durum] }} />
            {durum}
          </dd>
        </div>
      </dl>

      {kapakUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          className="buyuk-ekran"
          {...duyarli(kapakUrl, '(max-width: 1080px) 100vw, 1032px', 1920)}
          alt={kapak?.alt ?? ''}
          width={kapak?.width ?? undefined}
          height={kapak?.height ?? undefined}
          fetchPriority="high"
        />
      )}

      <div className={ekranlar.length || ilgili.length ? 'dt-govde' : 'dt-govde tek'}>
        <div lang={dil}>
          <RichText data={proje.govde} locale={locale} className="govde" />
        </div>
        {(ekranlar.length > 0 || ilgili.length > 0) && (
          <aside className="dt-yan">
            {ekranlar.length > 0 && (
              <div>
                <div className="yan-bas">{ui.ekranGoruntuleri}</div>
                <EkranGoruntuleri
                  ogeler={ekranlar}
                  kapat={ui.kapat}
                  onceki={ui.onceki}
                  sonraki={ui.sonraki}
                />
              </div>
            )}
            {ilgili.length > 0 && (
              <div>
                <div className="yan-bas">{ui.ilgiliYazilar}</div>
                {ilgili.map((y) => (
                  <Link key={y.id} href={yaziPath(y.slug!, locale)} className="yan-link">
                    {y.baslik}
                  </Link>
                ))}
              </div>
            )}
          </aside>
        )}
      </div>

      {(onceki || sonraki) && (
        <>
          <div className="gul-ayrac son-ayrac" aria-hidden="true" />
          <nav className="komsu" aria-label={ui.navProjeler}>
            {onceki && (
              <Link href={projePath(onceki.slug ?? '', locale)}>
                <span>← {ui.onceki}</span>
                {onceki.ad}
              </Link>
            )}
            {sonraki && (
              <Link href={projePath(sonraki.slug ?? '', locale)} className="sag">
                <span>{ui.sonraki} →</span>
                {sonraki.ad}
              </Link>
            )}
          </nav>
        </>
      )}
    </div>
  )
}

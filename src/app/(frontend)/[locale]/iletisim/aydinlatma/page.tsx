import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { isLocale, localizedPath } from '@/i18n/config'
import { getIletisim } from '@/lib/data'
import { RichText } from '@/lib/richtext'
import { sayfaMeta } from '@/lib/seo'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const iletisim = await getIletisim(locale)
  return sayfaMeta({
    locale,
    yol: (l) => localizedPath('aydinlatma', l),
    baslik: iletisim.metinler?.aydinlatmaBaslik,
  })
}

/** Aydınlatma metni: yazı detayının gövde stilleriyle. */
export default async function AydinlatmaPage({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const iletisim = await getIletisim(locale)

  return (
    <div className="wrap">
      <Link href={localizedPath('iletisim', locale)} className="geri">
        {iletisim.metinler?.iletisimeDon}
      </Link>
      <div className="sayfa-bas" style={{ paddingTop: 28 }}>
        <h1>{iletisim.metinler?.aydinlatmaBaslik}</h1>
      </div>
      <div style={{ maxWidth: 700, paddingBottom: 72 }}>
        <RichText data={iletisim.aydinlatmaMetni} locale={locale} className="govde" />
      </div>
    </div>
  )
}

import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { ContactForm } from '@/components/ContactForm'
import { Gorusme } from '@/components/Gorusme'
import { isLocale, localizedPath } from '@/i18n/config'
import { getIletisim, getSiteAyarlari } from '@/lib/data'
import { sayfaMeta } from '@/lib/seo'
import { formMetinleri } from '@/lib/ui'

import '../../styles/iletisim.css'

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const iletisim = await getIletisim(locale)
  return sayfaMeta({
    locale,
    yol: (l) => localizedPath('iletisim', l),
    baslik: iletisim.baslik,
    aciklama: iletisim.aciklama,
  })
}

export default async function IletisimPage({ params }: Props) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const [iletisim, ayarlar] = await Promise.all([getIletisim(locale), getSiteAyarlari()])
  const m = formMetinleri(iletisim)
  const konular = (iletisim.konular ?? []).map((k) => ({ ad: k.ad, anahtar: k.anahtar }))

  return (
    <div className="wrap">
      <div className="sayfa-bas">
        <h1>{iletisim.baslik}</h1>
        {iletisim.aciklama && <p>{iletisim.aciklama}</p>}
      </div>
      <div className="il-izgara">
        <ContactForm
          m={m}
          locale={locale}
          konular={konular}
          aydinlatmaHref={localizedPath('aydinlatma', locale)}
        />
        {ayarlar.calLink && (
          <aside className="kart gorusme">
            <div className="form-bas">
              <span className="no">02</span>
              <h2>{m.gorusmeBaslik}</h2>
            </div>
            {m.gorusmeAciklama && <p className="aciklama">{m.gorusmeAciklama}</p>}
            <Gorusme calLink={ayarlar.calLink} ac={m.gorusmeAc} />
          </aside>
        )}
      </div>
    </div>
  )
}

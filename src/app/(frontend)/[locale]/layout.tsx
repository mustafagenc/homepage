import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'
import type { Metadata, Viewport } from 'next'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'

import { Footer } from '@/components/Footer'
import { GoogleTagManager } from '@/components/GoogleTagManager'
import { Header } from '@/components/Header'
import { UiSaglayici } from '@/components/UiSaglayici'
import { isLocale, LOCALES } from '@/i18n/config'
import { getFotografVar, getSiteAyarlari, getUi, getYaziVar } from '@/lib/data'
import { fill } from '@/lib/format'
import { SITE_NAME } from '@/lib/seo'
import { siteUrl } from '@/lib/site'
import { uiMetinleri } from '@/lib/ui'

import { fontVars } from '../fonts'
import '../styles/ortak.css'

// dynamicParams bilerek açık (varsayılan): `revalidateTag(..., { expire: 0 })` sonrası ISR girdisi "yok"
// sayılır; `dynamicParams = false` olsaydı Next yeniden üretmek yerine 404 dönerdi. Bilinmeyen diller
// zaten proxy'de elenir.

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }))
}

export const metadata: Metadata = {
  // Göreli paylaşım görselleri (/og.png, /media/...) bu adrese göre tam adrese çevrilir.
  metadataBase: new URL(siteUrl()),
  title: { default: SITE_NAME, template: `%s · ${SITE_NAME}` },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '48x48' },
      { url: '/icon.svg', type: 'image/svg+xml' },
    ],
  },
}

export const viewport: Viewport = { themeColor: '#0f1724', colorScheme: 'dark' }

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const [uiDoc, ayarlar, fotografVar, yaziVar] = await Promise.all([
    getUi(locale),
    getSiteAyarlari(),
    getFotografVar(),
    getYaziVar(),
  ])
  const ui = uiMetinleri(uiDoc)

  return (
    <html lang={locale} className={fontVars}>
      <body>
        <Header
          locale={locale}
          m={{
            logoEk: ui.logoEk,
            anaMenu: ui.anaMenu,
            kapat: ui.kapat,
            navYazilar: ui.navYazilar,
            navProjeler: ui.navProjeler,
            navFotograflar: ui.navFotograflar,
            navIletisim: ui.navIletisim,
          }}
          fotografVar={fotografVar}
          yaziVar={yaziVar}
        />
        <UiSaglayici
          value={{
            locale,
            bulunamadiBaslik: ui.bulunamadiBaslik,
            bulunamadiMetin: ui.bulunamadiMetin,
            anaSayfayaDon: ui.anaSayfayaDon,
          }}
        >
          <main id="icerik">{children}</main>
        </UiSaglayici>
        <Footer
          locale={locale}
          telif={fill(ui.telif, { yil: new Date().getFullYear() })}
          sosyal={ayarlar.sosyal ?? {}}
        />
        {/* Vercel Analytics ve Speed Insights: çerezsiz, kişisel veri tutmaz. */}
        <Analytics />
        <SpeedInsights />
        {/* Google Tag Manager (Google Analytics): yalnızca canlıda; çerez yazar, aydınlatma metninde belirtilir. */}
        <GoogleTagManager />
      </body>
    </html>
  )
}

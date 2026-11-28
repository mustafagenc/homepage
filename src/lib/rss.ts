import { localizedPath, rssPath, yaziPath, type Locale } from '@/i18n/config'
import { getYazilar } from '@/lib/data'
import { SITE_NAME } from '@/lib/seo'
import { siteUrl } from '@/lib/site'

const kacir = (s: string) =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')

const ACIKLAMA: Record<Locale, string> = {
  tr: 'Yazılım, hat ve ikisinin arasında kalan şeyler üzerine notlar.',
  en: 'Notes on software, calligraphy and what lies between.',
}

/** Yayındaki yazıların RSS 2.0 akışı. Önbellekli `getYazilar` okur: sorgusuz. */
export async function rssYaniti(locale: Locale): Promise<Response> {
  const base = siteUrl()
  const yazilar = await getYazilar(locale)
  const ogeler = yazilar
    .map((y) => {
      const url = base + yaziPath(y.slug ?? '', locale)
      return [
        '<item>',
        `<title>${kacir(y.baslik)}</title>`,
        `<link>${url}</link>`,
        `<guid isPermaLink="true">${url}</guid>`,
        `<pubDate>${new Date(y.tarih).toUTCString()}</pubDate>`,
        `<description>${kacir(y.ozet ?? '')}</description>`,
        ...(y.etiketler ?? []).map((e) => `<category>${kacir(e)}</category>`),
        '</item>',
      ].join('')
    })
    .join('\n')
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>${kacir(SITE_NAME)}</title>
<link>${base}${localizedPath('yazilar', locale)}</link>
<description>${kacir(ACIKLAMA[locale])}</description>
<language>${locale}</language>
<atom:link href="${base}${rssPath(locale)}" rel="self" type="application/rss+xml"/>
${ogeler}
</channel>
</rss>`
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } })
}

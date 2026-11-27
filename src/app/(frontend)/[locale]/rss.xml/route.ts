import { notFound } from 'next/navigation'

import { isLocale, DEFAULT_LOCALE } from '@/i18n/config'
import { rssYaniti } from '@/lib/rss'

/** İngilizce RSS: /en/rss.xml. Türkçesi öneksiz /rss.xml'dedir. */
export function generateStaticParams() {
  return [{ locale: 'en' }]
}

export async function GET(_req: Request, { params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!isLocale(locale) || locale === DEFAULT_LOCALE) notFound()
  return rssYaniti(locale)
}

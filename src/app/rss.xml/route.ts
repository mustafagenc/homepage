import { rssYaniti } from '@/lib/rss'

/** Türkçe RSS: /rss.xml (eski sitedeki adres korunur). */
export async function GET() {
  return rssYaniti('tr')
}

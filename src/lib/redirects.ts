/**
 * Eski sitenin (next-intl, `/tr` ve `/en` önekli; sitemap/kanonik öneksiz) adreslerinden yeni adreslere
 * kalıcı (308) yönlendirmeler. `next.config.ts` kullanır; testler tabloyu doğrudan sınar.
 * Sonda `/` olan biçimler Next'in kendi 308'iyle önce `/`'suz hâle gelir, sonra buradan geçer.
 */
export type Yonlendirme = { source: string; destination: string; permanent: true }

const r = (source: string, destination: string): Yonlendirme => ({
  source,
  destination,
  permanent: true,
})

export const ESKI_YONLENDIRMELER: Yonlendirme[] = [
  r('/tr', '/'),
  // Yazılar (eski slug'lar korunur)
  r('/tr/blogs', '/yazilar'),
  r('/en/blogs', '/en/writings'),
  r('/blogs', '/yazilar'),
  r('/tr/blogs/:slug', '/yazilar/:slug'),
  r('/en/blogs/:slug', '/en/writings/:slug'),
  r('/blogs/:slug', '/yazilar/:slug'),
  // Projeler (slug = GitHub repo adı). `/en/projects` yeni sitede de aynı adreste kalır.
  r('/tr/projects', '/projeler'),
  r('/projects', '/projeler'),
  r('/tr/projects/:ad', '/projeler/:ad'),
  r('/projects/:ad', '/projeler/:ad'),
  // İş deneyimi sayfası kaldırıldı
  r('/tr/work', '/'),
  r('/en/work', '/en'),
  r('/work', '/'),
  // İletişim ve görüşme
  r('/tr/contact', '/iletisim'),
  r('/contact', '/iletisim'),
  r('/tr/meet', '/iletisim'),
  r('/en/meet', '/en/contact'),
  r('/meet', '/iletisim'),
  // Aydınlatma metni
  r('/tr/privacy', '/iletisim/aydinlatma'),
  r('/en/privacy', '/en/contact/privacy'),
  r('/privacy', '/iletisim/aydinlatma'),
  // RSS
  r('/tr/rss.xml', '/rss.xml'),
]

/** Tablodan tek bir yolun hedefini bulur (testler için; Next'in desen eşleşmesinin basit karşılığı). */
export function eskiHedef(pathname: string): string | null {
  const yol = pathname.replace(/\/+$/, '') || '/'
  for (const { source, destination } of ESKI_YONLENDIRMELER) {
    const re = new RegExp('^' + source.replace(/:(\w+)/g, '(?<$1>[^/]+)') + '$')
    const m = re.exec(yol)
    if (m) return destination.replace(/:(\w+)/g, (_, k) => m.groups?.[k] ?? '')
  }
  return null
}

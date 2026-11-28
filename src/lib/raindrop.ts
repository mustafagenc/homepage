/** Akış kartına gereken kadar yer imi bilgisi. */
export type YerImi = {
  id: number
  baslik: string
  aciklama: string
  url: string
  alan: string
  kapak: string | null
  tarih: string
}

const apiUrl = () =>
  (process.env.RAINDROP_API_URL || 'https://api.raindrop.io/rest/v1').replace(/\/$/, '')

const alanAdi = (url: string): string => {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return ''
  }
}

/**
 * Bir Raindrop koleksiyonunun son 30 kaydı. Anahtar (`RAINDROP_TOKEN`) yalnızca sunucuda okunur.
 * Başarısız yanıtta hata fırlatır: önbellek son başarılı girdiyi korusun.
 */
export async function fetchYerImleri(koleksiyon: number): Promise<YerImi[]> {
  const res = await fetch(`${apiUrl()}/raindrops/${koleksiyon}?perpage=30&page=0&sort=-created`, {
    headers: { Authorization: `Bearer ${process.env.RAINDROP_TOKEN}` },
    cache: 'no-store',
  })
  if (!res.ok) throw new Error(`Raindrop HTTP ${res.status}`)
  const json = (await res.json()) as { items?: Record<string, unknown>[] }
  return (json.items ?? [])
    .map((it) => {
      const url = typeof it.link === 'string' ? it.link : ''
      return {
        id: Number(it._id),
        baslik: typeof it.title === 'string' ? it.title : url,
        aciklama: typeof it.excerpt === 'string' ? it.excerpt : '',
        url,
        alan: alanAdi(url),
        kapak: typeof it.cover === 'string' && /^https?:\/\//.test(it.cover) ? it.cover : null,
        tarih: typeof it.created === 'string' ? it.created : new Date(0).toISOString(),
      }
    })
    .filter((y) => y.url && Number.isFinite(y.id))
}

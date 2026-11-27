import { fotografPath, type Locale } from '@/i18n/config'
import { uzunTarih } from '@/lib/format'
import { mediaUrl } from '@/lib/media'
import type { Fotograf } from '@/lib/data'
import type { FotografEtiketleri, Media } from '@/payload-types'

import type { GaleriOgesi } from './Galeri'

export const etiketleriOf = (f: Fotograf): FotografEtiketleri[] =>
  (f.etiketler ?? []).filter((e): e is FotografEtiketleri => typeof e === 'object' && e !== null)

/** Galeri ve büyük görünüm için fotoğraf. */
export function galeriOgesi(f: Fotograf, locale: Locale): GaleriOgesi | null {
  const m = f.gorsel && typeof f.gorsel === 'object' ? (f.gorsel as Media) : null
  const src = mediaUrl(m)
  if (!m || !src || !f.slug) return null
  const etiketler = etiketleriOf(f)
  const ad = etiketler.map((e) => e.ad).join(' · ')
  return {
    id: f.id,
    src,
    alt: m.alt ?? f.baslik,
    width: m.width,
    height: m.height,
    baslik: f.baslik,
    alt2: [ad, uzunTarih(f.tarih, locale)].filter(Boolean).join(' · '),
    href: fotografPath(f.slug, locale),
    etiketler: etiketler.map((e) => e.slug ?? String(e.id)),
    etiketAdi: etiketler[0]?.ad ?? '',
  }
}

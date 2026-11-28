import { fotografPath, projePath, yaziPath, type Locale } from '@/i18n/config'
import { alanAdi, fill, gunAy } from '@/lib/format'
import { mediaUrl } from '@/lib/media'
import type { YerImi } from '@/lib/raindrop'
import type { Ui } from '@/lib/ui'
import type { Fotograf, ProjeOzeti, YaziOzeti } from '@/lib/data'
import type { FotografEtiketleri, Media } from '@/payload-types'

/** Akış kartının türü: süzgeç anahtarı da budur. */
export type AkisTur = 'yazi' | 'proje' | 'fotograf' | 'yerimi'

export type AkisOgesi = {
  id: string
  tur: AkisTur
  tarih: string
  href: string
  dis?: boolean
  /** Kartın üst satırı: solda tür (altın), sağda tarih/ek bilgi. */
  ustSol: string
  ustSag: string
  baslik: string
  metin?: string | null
  lang?: string
  gorsel?: { src: string; alt: string; width?: number | null; height?: number | null } | null
  /** Yer imi kapağı yoksa alan adının baş harfi. */
  basHarf?: string
  baglar?: string[]
}

/** Akışta en fazla bu kadar kart; hepsi derlemede üretilir. */
export const AKIS_EN_FAZLA = 48

const gorselOf = (m: unknown) => {
  const media = m && typeof m === 'object' ? (m as Media) : null
  const src = mediaUrl(media)
  return src ? { src, alt: media?.alt ?? '', width: media?.width, height: media?.height } : null
}

/** Yazı, proje, fotoğraf ve yer imlerini tek akışta, yeniden eskiye birleştirir. */
export function akisOgeleri(
  ui: Ui,
  locale: Locale,
  yazilar: YaziOzeti[],
  projeler: ProjeOzeti[],
  fotograflar: Fotograf[],
  yerImleri: YerImi[],
): AkisOgesi[] {
  const ogeler: AkisOgesi[] = [
    ...yazilar.map((y) => ({
      id: `y${y.id}`,
      tur: 'yazi' as const,
      tarih: y.tarih,
      href: yaziPath(y.slug ?? '', locale),
      ustSol: ui.turYazi,
      ustSag: [
        gunAy(y.tarih, locale),
        y.okumaSuresi ? fill(ui.okumaKisa, { n: y.okumaSuresi }) : '',
      ]
        .filter(Boolean)
        .join(' · '),
      baslik: y.baslik,
      metin: y.ozet,
      lang: y.metinDili && y.metinDili !== locale ? y.metinDili : undefined,
    })),
    ...projeler.map((p) => ({
      id: `p${p.id}`,
      tur: 'proje' as const,
      tarih: p.tarih,
      href: projePath(p.slug ?? '', locale),
      ustSol: ui.turProje,
      ustSag: p.anaDil ?? '',
      baslik: p.ad,
      metin: p.kisaAciklama,
      lang: p.metinDili && p.metinDili !== locale ? p.metinDili : undefined,
      gorsel: gorselOf(p.kapak),
      baglar: [p.siteUrl ? `↗ ${alanAdi(p.siteUrl)}` : '', p.githubUrl ? 'GitHub' : ''].filter(
        Boolean,
      ),
    })),
    ...fotograflar.map((f) => {
      const etiketler = (f.etiketler ?? []).filter(
        (e): e is FotografEtiketleri => typeof e === 'object',
      )
      const hat = etiketler.some((e) => e.hatMi)
      return {
        id: `f${f.id}`,
        tur: 'fotograf' as const,
        tarih: f.tarih,
        href: fotografPath(f.slug ?? '', locale),
        ustSol: hat ? `${ui.turFotograf} · ${ui.hat}` : ui.turFotograf,
        ustSag: gunAy(f.tarih, locale),
        baslik: f.baslik,
        metin: f.not,
        gorsel: gorselOf(f.gorsel),
      }
    }),
    ...yerImleri.map((y) => ({
      id: `r${y.id}`,
      tur: 'yerimi' as const,
      tarih: y.tarih,
      href: y.url,
      dis: true,
      ustSol: `${ui.turYerImi} · ${y.alan}`,
      ustSag: gunAy(y.tarih, locale),
      baslik: y.baslik,
      metin: y.aciklama,
      gorsel: y.kapak ? { src: y.kapak, alt: '' } : null,
      basHarf: (y.alan[0] ?? '?').toUpperCase(),
    })),
  ]
  return ogeler
    .filter((o) => o.href && o.tarih)
    .sort((a, b) => b.tarih.localeCompare(a.tarih))
    .slice(0, AKIS_EN_FAZLA)
}

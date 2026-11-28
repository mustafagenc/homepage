import type { Locale } from '@/i18n/config'

const BCP47: Record<Locale, string> = { tr: 'tr-TR', en: 'en-GB' }

/** Şablondaki `{ad}` yer tutucularını doldurur. */
export const fill = (
  tpl: string | null | undefined,
  vars: Record<string, string | number>,
): string =>
  Object.entries(vars).reduce((s, [k, v]) => s.split(`{${k}}`).join(String(v)), tpl ?? '')

const tarihOf = (iso: string | null | undefined): Date | null => {
  if (!iso) return null
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? null : d
}

/** "20 Kasım 2026" */
export function uzunTarih(iso: string | null | undefined, locale: Locale): string {
  const d = tarihOf(iso)
  return d
    ? d.toLocaleDateString(BCP47[locale], {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'Europe/Istanbul',
      })
    : ''
}

/** "20 Kasım" (akış kartı) */
export function gunAy(iso: string | null | undefined, locale: Locale): string {
  const d = tarihOf(iso)
  return d
    ? d.toLocaleDateString(BCP47[locale], {
        day: 'numeric',
        month: 'long',
        timeZone: 'Europe/Istanbul',
      })
    : ''
}

/** "20 Kas" (yazı listesi; CSS büyük harfe çevirir) */
export function kisaTarih(iso: string | null | undefined, locale: Locale): string {
  const d = tarihOf(iso)
  if (!d) return ''
  const gun = d.toLocaleDateString(BCP47[locale], { day: '2-digit', timeZone: 'Europe/Istanbul' })
  const ay = d
    .toLocaleDateString(BCP47[locale], { month: 'short', timeZone: 'Europe/Istanbul' })
    .replace('.', '')
  return `${gun} ${ay}`
}

export function yil(iso: string | null | undefined): number | null {
  const d = tarihOf(iso)
  return d
    ? Number(d.toLocaleDateString('en-GB', { year: 'numeric', timeZone: 'Europe/Istanbul' }))
    : null
}

/** "nitrokit.tr" — bağlantı metni için alan adı (www. olmadan). */
export function alanAdi(url: string | null | undefined): string {
  if (!url) return ''
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

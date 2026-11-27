import { notFound } from 'next/navigation'

import { LOCALES } from '@/i18n/config'

/** Proxy bilinmeyen yolları buraya çevirir: yerleşim içindeki 404 (menü ve alt bilgiyle) çizilir. */
export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }))
}

export default function BulunamadiPage() {
  notFound()
}

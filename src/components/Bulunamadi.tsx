'use client'

import Link from 'next/link'

import { localizedPath } from '@/i18n/config'

import { useUi } from './UiSaglayici'

/** 404: kısa metin ve ana sayfaya bağlantı, baklava ayracıyla. */
export function Bulunamadi() {
  const ui = useUi()
  if (!ui) return null
  return (
    <section className="wrap bulunamadi">
      <div className="gul-ayrac" aria-hidden="true" />
      <h1>{ui.bulunamadiBaslik}</h1>
      {ui.bulunamadiMetin && <p>{ui.bulunamadiMetin}</p>}
      <Link href={localizedPath('home', ui.locale)}>{ui.anaSayfayaDon}</Link>
    </section>
  )
}

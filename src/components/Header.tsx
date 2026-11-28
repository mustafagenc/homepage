'use client'

import Link from 'next/link'
import { useSelectedLayoutSegment } from 'next/navigation'

import { localizedPath, type Locale, type PageKey } from '@/i18n/config'

export type MenuMetinleri = {
  logoEk: string
  anaMenu: string
  navYazilar: string
  navProjeler: string
  navFotograflar: string
  navIletisim: string
}

/**
 * Üst menü. Seçili öğe yerleşimin altındaki ilk iç yol bölümünden okunur (iç yollar her dilde Türkçe
 * klasör adlarıdır: yazilar, projeler…); sunucu ve tarayıcı aynı ağacı gördüğü için uyumsuzluk olmaz.
 * "Yazılar" ve "Fotoğraflar", yayında içerik yokken çizilmez. Ana sayfa menüde yok: logodan dönülür.
 */
export function Header({
  locale,
  m,
  fotografVar,
  yaziVar,
}: {
  locale: Locale
  m: MenuMetinleri
  fotografVar: boolean
  yaziVar: boolean
}) {
  const segment = useSelectedLayoutSegment()
  const ogeler: { key: PageKey; label: string }[] = [
    ...(yaziVar ? [{ key: 'yazilar' as const, label: m.navYazilar }] : []),
    { key: 'projeler', label: m.navProjeler },
    ...(fotografVar ? [{ key: 'fotograflar' as const, label: m.navFotograflar }] : []),
    { key: 'iletisim', label: m.navIletisim },
  ]
  return (
    <header className="ust">
      <div className="wrap bar">
        <Link href={localizedPath('home', locale)} className="logo">
          Mustafa Genç <span>— {m.logoEk}</span>
        </Link>
        <nav className="menu" aria-label={m.anaMenu}>
          {ogeler.map((o) => (
            <Link
              key={o.key}
              href={localizedPath(o.key, locale)}
              aria-current={segment === o.key ? 'page' : undefined}
            >
              {o.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  )
}

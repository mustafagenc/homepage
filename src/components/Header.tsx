'use client'

import Link from 'next/link'
import { usePathname, useSelectedLayoutSegment } from 'next/navigation'
import { useEffect, useState } from 'react'

import { localizedPath, type Locale, type PageKey } from '@/i18n/config'

export type MenuMetinleri = {
  logoEk: string
  anaMenu: string
  kapat: string
  navYazilar: string
  navProjeler: string
  navFotograflar: string
  navIletisim: string
}

/**
 * Üst menü. Seçili öğe yerleşimin altındaki ilk iç yol bölümünden okunur (iç yollar her dilde Türkçe
 * klasör adlarıdır: yazilar, projeler…); sunucu ve tarayıcı aynı ağacı gördüğü için uyumsuzluk olmaz.
 * "Yazılar" ve "Fotoğraflar", yayında içerik yokken çizilmez. Ana sayfa menüde yok: logodan dönülür.
 * 1000px altında menü yerine "Menü" düğmesi çizilir; dokununca tam ekran liste açılır.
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
  const pathname = usePathname()
  const [acik, setAcik] = useState(false)
  const [acikYol, setAcikYol] = useState(pathname)

  // Sayfa değişince (menüden bir bağlantı seçildi) liste kapanır.
  if (acikYol !== pathname) {
    setAcikYol(pathname)
    setAcik(false)
  }

  useEffect(() => {
    if (!acik) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setAcik(false)
    addEventListener('keydown', onKey)
    document.documentElement.classList.add('menu-acik')
    return () => {
      removeEventListener('keydown', onKey)
      document.documentElement.classList.remove('menu-acik')
    }
  }, [acik])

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
        <button
          type="button"
          className="menu-dugme"
          aria-expanded={acik}
          aria-controls="ana-menu"
          onClick={() => setAcik((a) => !a)}
        >
          {acik ? m.kapat : m.anaMenu}
        </button>
        <nav id="ana-menu" className={acik ? 'menu acik' : 'menu'} aria-label={m.anaMenu}>
          {ogeler.map((o) => (
            <Link
              key={o.key}
              href={localizedPath(o.key, locale)}
              aria-current={segment === o.key ? 'page' : undefined}
              onClick={() => setAcik(false)}
            >
              {o.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  )
}

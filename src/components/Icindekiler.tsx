'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * Yapışkan "Bu yazıda" listesi ve okuma ilerleme çubuğu. Aktif başlık kaydırmayla güncellenir.
 * 960px altında CSS ile gizlenir.
 */
export function Icindekiler({
  baslik,
  basliklar,
}: {
  baslik: string
  basliklar: { id: string; text: string }[]
}) {
  const [aktif, setAktif] = useState(basliklar[0]?.id ?? '')
  const cubuk = useRef<HTMLElement>(null)

  useEffect(() => {
    const govde = document.querySelector<HTMLElement>('.yz-govde .govde')
    const onScroll = () => {
      if (govde && cubuk.current) {
        const r = govde.getBoundingClientRect()
        const toplam = r.height - innerHeight * 0.6
        const v = toplam > 0 ? Math.min(1, Math.max(0, -r.top / toplam)) : 0
        cubuk.current.style.transform = `scaleX(${v})`
      }
      let son = basliklar[0]?.id ?? ''
      for (const b of basliklar) {
        const el = document.getElementById(b.id)
        if (el && el.getBoundingClientRect().top < 120) son = b.id
      }
      setAktif(son)
    }
    onScroll()
    addEventListener('scroll', onScroll, { passive: true })
    return () => removeEventListener('scroll', onScroll)
  }, [basliklar])

  return (
    <aside className="icindekiler">
      {basliklar.length > 0 && (
        <nav aria-label={baslik}>
          <div className="yan-bas">{baslik}</div>
          {basliklar.map((b) => (
            <a key={b.id} href={`#${b.id}`} aria-current={aktif === b.id ? 'location' : undefined}>
              {b.text}
            </a>
          ))}
        </nav>
      )}
      <div className="ilerleme" aria-hidden="true">
        <i ref={cubuk} />
      </div>
    </aside>
  )
}

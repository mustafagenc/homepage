'use client'

import { useState } from 'react'

import { optimized } from '@/lib/img'

import { BuyukGorunum, type BuyukOge } from './BuyukGorunum'

/** Proje detayının yan sütunundaki ekran görüntüleri: tıklayınca büyük görünüm. */
export function EkranGoruntuleri({
  ogeler,
  kapat,
  onceki,
  sonraki,
}: {
  ogeler: BuyukOge[]
  kapat: string
  onceki: string
  sonraki: string
}) {
  const [i, setI] = useState<number | null>(null)
  return (
    <>
      <div className="kucukler">
        {ogeler.map((o, n) => (
          <button
            key={o.src}
            type="button"
            className="mini"
            onClick={() => setI(n)}
            aria-label={o.alt || o.baslik}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={optimized(o.src, 384)} alt="" loading="lazy" />
          </button>
        ))}
      </div>
      <BuyukGorunum
        ogeler={ogeler}
        index={i}
        onIndex={setI}
        kapatEtiket={kapat}
        oncekiEtiket={onceki}
        sonrakiEtiket={sonraki}
      />
    </>
  )
}

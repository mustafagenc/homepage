'use client'

import { useState } from 'react'

import { fill } from '@/lib/format'
import { duyarli, optimized } from '@/lib/img'

import { BuyukGorunum, type BuyukOge } from './BuyukGorunum'

export type GaleriOgesi = BuyukOge & { id: number; etiketler: string[]; etiketAdi: string }

type Suzgec = { key: string; label: string }

/**
 * Fotoğraf galerisi: etiket süzgeci, 3 sütunlu masonry (kırpmadan, orijinal oran), büyük görünüm.
 * Süzgeç açıksa büyük görünümde yalnızca o etiketin fotoğrafları arasında gezilir. Her fotoğraf
 * kendi sayfasına bağlıdır: JS yoksa bağlantı o sayfayı açar.
 */
export function Galeri({
  ogeler,
  suzgecler,
  sayac,
  kapat,
  onceki,
  sonraki,
}: {
  ogeler: GaleriOgesi[]
  suzgecler: Suzgec[]
  sayac: string
  kapat: string
  onceki: string
  sonraki: string
}) {
  const [secili, setSecili] = useState('hepsi')
  const [acik, setAcik] = useState<number | null>(null)
  const gorunen = ogeler.filter((o) => secili === 'hepsi' || o.etiketler.includes(secili))

  return (
    <>
      <div className="ust-satir-bar">
        {suzgecler.length > 2 ? (
          <div className="suzgec">
            {suzgecler.map((s) => (
              <button
                key={s.key}
                type="button"
                aria-pressed={secili === s.key}
                onClick={() => setSecili(s.key)}
              >
                {s.label}
              </button>
            ))}
          </div>
        ) : (
          <span />
        )}
        <span className="sayac">{fill(sayac, { n: gorunen.length })}</span>
      </div>

      <div className="galeri">
        {ogeler.map((o) => {
          const sira = gorunen.indexOf(o)
          return (
            <figure key={o.id} className={sira < 0 ? 'ft gizli' : 'ft'}>
              <a
                href={o.href}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
                  e.preventDefault()
                  setAcik(sira)
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  {...duyarli(o.src, '(max-width: 860px) 100vw, 340px', 828)}
                  alt={o.alt}
                  width={o.width ?? undefined}
                  height={o.height ?? undefined}
                  loading="lazy"
                  decoding="async"
                />
                <figcaption>
                  <b>{o.baslik}</b>
                  {o.etiketAdi && <span>{o.etiketAdi}</span>}
                </figcaption>
              </a>
            </figure>
          )
        })}
      </div>

      <BuyukGorunum
        ogeler={gorunen.map((o) => ({ ...o, src: optimized(o.src, 1920) }))}
        index={acik}
        onIndex={setAcik}
        kapatEtiket={kapat}
        oncekiEtiket={onceki}
        sonrakiEtiket={sonraki}
      />
    </>
  )
}

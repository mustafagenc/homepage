'use client'

import Link from 'next/link'
import { useState } from 'react'

import { duyarli } from '@/lib/img'

export type ProjeKarti = {
  id: number
  href: string
  ad: string
  aciklama: string
  anaDil: string
  suzgec: string[]
  lang?: string
  kapak?: { src: string; alt: string; width?: number | null; height?: number | null } | null
  teknolojiler: string[]
  baglar: string[]
}

type Suzgec = { key: string; label: string }

/** Projeler: öne çıkan geniş kart + 3 sütunlu ızgara; süzgeç istemcide. */
export function ProjeListesi({
  oneCikan,
  digerleri,
  suzgecler,
  sayac,
  oneCikanEtiket,
}: {
  oneCikan: ProjeKarti | null
  digerleri: ProjeKarti[]
  suzgecler: Suzgec[]
  sayac: string
  oneCikanEtiket: string
}) {
  const [secili, setSecili] = useState('hepsi')
  const uyar = (p: ProjeKarti) => secili === 'hepsi' || p.suzgec.includes(secili)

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
        <span className="sayac">{sayac}</span>
      </div>

      {oneCikan && (
        <Link href={oneCikan.href} className={`kart pr-one${uyar(oneCikan) ? '' : ' gizli'}`}>
          {oneCikan.kapak && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              className="pr-kapak"
              {...duyarli(oneCikan.kapak.src, '(max-width: 860px) 100vw, 560px', 1200)}
              alt={oneCikan.kapak.alt}
              width={oneCikan.kapak.width ?? undefined}
              height={oneCikan.kapak.height ?? undefined}
            />
          )}
          <div className="pr-bilgi" lang={oneCikan.lang}>
            <div className="etiket">{oneCikanEtiket}</div>
            <h2>{oneCikan.ad}</h2>
            <p>{oneCikan.aciklama}</p>
            {oneCikan.teknolojiler.length > 0 && (
              <div className="tekno">
                {oneCikan.teknolojiler.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </div>
            )}
            {oneCikan.baglar.length > 0 && (
              <div className="baglar">
                {oneCikan.baglar.map((b) => (
                  <span key={b}>{b}</span>
                ))}
              </div>
            )}
          </div>
        </Link>
      )}

      <div className="pr-izgara">
        {digerleri.map((p) => (
          <Link key={p.id} href={p.href} className={`kart pr${uyar(p) ? '' : ' gizli'}`}>
            {p.kapak && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                className="pr-kapak"
                {...duyarli(p.kapak.src, '(max-width: 860px) 100vw, 340px', 828)}
                alt={p.kapak.alt}
                width={p.kapak.width ?? undefined}
                height={p.kapak.height ?? undefined}
                loading="lazy"
              />
            )}
            <div className={p.kapak ? 'pr-ic' : 'pr-ic yalin'} lang={p.lang}>
              <div className="ust-satir">
                <h3>{p.ad}</h3>
                {p.anaDil && <span className="dil">{p.anaDil}</span>}
              </div>
              <p>{p.aciklama}</p>
            </div>
          </Link>
        ))}
      </div>
    </>
  )
}

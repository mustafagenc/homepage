'use client'

import Link from 'next/link'
import { useLayoutEffect, useRef, useState } from 'react'

import { duyarli } from '@/lib/img'

import type { AkisOgesi, AkisTur } from './akisVerisi'

const ADIM = 12

type Suzgec = { key: AkisTur | 'hepsi'; label: string }

/**
 * "Son paylaşımlar": süzgeç istemcide çalışır, bütün kartlar HTML'de hazırdır. Kartlar satır sırasıyla
 * (soldan sağa, yeniden eskiye) dizilir: CSS ızgarasında her kartın satır yüksekliği ölçülüp
 * `grid-row-end` ile ayarlanır (JS'siz de sıra doğru, yalnızca boşluklar kalır).
 */
export function Akis({
  ogeler,
  suzgecler,
  baslik,
  dahaFazla,
}: {
  ogeler: AkisOgesi[]
  suzgecler: Suzgec[]
  baslik: string
  dahaFazla: string
}) {
  const [secili, setSecili] = useState<Suzgec['key']>('hepsi')
  const [adet, setAdet] = useState(ADIM)
  const izgara = useRef<HTMLDivElement>(null)

  const eslesen = ogeler.filter((o) => secili === 'hepsi' || o.tur === secili)
  const gorunen = new Set(eslesen.slice(0, adet).map((o) => o.id))

  useLayoutEffect(() => {
    const el = izgara.current
    if (!el) return
    const yerlestir = () => {
      const tek = getComputedStyle(el).gridTemplateColumns.split(' ').length <= 1
      for (const kart of el.children as HTMLCollectionOf<HTMLElement>) {
        if (tek) {
          kart.style.gridRowEnd = ''
          continue
        }
        const h =
          (kart.firstElementChild as HTMLElement | null)?.getBoundingClientRect().height ?? 0
        // 1px satır + 20px boşluk: kart yüksekliği kadar satır kaplar.
        kart.style.gridRowEnd = `span ${Math.ceil(h + 20)}`
      }
      el.classList.add('hazir')
    }
    yerlestir()
    const ro = new ResizeObserver(yerlestir)
    for (const kart of el.children) if (kart.firstElementChild) ro.observe(kart.firstElementChild)
    return () => ro.disconnect()
  }, [secili, adet])

  return (
    <section className="akis">
      <div className="bolum-baslik">
        <h2>{baslik}</h2>
        {suzgecler.length > 2 && (
          <div className="suzgec">
            {suzgecler.map((s) => (
              <button
                key={s.key}
                type="button"
                aria-pressed={secili === s.key}
                onClick={() => {
                  setSecili(s.key)
                  setAdet(ADIM)
                }}
              >
                {s.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="masonry" ref={izgara}>
        {ogeler.map((o) => (
          <div key={o.id} className={gorunen.has(o.id) ? 'hucre' : 'hucre gizli'}>
            <Kart o={o} />
          </div>
        ))}
      </div>

      {eslesen.length > adet && (
        <div className="daha-sar">
          <button type="button" className="daha" onClick={() => setAdet((n) => n + ADIM)}>
            {dahaFazla}
          </button>
        </div>
      )}
    </section>
  )
}

function Kart({ o }: { o: AkisOgesi }) {
  const ic = (
    <>
      {o.tur === 'yerimi' ? (
        <div className="kapak">
          {o.gorsel ? (
            // Kapaklar farklı alan adlarından gelir: next/image yerine tembel yüklenen düz <img>.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={o.gorsel.src}
              alt=""
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
            />
          ) : (
            <span aria-hidden="true">{o.basHarf}</span>
          )}
        </div>
      ) : (
        o.gorsel && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            className="gorsel"
            {...duyarli(o.gorsel.src, '(max-width: 860px) 100vw, 340px', 828)}
            alt={o.gorsel.alt}
            width={o.gorsel.width ?? undefined}
            height={o.gorsel.height ?? undefined}
            loading="lazy"
            decoding="async"
          />
        )
      )}
      <div className="ic">
        <div className="tur">
          <span className="t">{o.ustSol}</span>
          {o.ustSag && <span>{o.ustSag}</span>}
        </div>
        <h3 lang={o.lang}>
          {o.baslik}
          {o.dis && <span className="dis"> ↗</span>}
        </h3>
        {o.metin && <p lang={o.lang}>{o.metin}</p>}
        {o.baglar && o.baglar.length > 0 && (
          <div className="alt">
            {o.baglar.map((b) => (
              <span key={b}>{b}</span>
            ))}
          </div>
        )}
      </div>
    </>
  )
  const cls = `kart kart-${o.tur}`
  return o.dis ? (
    <a href={o.href} className={cls} target="_blank" rel="noopener noreferrer">
      {ic}
    </a>
  ) : (
    <Link href={o.href} className={cls}>
      {ic}
    </Link>
  )
}

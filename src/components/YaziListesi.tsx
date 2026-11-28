'use client'

import Link from 'next/link'
import { Fragment, useState } from 'react'

import { Ara } from './ikonlar'

export type YaziSatiri = {
  id: number
  href: string
  yil: number
  tarih: string
  baslik: string
  ozet: string
  sure: string
  kategori: 'yazilim' | 'hat'
  lang?: string
  /** Arama için küçük harfli başlık + özet + etiketler. */
  aranan: string
}

type Suzgec = { key: 'hepsi' | 'yazilim' | 'hat'; label: string }

const kucuk = (s: string) => s.toLocaleLowerCase('tr')

/** Yazılar listesi: yıllara göre gruplu; süzgeç ve arama istemcide, bütün satırlar HTML'de hazır. */
export function YaziListesi({
  satirlar,
  suzgecler,
  araYer,
  bos,
}: {
  satirlar: YaziSatiri[]
  suzgecler: Suzgec[]
  araYer: string
  bos: string
}) {
  const [secili, setSecili] = useState<Suzgec['key']>('hepsi')
  const [q, setQ] = useState('')
  const aranan = kucuk(q.trim())
  const uyar = (s: YaziSatiri) =>
    (secili === 'hepsi' || s.kategori === secili) && (!aranan || s.aranan.includes(aranan))
  const gorunen = satirlar.filter(uyar)
  const yillar = [...new Set(gorunen.map((s) => s.yil))]

  return (
    <>
      <div className="yz-ust">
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
        <label className="ara">
          <Ara />
          <span className="sr">{araYer}</span>
          <input
            type="search"
            placeholder={araYer}
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </label>
      </div>

      {yillar.length === 0 && <p className="yz-bos">{bos}</p>}
      {yillar.map((yil, i) => {
        const grup = gorunen.filter((s) => s.yil === yil)
        return (
          <Fragment key={yil}>
            {i > 0 && <div className="gul-ayrac yil-ayrac" aria-hidden="true" />}
            <h2 className="yil">{yil}</h2>
            <div className="yz-grup">
              {grup.map((s) => (
                <Link key={s.id} href={s.href} className="yz">
                  <span className="tarih">{s.tarih}</span>
                  <div lang={s.lang}>
                    <h3>{s.baslik}</h3>
                    <p>{s.ozet}</p>
                  </div>
                  <span className="sure">{s.sure}</span>
                </Link>
              ))}
            </div>
          </Fragment>
        )
      })}
    </>
  )
}

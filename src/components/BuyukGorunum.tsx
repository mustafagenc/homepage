'use client'

import { useCallback, useEffect, useRef } from 'react'

export type BuyukOge = {
  src: string
  alt: string
  width?: number | null
  height?: number | null
  baslik?: string
  alt2?: string
  /** Açıkken adres çubuğuna yazılacak adres (fotoğrafın kendi sayfası). */
  href?: string
}

/**
 * Büyük görünüm: lacivert %96 zemin, ← → düğmeleri ve klavye okları, Esc / ✕ ile kapanır.
 * `href` varsa açılınca adres `history.pushState` ile ona geçer; kapanınca (geri tuşu dahil) geri döner.
 */
export function BuyukGorunum({
  ogeler,
  index,
  onIndex,
  kapatEtiket,
  oncekiEtiket,
  sonrakiEtiket,
}: {
  ogeler: BuyukOge[]
  index: number | null
  onIndex: (i: number | null) => void
  kapatEtiket: string
  oncekiEtiket: string
  sonrakiEtiket: string
}) {
  const acik = index !== null && ogeler[index] !== undefined
  const oge = acik ? ogeler[index!] : null
  const itildi = useRef(false)
  const kapatDugme = useRef<HTMLButtonElement>(null)
  const onceOdak = useRef<Element | null>(null)

  const git = useCallback(
    (d: number) => {
      if (index === null || ogeler.length === 0) return
      onIndex((index + d + ogeler.length) % ogeler.length)
    },
    [index, ogeler.length, onIndex],
  )

  const kapat = useCallback(() => {
    if (itildi.current) {
      itildi.current = false
      history.back() // popstate kapatır
      return
    }
    onIndex(null)
  }, [onIndex])

  // Adres: fotoğrafın sayfası açıkken onun adresi; geri tuşu büyük görünümü kapatır.
  useEffect(() => {
    if (!oge?.href) return
    if (itildi.current) history.replaceState({ buyuk: true }, '', oge.href)
    else {
      history.pushState({ buyuk: true }, '', oge.href)
      itildi.current = true
    }
  }, [oge?.href])

  useEffect(() => {
    const onPop = () => {
      itildi.current = false
      onIndex(null)
    }
    addEventListener('popstate', onPop)
    return () => removeEventListener('popstate', onPop)
  }, [onIndex])

  useEffect(() => {
    if (!acik) return
    onceOdak.current = document.activeElement
    kapatDugme.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') kapat()
      if (e.key === 'ArrowLeft') git(-1)
      if (e.key === 'ArrowRight') git(1)
    }
    addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      ;(onceOdak.current as HTMLElement | null)?.focus?.()
    }
  }, [acik, git, kapat])

  if (!oge) return null
  return (
    <div
      className="lb"
      role="dialog"
      aria-modal="true"
      aria-label={oge.baslik || oge.alt}
      onClick={(e) => e.target === e.currentTarget && kapat()}
    >
      <button
        ref={kapatDugme}
        type="button"
        className="lb-kapat"
        onClick={kapat}
        aria-label={kapatEtiket}
      >
        ✕
      </button>
      {ogeler.length > 1 && (
        <button
          type="button"
          className="lb-ok sol"
          onClick={() => git(-1)}
          aria-label={oncekiEtiket}
        >
          ←
        </button>
      )}
      <figure className="lb-sahne">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={oge.src}
          alt={oge.alt}
          width={oge.width ?? undefined}
          height={oge.height ?? undefined}
        />
        <figcaption className="lb-bilgi">
          <div>
            {oge.baslik && <div className="lb-baslik">{oge.baslik}</div>}
            {oge.alt2 && <span className="lb-alt">{oge.alt2}</span>}
          </div>
          {ogeler.length > 1 && (
            <span className="lb-sira">
              {String(index! + 1).padStart(2, '0')} / {String(ogeler.length).padStart(2, '0')}
            </span>
          )}
        </figcaption>
      </figure>
      {ogeler.length > 1 && (
        <button
          type="button"
          className="lb-ok sag"
          onClick={() => git(1)}
          aria-label={sonrakiEtiket}
        >
          →
        </button>
      )}
    </div>
  )
}

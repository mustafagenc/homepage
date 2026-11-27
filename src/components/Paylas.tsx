'use client'

import { useState } from 'react'

/** Paylaş: X, LinkedIn ve bağlantıyı kopyala. */
export function Paylas({
  url,
  baslik,
  etiket,
  kopyala,
  kopyalandi,
}: {
  url: string
  baslik: string
  etiket: string
  kopyala: string
  kopyalandi: string
}) {
  const [tamam, setTamam] = useState(false)
  const x = `https://x.com/intent/post?text=${encodeURIComponent(baslik)}&url=${encodeURIComponent(url)}`
  const li = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`
  return (
    <div className="paylas">
      <span>{etiket}</span>
      <a href={x} target="_blank" rel="noopener noreferrer">
        X
      </a>
      <a href={li} target="_blank" rel="noopener noreferrer">
        LinkedIn
      </a>
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(url)
            setTamam(true)
            setTimeout(() => setTamam(false), 2000)
          } catch {
            // Pano izni yoksa sessizce geç.
          }
        }}
      >
        <span aria-live="polite">{tamam ? kopyalandi : kopyala}</span>
      </button>
    </div>
  )
}

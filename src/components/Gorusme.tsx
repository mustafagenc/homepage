'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'

// Cal.com gömüsü yalnızca ziyaretçi isteyince yüklenir: sayfanın ilk açılışı hafif kalır.
const Cal = dynamic(() => import('@calcom/embed-react'), { ssr: false })

/** "02 · Görüşme planlayın": Cal.com takvimi, koyu tema ve altın marka rengiyle. */
export function Gorusme({ calLink, ac }: { calLink: string; ac: string }) {
  const [acik, setAcik] = useState(false)

  useEffect(() => {
    if (!acik) return
    let iptal = false
    import('@calcom/embed-react').then(async ({ getCalApi }) => {
      const cal = await getCalApi()
      if (iptal) return
      cal('ui', {
        theme: 'dark',
        cssVarsPerTheme: { dark: { 'cal-brand': '#c9a45c' }, light: { 'cal-brand': '#c9a45c' } },
        layout: 'month_view',
      })
    })
    return () => {
      iptal = true
    }
  }, [acik])

  if (!acik) {
    return (
      <button
        type="button"
        className="dugme takvim-ac"
        onClick={() => setAcik(true)}
        onPointerEnter={() => import('@calcom/embed-react')}
      >
        {ac}
      </button>
    )
  }
  return (
    <div className="takvim">
      <Cal
        calLink={calLink}
        style={{ width: '100%', minHeight: 520, overflow: 'auto' }}
        config={{ theme: 'dark', layout: 'month_view' }}
      />
    </div>
  )
}

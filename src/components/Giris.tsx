import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import { RichText } from '@payloadcms/richtext-lexical/react'

import type { Locale } from '@/i18n/config'
import { mediaUrl } from '@/lib/media'
import { linkConverter } from '@/lib/richtext'
import type { Anasayfa, Media } from '@/payload-types'

type Kart = NonNullable<Anasayfa['bilgiKartlari']>[number]

/**
 * Ana sayfa giriş metni. Adresi `#kart-<anahtar>` olan bağlantı, üzerine gelince (ya da odakta) ilgili
 * bilgi kartını gösterir; tıklanınca kartın adresine gider. Yalnızca CSS, istemciye JS gitmez.
 */
export function GirisMetni({
  data,
  kartlar,
  locale,
}: {
  data: Anasayfa['giris']
  kartlar: Kart[]
  locale: Locale
}) {
  if (!data?.root) return null
  const kart = (anahtar: string, children: React.ReactNode) => {
    const k = kartlar.find((x) => x.anahtar === anahtar)
    if (!k) return <>{children}</>
    const logo = mediaUrl(k.logo && typeof k.logo === 'object' ? (k.logo as Media) : null)
    return (
      <a
        href={k.url || '#'}
        className="kart-bag"
        target={k.url ? '_blank' : undefined}
        rel="noopener noreferrer"
      >
        {children}
        <span className="bilgi-kart" role="tooltip">
          {logo && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logo} alt="" width={40} height={40} loading="lazy" />
          )}
          <span>
            <b>{k.baslik}</b>
            {k.aciklama && <span className="aciklama">{k.aciklama}</span>}
            {k.tarihMetni && <span className="tarih">{k.tarihMetni}</span>}
          </span>
        </span>
      </a>
    )
  }
  const link = linkConverter(locale, kart)
  return (
    <RichText
      data={data as SerializedEditorState}
      disableContainer
      converters={({ defaultConverters }) => ({
        ...defaultConverters,
        paragraph: ({ node, nodesToJSX }) => (
          <p className="metin">{nodesToJSX({ nodes: node.children })}</p>
        ),
        link,
        autolink: link,
      })}
    />
  )
}

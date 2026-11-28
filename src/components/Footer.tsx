'use client'

import { useSelectedLayoutSegments } from 'next/navigation'
import { Fragment } from 'react'

import {
  DIL_COOKIE,
  LOCALES,
  detailPath,
  localizedPath,
  type DetailKey,
  type Locale,
  type PageKey,
} from '@/i18n/config'

import { GitHub, Gul, Instagram, LinkedIn } from './ikonlar'

const DIL_ADI: Record<Locale, string> = { tr: 'Türkçe', en: 'English' }

const DETAY: Record<string, DetailKey> = {
  yazilar: 'yazi',
  projeler: 'proje',
  fotograflar: 'fotograf',
}
const SAYFA: Record<string, PageKey> = {
  yazilar: 'yazilar',
  projeler: 'projeler',
  fotograflar: 'fotograflar',
  iletisim: 'iletisim',
}

/** İç yol bölümlerinden (Türkçe klasör adları) aynı sayfanın başka dildeki adresi. 404'te ana sayfa. */
export function digerDilYolu(segments: string[], l: Locale): string {
  const [a, b] = segments
  if (a && b && DETAY[a]) return detailPath(DETAY[a], b, l)
  if (a === 'iletisim' && b === 'aydinlatma') return localizedPath('aydinlatma', l)
  if (a && !b && SAYFA[a]) return localizedPath(SAYFA[a], l)
  return localizedPath('home', l)
}

/** Dil tercihini bir yıllığına hatırlar (proxy okur). */
function dilYaz(l: Locale) {
  document.cookie = `${DIL_COOKIE}=${l}; Max-Age=31536000; Path=/; SameSite=Lax`
}

export type Sosyal = { github?: string | null; linkedin?: string | null; instagram?: string | null }

/** Alt bilgi: lal gül, Ruq'a imza, telif, dil seçimi (çerez yazar) ve sosyal ikonlar. */
export function Footer({
  locale,
  telif,
  sosyal,
}: {
  locale: Locale
  telif: string
  sosyal: Sosyal
}) {
  const segments = useSelectedLayoutSegments()
  return (
    <footer className="alt-bilgi">
      <div className="wrap">
        <div className="gul">
          <Gul />
        </div>
        <span className="imza" lang="ar" dir="rtl">
          مصطفى
        </span>
        <div>{telif}</div>
        <div className="dil-sec">
          {LOCALES.map((l, i) => (
            <Fragment key={l}>
              {i > 0 && <span aria-hidden="true">·</span>}
              {/* Düz <a>: dil değişince sayfa baştan yüklensin, <html lang> da değişsin. */}
              <a
                href={digerDilYolu(segments, l)}
                lang={l}
                hrefLang={l}
                aria-current={l === locale ? 'true' : undefined}
                onClick={() => dilYaz(l)}
              >
                {DIL_ADI[l]}
              </a>
            </Fragment>
          ))}
        </div>
        {(sosyal.github || sosyal.linkedin || sosyal.instagram) && (
          <div className="sosyal">
            {sosyal.github && (
              <a
                href={sosyal.github}
                target="_blank"
                rel="noopener noreferrer me"
                aria-label="GitHub"
                title="GitHub"
              >
                <GitHub />
              </a>
            )}
            {sosyal.linkedin && (
              <a
                href={sosyal.linkedin}
                target="_blank"
                rel="noopener noreferrer me"
                aria-label="LinkedIn"
                title="LinkedIn"
              >
                <LinkedIn />
              </a>
            )}
            {sosyal.instagram && (
              <a
                href={sosyal.instagram}
                target="_blank"
                rel="noopener noreferrer me"
                aria-label="Instagram"
                title="Instagram"
              >
                <Instagram />
              </a>
            )}
          </div>
        )}
      </div>
    </footer>
  )
}

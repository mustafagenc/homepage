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

const DIL_ADI: Record<Locale, string> = {
  tr: 'Türkçe',
  en: 'English',
}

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

/** Aynı sayfanın başka dildeki adresini oluşturur. */
export function digerDilYolu(segments: string[], l: Locale): string {
  const [a, b] = segments

  if (a && b && DETAY[a]) return detailPath(DETAY[a], b, l)
  if (a === 'iletisim' && b === 'aydinlatma') {
    return localizedPath('aydinlatma', l)
  }
  if (a && !b && SAYFA[a]) return localizedPath(SAYFA[a], l)

  return localizedPath('home', l)
}

/** Dil tercihini bir yıllığına hatırlar. */
function dilYaz(l: Locale) {
  document.cookie = `${DIL_COOKIE}=${l}; Max-Age=31536000; Path=/; SameSite=Lax`
}

export type Sosyal = {
  github?: string | null
  linkedin?: string | null
  instagram?: string | null
}

function AppStore() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      aria-hidden="true"
    >
      <rect
        x="1"
        y="1"
        width="22"
        height="22"
        rx="5"
        strokeWidth="1.8"
      />
      <path
        d="M10.5 5.5 12 8.1m1.5-2.6L8 15m-1 1.8-.9 1.6M13.3 10.4l4.6 8M5 15h8m3 0h3"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}

function GooglePlay() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M3 2.6v18.8L12.4 12ZM4.2 1.5l9.3 9.4 2.9-2.8L5.7 1.9q-.8-.5-1.5-.4ZM4.2 22.5l9.3-9.4 2.9 2.8-10.7 6.2q-.8.5-1.5.4ZM14.6 12l3.2-3.1 3.3 1.9q1.6 1.2 0 2.4l-3.3 1.9Z" />
    </svg>
  )
}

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

          <a
            href="https://apps.apple.com/us/developer/mustafa-genc/id1745509919"
            target="_blank"
            rel="noopener noreferrer me"
            aria-label="App Store"
            title="App Store"
          >
            <AppStore />
          </a>

          <a
            href="https://play.google.com/store/apps/dev?id=5076256850617798638"
            target="_blank"
            rel="noopener noreferrer me"
            aria-label="Google Play"
            title="Google Play"
          >
            <GooglePlay />
          </a>
        </div>
      </div>
    </footer>
  )
}

import { Aref_Ruqaa, Fraunces, Inter, JetBrains_Mono } from 'next/font/google'

/** Başlıklar ve kart başlıkları. Alıntılar için italik. */
export const fraunces = Fraunces({
  subsets: ['latin', 'latin-ext'],
  weight: ['300', '400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-fraunces',
  display: 'swap',
})

/** Gövde metni. */
export const inter = Inter({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600'],
  variable: '--font-inter',
  display: 'swap',
})

/** Menü, tarih, etiket, künye başlıkları, sayaçlar. */
export const mono = JetBrains_Mono({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap',
})

/** Yalnızca alt bilgideki "مصطفى" imzası: önceden yüklenmez. */
export const ruqaa = Aref_Ruqaa({
  subsets: ['arabic'],
  weight: ['400'],
  variable: '--font-ruqaa',
  display: 'swap',
  preload: false,
})

export const fontVars = [fraunces.variable, inter.variable, mono.variable, ruqaa.variable].join(' ')

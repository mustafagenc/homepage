import { describe, expect, it } from 'vitest'

import { digerDilYolu } from '@/components/Footer'
import {
  internalPath,
  localizedPath,
  notFoundLocale,
  prefersEnglish,
  resolvePath,
  samePathIn,
  yaziPath,
} from '@/i18n/config'
import { ESKI_YONLENDIRMELER, eskiHedef } from '@/lib/redirects'

describe('resolvePath', () => {
  it('öneksiz Türkçe ve /en İngilizce sayfaları çözer', () => {
    expect(resolvePath('/')).toEqual({ locale: 'tr', key: 'home' })
    expect(resolvePath('/en')).toEqual({ locale: 'en', key: 'home' })
    expect(resolvePath('/yazilar')).toEqual({ locale: 'tr', key: 'yazilar' })
    expect(resolvePath('/en/writings')).toEqual({ locale: 'en', key: 'yazilar' })
    expect(resolvePath('/iletisim/aydinlatma')).toEqual({ locale: 'tr', key: 'aydinlatma' })
    expect(resolvePath('/en/contact/privacy')).toEqual({ locale: 'en', key: 'aydinlatma' })
    expect(resolvePath('/en/photos')).toEqual({ locale: 'en', key: 'fotograflar' })
  })

  it('detay sayfalarını slug ile çözer', () => {
    expect(resolvePath('/yazilar/bir-yazi')).toEqual({
      locale: 'tr',
      key: 'yazi',
      slug: 'bir-yazi',
    })
    expect(resolvePath('/en/projects/nitrokit')).toEqual({
      locale: 'en',
      key: 'proje',
      slug: 'nitrokit',
    })
    expect(resolvePath('/fotograflar/besmele')).toEqual({
      locale: 'tr',
      key: 'fotograf',
      slug: 'besmele',
    })
  })

  it('/tr önekini kanonik öneksiz adrese yönlendirir', () => {
    expect(resolvePath('/tr')).toEqual({ redirect: '/' })
    expect(resolvePath('/tr/projeler')).toEqual({ redirect: '/projeler' })
    expect(resolvePath('/tr/yazilar/x')).toEqual({ redirect: '/yazilar/x' })
  })

  it('bilinmeyen ve yanlış dildeki yollar 404 (null)', () => {
    expect(resolvePath('/writings')).toBeNull()
    expect(resolvePath('/en/yazilar')).toBeNull()
    expect(resolvePath('/yazilar/Buyuk-Harf')).toBeNull()
    expect(resolvePath('/yazilar/a/b')).toBeNull()
    expect(resolvePath('/bulunamadi')).toBeNull()
  })

  it('iç yolları Türkçe klasör adlarıyla üretir', () => {
    expect(internalPath({ locale: 'en', key: 'home' })).toBe('/en')
    expect(internalPath({ locale: 'en', key: 'aydinlatma' })).toBe('/en/iletisim/aydinlatma')
    expect(internalPath({ locale: 'en', key: 'proje', slug: 'x' })).toBe('/en/projeler/x')
    expect(internalPath({ locale: 'tr', key: 'fotograflar' })).toBe('/tr/fotograflar')
  })

  it('aynı sayfanın diğer dildeki adresi', () => {
    expect(samePathIn({ key: 'yazi', slug: 'x' }, 'en')).toBe('/en/writings/x')
    expect(samePathIn({ key: 'iletisim' }, 'tr')).toBe('/iletisim')
    expect(localizedPath('home', 'tr')).toBe('/')
    expect(yaziPath('a', 'tr')).toBe('/yazilar/a')
  })

  it('404 sayfasının dili önekten', () => {
    expect(notFoundLocale('/en/olmayan')).toBe('en')
    expect(notFoundLocale('/olmayan')).toBe('tr')
  })
})

describe('alt bilgideki dil bağlantısı', () => {
  it('iç yol bölümlerinden diğer dildeki adres', () => {
    expect(digerDilYolu([], 'en')).toBe('/en')
    expect(digerDilYolu(['yazilar'], 'en')).toBe('/en/writings')
    expect(digerDilYolu(['projeler', 'nitrokit'], 'en')).toBe('/en/projects/nitrokit')
    expect(digerDilYolu(['iletisim', 'aydinlatma'], 'en')).toBe('/en/contact/privacy')
    expect(digerDilYolu(['fotograflar', 'besmele'], 'tr')).toBe('/fotograflar/besmele')
    expect(digerDilYolu(['bulunamadi'], 'en')).toBe('/en')
  })
})

describe('dil tercihi (Accept-Language)', () => {
  it('İngilizce Türkçeden öndeyse evet', () => {
    expect(prefersEnglish('en-US,en;q=0.9')).toBe(true)
    expect(prefersEnglish('en-GB,en;q=0.9,tr;q=0.8')).toBe(true)
    expect(prefersEnglish('de-DE,en;q=0.5')).toBe(true)
  })
  it('Türkçe öndeyse, İngilizce yoksa ya da başlık yoksa hayır', () => {
    expect(prefersEnglish('tr-TR,tr;q=0.9,en;q=0.8')).toBe(false)
    expect(prefersEnglish('en;q=0.5,tr;q=0.9')).toBe(false)
    expect(prefersEnglish('de-DE,fr;q=0.9')).toBe(false)
    expect(prefersEnglish('')).toBe(false)
    expect(prefersEnglish(null)).toBe(false)
    expect(prefersEnglish('en;q=0')).toBe(false)
  })
})

describe('eski adreslerden 308', () => {
  it('next-intl önekli eski adresler', () => {
    expect(eskiHedef('/tr')).toBe('/')
    expect(eskiHedef('/tr/blogs')).toBe('/yazilar')
    expect(eskiHedef('/en/blogs')).toBe('/en/writings')
    expect(eskiHedef('/tr/blogs/bir-yazi')).toBe('/yazilar/bir-yazi')
    expect(eskiHedef('/en/blogs/bir-yazi')).toBe('/en/writings/bir-yazi')
    expect(eskiHedef('/tr/projects/nitrokit')).toBe('/projeler/nitrokit')
    expect(eskiHedef('/tr/work')).toBe('/')
    expect(eskiHedef('/en/work')).toBe('/en')
    expect(eskiHedef('/tr/contact')).toBe('/iletisim')
    expect(eskiHedef('/en/meet')).toBe('/en/contact')
    expect(eskiHedef('/tr/privacy')).toBe('/iletisim/aydinlatma')
    expect(eskiHedef('/en/privacy')).toBe('/en/contact/privacy')
    expect(eskiHedef('/tr/rss.xml')).toBe('/rss.xml')
  })

  it('eski sitemap/kanonik öneksiz adresler Türkçeye; sondaki / fark etmez', () => {
    expect(eskiHedef('/blogs/bir-yazi')).toBe('/yazilar/bir-yazi')
    expect(eskiHedef('/blogs/bir-yazi/')).toBe('/yazilar/bir-yazi')
    expect(eskiHedef('/projects/nitrokit')).toBe('/projeler/nitrokit')
    expect(eskiHedef('/work')).toBe('/')
    expect(eskiHedef('/contact')).toBe('/iletisim')
    expect(eskiHedef('/meet')).toBe('/iletisim')
    expect(eskiHedef('/privacy')).toBe('/iletisim/aydinlatma')
  })

  it('yeni sitede aynı kalan adresler yönlenmez', () => {
    expect(eskiHedef('/en/projects')).toBeNull()
    expect(eskiHedef('/en/projects/nitrokit')).toBeNull()
    expect(eskiHedef('/en/contact')).toBeNull()
    expect(eskiHedef('/rss.xml')).toBeNull()
    expect(eskiHedef('/en/rss.xml')).toBeNull()
    expect(eskiHedef('/yazilar')).toBeNull()
  })

  it('her hedef yeni sitede çözülebilen bir adres', () => {
    for (const { destination } of ESKI_YONLENDIRMELER) {
      const ornek = destination.replace(/:(\w+)/g, 'ornek')
      if (ornek.endsWith('rss.xml')) continue
      const r = resolvePath(ornek)
      expect(r && !('redirect' in r), `${destination} çözülemiyor`).toBe(true)
    }
  })
})

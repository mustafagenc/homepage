import { readFileSync } from 'node:fs'
import path from 'node:path'

import { describe, expect, it, vi } from 'vitest'

vi.mock('@/payload.config', () => ({ default: {} }))

import type { DetailKey, PageKey } from '@/i18n/config'
import {
  ALL_PAGES,
  DETAIL_TAGS,
  detailSlugsForChange,
  PAGES_BY_TAG,
  pathsForChange,
  pathsForTags,
  RSS_TAGS,
  SITEMAP_TAGS,
} from '@/lib/cache/revalidate'
import { TAGS_BY_SOURCE, type Tag } from '@/lib/cache/tags'
import * as data from '@/lib/data'

const ROOT = path.join(process.cwd(), 'src/app')
const F = '(frontend)/[locale]'

/** Her sayfanın kaynak dosyası; içindeki `get*` çağrıları taranır (yeni bir getter gözden kaçmasın). */
const SAYFALAR: Record<PageKey | DetailKey, string> = {
  home: `${F}/page.tsx`,
  yazilar: `${F}/yazilar/page.tsx`,
  projeler: `${F}/projeler/page.tsx`,
  fotograflar: `${F}/fotograflar/page.tsx`,
  iletisim: `${F}/iletisim/page.tsx`,
  aydinlatma: `${F}/iletisim/aydinlatma/page.tsx`,
  yazi: `${F}/yazilar/[slug]/page.tsx`,
  proje: `${F}/projeler/[slug]/page.tsx`,
  fotograf: `${F}/fotograflar/[slug]/page.tsx`,
}
/** Her sayfayı saran yerleşim: onun getter'ları da her sayfanın etiketidir. */
const YERLESIM = `${F}/layout.tsx`

type Tagged = { tags: Tag[] }
const getters = data as unknown as Record<string, Tagged | unknown>

function etiketler(...dosyalar: string[]): { tag: Tag; getter: string }[] {
  const src = dosyalar.map((f) => readFileSync(path.join(ROOT, f), 'utf8')).join('\n')
  const adlar = [...new Set(src.match(/\bget[A-Z]\w*(?=\()/g) ?? [])].filter((n) => n in getters)
  return adlar.flatMap((getter) =>
    ((getters[getter] as Tagged).tags ?? []).map((tag) => ({ tag, getter })),
  )
}

describe('sayfaların okuduğu her etiket yenileme haritasında', () => {
  for (const [sayfa, dosya] of Object.entries(SAYFALAR)) {
    it(`${sayfa}`, () => {
      const pairs = etiketler(dosya, YERLESIM)
      expect(pairs.length).toBeGreaterThan(0)
      for (const { tag, getter } of pairs) {
        const kapsar =
          sayfa in DETAIL_TAGS
            ? DETAIL_TAGS[sayfa as DetailKey].includes(tag)
            : PAGES_BY_TAG[tag].includes(sayfa as PageKey)
        expect(
          kapsar,
          `${sayfa} "${tag}" etiketini ${getter}() ile okuyor ama bu etiket ${sayfa} sayfasını ısıtmıyor`,
        ).toBe(true)
      }
    })
  }

  it('sitemap ve RSS', () => {
    for (const { tag, getter } of etiketler('sitemap.ts'))
      expect(
        SITEMAP_TAGS.includes(tag) || PAGES_BY_TAG[tag] === ALL_PAGES,
        `sitemap: ${tag} (${getter})`,
      ).toBe(true)
    const rss = readFileSync(path.join(process.cwd(), 'src/lib/rss.ts'), 'utf8')
    for (const g of rss.match(/\bget[A-Z]\w*(?=\()/g) ?? [])
      for (const tag of (getters[g] as Tagged).tags) expect(RSS_TAGS).toContain(tag)
  })

  it('her kaynak bilinen etiketleri geçersiz kılar', () => {
    for (const tags of Object.values(TAGS_BY_SOURCE))
      for (const t of tags) expect(PAGES_BY_TAG[t]).toBeDefined()
  })
})

describe('pathsForChange', () => {
  it('ui her sayfayı iki dilde ısıtır', () => {
    expect(pathsForTags(['ui'])).toHaveLength(12)
  })

  it('proje adı değişince: Projeler, ana sayfa, proje ve komşuları, sitemap — Yazılar yok', () => {
    const slugs = detailSlugsForChange(
      'projeler',
      ['projeler'],
      { proje: ['a', 'b', 'c', 'd'] },
      { slug: 'b', tarih: '2025', yayinda: true },
      { slug: 'b', tarih: '2025', yayinda: true },
    )
    expect(slugs).toEqual({ proje: ['b', 'b', 'a', 'c'] })
    const yollar = pathsForChange(['projeler'], slugs)
    expect(new Set(yollar)).toEqual(
      new Set([
        '/projeler',
        '/en/projects',
        '/',
        '/en',
        '/sitemap.xml',
        '/projeler/b',
        '/en/projects/b',
        '/projeler/a',
        '/en/projects/a',
        '/projeler/c',
        '/en/projects/c',
      ]),
    )
    expect(yollar).not.toContain('/yazilar')
    expect(yollar).not.toContain('/rss.xml')
  })

  it('projenin tarihi ya da yayını değişince bütün proje detayları', () => {
    const s = detailSlugsForChange(
      'projeler',
      ['projeler'],
      { proje: ['a', 'b', 'c'] },
      { slug: 'b', tarih: '2026' },
      { slug: 'b', tarih: '2025' },
    )
    expect(new Set(s.proje)).toEqual(new Set(['a', 'b', 'c']))
  })

  it('yazı kaydı: yazılar, ana sayfa, RSS, sitemap, bütün yazı ve proje detayları (ilgili yazılar)', () => {
    const s = detailSlugsForChange(
      'yazilar',
      ['yazilar'],
      { yazi: ['y1', 'y2'], proje: ['p1'], fotograf: ['f1'] },
      { slug: 'y1' },
      { slug: 'y1' },
    )
    expect(s.proje).toEqual(['p1'])
    expect(s.fotograf).toBeUndefined()
    const yollar = pathsForChange(['yazilar'], s)
    expect(yollar).toEqual(
      expect.arrayContaining([
        '/yazilar',
        '/en/writings',
        '/rss.xml',
        '/en/rss.xml',
        '/sitemap.xml',
        '/yazilar/y2',
        '/projeler/p1',
      ]),
    )
    expect(yollar).not.toContain('/fotograflar/f1')
  })

  it('fotoğraf kaydı: fotoğraflar, ana sayfa, fotoğraf ve komşuları, sitemap', () => {
    const s = detailSlugsForChange(
      'fotograflar',
      ['fotograflar'],
      { fotograf: ['f1', 'f2', 'f3'] },
      { slug: 'f3', tarih: 'x', yayinda: true },
      { slug: 'f3', tarih: 'x', yayinda: true },
    )
    expect(new Set(s.fotograf)).toEqual(new Set(['f3', 'f2']))
    expect(new Set(pathsForChange(['fotograflar'], s))).toEqual(
      new Set([
        '/fotograflar',
        '/en/photos',
        '/',
        '/en',
        '/sitemap.xml',
        '/fotograflar/f3',
        '/en/photos/f3',
        '/fotograflar/f2',
        '/en/photos/f2',
      ]),
    )
  })

  it('ilk fotoğraf yayınlanınca (fotografVarlik) bütün sayfalar ve detaylar', () => {
    const tags: Tag[] = ['fotograflar', 'fotografVarlik']
    const s = detailSlugsForChange(
      'fotograflar',
      tags,
      { yazi: ['y'], proje: ['p'], fotograf: ['f'] },
      { slug: 'f' },
      null,
    )
    expect(s).toEqual({ yazi: ['y'], proje: ['p'], fotograf: ['f', 'f'] })
    expect(pathsForChange(tags, s)).toEqual(
      expect.arrayContaining(['/iletisim', '/en/contact/privacy', '/yazilar/y', '/en/projects/p']),
    )
  })

  it('ilk yazı yayınlanınca (yaziVarlik) menüdeki "Yazılar" için bütün sayfalar ve detaylar', () => {
    const tags: Tag[] = ['yazilar', 'yaziVarlik']
    const s = detailSlugsForChange(
      'yazilar',
      tags,
      { yazi: ['y'], proje: ['p'], fotograf: ['f'] },
      { slug: 'y' },
      null,
    )
    expect(s.fotograf).toEqual(['f'])
    expect(pathsForChange(tags, s)).toEqual(
      expect.arrayContaining(['/iletisim', '/fotograflar/f', '/en/projects/p', '/yazilar']),
    )
  })

  it('yer imleri yalnızca ana sayfa', () => {
    expect(new Set(pathsForTags(['yerimleri']))).toEqual(new Set(['/', '/en']))
  })
})

import { describe, expect, it } from 'vitest'

import { MIN_FILL_MS, validateContact } from '@/lib/contact'
import { alanAdi, fill, kisaTarih, uzunTarih, yil } from '@/lib/format'
import { readingTime, wordCount } from '@/lib/readingTime'
import { slugify } from '@/lib/slug'
import { emojisiz, temizMarkdown, type GovdeGorseli } from '@/seed/markdown'

const NOW = 1_800_000_000_000
const gecerli = {
  ad: 'Ayşe',
  eposta: 'ayse@example.com',
  konu: 'Hat',
  mesaj: 'Merhaba',
  onay: 'on',
  website: '',
  t: String(NOW - MIN_FILL_MS - 1),
}

describe('validateContact', () => {
  it('geçerli gönderimi kabul eder ve kırpar', () => {
    expect(validateContact({ ...gecerli, ad: '  Ayşe ' }, NOW)).toEqual({
      ok: true,
      data: { ad: 'Ayşe', eposta: 'ayse@example.com', konu: 'Hat', mesaj: 'Merhaba' },
    })
  })
  it('bal küpü ve 3 sn kuralı spam sayılır', () => {
    expect(validateContact({ ...gecerli, website: 'x' }, NOW)).toEqual({
      ok: false,
      reason: 'spam',
    })
    expect(validateContact({ ...gecerli, t: String(NOW - 1000) }, NOW)).toEqual({
      ok: false,
      reason: 'spam',
    })
  })
  it('JS yoksa (t yok) ya da alan eksikse invalid', () => {
    expect(validateContact({ ...gecerli, t: '' }, NOW)).toEqual({ ok: false, reason: 'invalid' })
    expect(validateContact({ ...gecerli, eposta: 'yok' }, NOW)).toEqual({
      ok: false,
      reason: 'invalid',
    })
    expect(validateContact({ ...gecerli, onay: '' }, NOW)).toEqual({ ok: false, reason: 'invalid' })
    expect(validateContact({ ...gecerli, mesaj: '   ' }, NOW)).toEqual({
      ok: false,
      reason: 'invalid',
    })
    expect(validateContact({ ...gecerli, konu: '' }, NOW)).toEqual({ ok: false, reason: 'invalid' })
  })
  it('FormData da kabul eder', () => {
    const fd = new FormData()
    for (const [k, v] of Object.entries(gecerli)) fd.set(k, v)
    expect(validateContact(fd, NOW).ok).toBe(true)
  })
})

describe('slugify', () => {
  it('Türkçe harfleri ve kesme işaretlerini çevirir', () => {
    expect(slugify("Rik'a'ya başlarken")).toBe('rikaya-baslarken')
    expect(slugify('Hat dersleri ve yazılım: sabır üzerine')).toBe(
      'hat-dersleri-ve-yazilim-sabir-uzerine',
    )
    expect(slugify('  İĞÜŞÖÇ  ')).toBe('igusoc')
    expect(slugify('Lâ gâlibe illallah')).toBe('la-galibe-illallah')
  })
})

describe('okuma süresi', () => {
  const doc = (n: number) => ({
    root: {
      type: 'root',
      children: [
        {
          type: 'paragraph',
          children: [{ type: 'text', text: Array(n).fill('kelime').join(' ') }],
        },
      ],
    },
  })
  it('dakikada 200 kelime, en az 1', () => {
    expect(wordCount(doc(450))).toBe(450)
    expect(readingTime(doc(450))).toBe(3)
    expect(readingTime(doc(1))).toBe(1)
    expect(readingTime(null)).toBe(1)
  })
})

describe('biçimler', () => {
  it('şablon ve tarih', () => {
    expect(fill('{n} dk', { n: 6 })).toBe('6 dk')
    expect(uzunTarih('2026-11-20T10:00:00Z', 'tr')).toBe('20 Kasım 2026')
    expect(kisaTarih('2026-11-20T10:00:00Z', 'tr')).toBe('20 Kas')
    expect(yil('2025-12-31T23:30:00Z')).toBe(2026) // İstanbul saatiyle yeni yıl
    expect(alanAdi('https://www.nitrokit.tr/x')).toBe('nitrokit.tr')
  })
})

describe('README temizliği', () => {
  it("rozetleri, HTML'i, emojiyi ve ilk başlığı atar; kod bloklarına dokunmaz", () => {
    const md = [
      '---',
      'title: "x"',
      '---',
      '<div align="center"><img src="a.png"></div>',
      '# 🚀 Nitro',
      '[![CI](https://x/badge.svg)](https://x)',
      '## ✨ Özellikler',
      '- **Hızlı** 🔥',
      '#### Alt',
      '```bash',
      'echo "🚀 <b>"',
      '```',
    ].join('\n')
    const out = temizMarkdown(md)
    expect(out).not.toContain('Nitro')
    expect(out).not.toContain('badge')
    expect(out).not.toContain('<div')
    expect(out).toContain('## Özellikler')
    expect(out).toContain('- **Hızlı**')
    expect(out).toContain('### Alt')
    expect(out).toContain('```shell\necho "🚀 <b>"\n```')
    expect(emojisiz(':currency_exchange: Kurlar 💱')).toBe('Kurlar')
  })

  it('haritada kayıtlı gorseller/*.webp görsellerini yer tutucuya çevirir, diğerlerini atar', () => {
    const kayitliGorseller: GovdeGorseli[] = []
    const gorseller = new Map([['rika-imla-rehberi-v2.webp', 42]])
    const md = [
      '# Başlık',
      '## Bölüm',
      '![İmlâ rehberi ✨](gorseller/rika-imla-rehberi-v2.webp)',
      '![Yabancı](gorseller/yok.webp)',
    ].join('\n')
    const out = temizMarkdown(md, { gorseller, kayitliGorseller })
    expect(out).toContain('GORSELYERTUTUCU0SON')
    expect(out).not.toContain('yok.webp')
    expect(kayitliGorseller).toEqual([
      { dosya: 'rika-imla-rehberi-v2.webp', mediaId: 42, aciklama: 'İmlâ rehberi' },
    ])
  })
})

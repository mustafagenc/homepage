// @vitest-environment node
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { findFotograflar, findProje, findProjeler, findYazi, findYazilar } from '@/lib/data'
import config from '@/payload.config'
import { seed } from '@/seed'

const dbName = () =>
  new URL(process.env.DATABASE_URL ?? 'postgres://x/none').pathname.replace(/^\//, '')
const ctx = { disableRevalidate: true }
let payload: Payload

async function wipe() {
  for (const collection of [
    'yazilar',
    'projeler',
    'fotograflar',
    'fotograf-etiketleri',
    'media',
    'users',
  ] as const) {
    await payload.delete({ collection, where: { id: { exists: true } }, context: ctx })
  }
}

const govde = (t: string) => ({
  root: {
    type: 'root',
    version: 1,
    direction: 'ltr' as const,
    format: '' as const,
    indent: 0,
    children: [
      {
        type: 'paragraph',
        version: 1,
        direction: 'ltr',
        format: '',
        indent: 0,
        textFormat: 0,
        children: [
          { type: 'text', version: 1, text: t, format: 0, detail: 0, mode: 'normal', style: '' },
        ],
      },
    ],
  },
})

describe('içerik modeli (test veritabanı)', () => {
  beforeAll(async () => {
    if (!dbName().endsWith('_test'))
      throw new Error(`"${dbName()}" üzerinde çalışmayı reddediyorum (_test ile bitmeli)`)
    payload = await getPayload({ config })
    await wipe()
    await seed(payload)
    await seed(payload) // tekrar çalıştırınca çift kayıt yok
  }, 300_000)

  afterAll(async () => {
    if (dbName().endsWith('_test') && payload) await wipe()
  }, 60_000)

  it('seed: 9 proje (öne çıkan rika), 19 fotoğraf, 6 fotoğraf etiketi, 1 yönetici', async () => {
    const projeler = await findProjeler(payload, 'tr')
    expect(projeler.map((p) => p.slug).sort()).toEqual([
      'kurlar',
      'mansurney',
      'namazvakti',
      'orbitwake',
      'rika',
      'sitkicoban',
      'sozlerkosku-web-ui',
      'sureyyaalper',
      'zelzeleharitasi',
    ])
    expect(projeler.filter((p) => p.oneCikan).map((p) => p.slug)).toEqual(['rika'])
    expect(projeler.find((p) => p.slug === 'mansurney')?.githubUrl).toBeFalsy()
    expect(projeler.find((p) => p.slug === 'sitkicoban')?.githubUrl).toBeFalsy()
    expect(projeler.find((p) => p.slug === 'sureyyaalper')?.githubUrl).toBeFalsy()
    expect(projeler.find((p) => p.slug === 'rika')?.githubUrl).toBeFalsy()
    expect((await payload.count({ collection: 'fotograf-etiketleri' })).totalDocs).toBe(6)
    expect((await payload.count({ collection: 'fotograflar' })).totalDocs).toBe(19)
    expect((await payload.count({ collection: 'users' })).totalDocs).toBe(1)
    // portre + ENKA logosu + 8 projenin kapak ve ekran görüntüleri (51) + 19 fotoğraf
    expect((await payload.count({ collection: 'media' })).totalDocs).toBe(72)
  })

  it('mobil uygulamalar çok süzgeçli, GitHub bağlantısız ve geliştiriliyor', async () => {
    const nv = await findProje(payload, 'namazvakti', 'tr')
    expect(nv?.suzgec).toEqual(['swift', 'kotlin'])
    expect(nv?.githubUrl).toBeFalsy()
    expect(nv?.durum).toBe('gelistiriliyor')
    expect(nv?.ekranGoruntuleri).toHaveLength(8)
    expect(nv?.kapak).toBeTruthy()

    const rika = await findProje(payload, 'rika', 'tr')
    expect(rika?.suzgec).toEqual(['typescript', 'swift', 'kotlin'])
    expect(rika?.ekranGoruntuleri).toHaveLength(16)
    const inlineUploads =
      rika?.govde?.root.children.filter((n) => (n as { type?: string }).type === 'upload') ?? []
    expect(inlineUploads.length).toBeGreaterThanOrEqual(7)
  })

  it('İngilizce çevirisi olmayan proje Türkçe yereldeki metne düşer', async () => {
    const tr = await findProje(payload, 'kurlar', 'tr')
    const en = await findProje(payload, 'kurlar', 'en')
    expect(en?.ad).toBe(tr?.ad)
    expect(en?.kisaAciklama).toBe(tr?.kisaAciklama)
    expect(en?.tur).toBe('Open source · Library')
    expect(tr?.metinDili).toBe('tr')
    expect(tr?.govde?.root.children.length).toBeGreaterThan(0)
  })

  it('slug başlıktan üretilir, çakışınca -2 eklenir; iki dilde aynıdır', async () => {
    const a = await payload.create({
      collection: 'yazilar',
      locale: 'tr',
      context: ctx,
      data: {
        baslik: "Rik'a'ya başlarken",
        ozet: 'ö',
        govde: govde('bir iki üç') as never,
        kategori: 'hat',
        tarih: '2026-09-22',
        yayinda: true,
      },
    })
    const b = await payload.create({
      collection: 'yazilar',
      locale: 'tr',
      context: ctx,
      data: {
        baslik: "Rik'a'ya başlarken",
        ozet: 'ö',
        kategori: 'hat',
        tarih: '2026-09-23',
        yayinda: false,
      },
    })
    expect(a.slug).toBe('rikaya-baslarken')
    expect(b.slug).toBe('rikaya-baslarken-2')
    expect(a.okumaSuresi).toBe(1)
    // İngilizce başlık girilince slug değişmez.
    const en = await payload.update({
      collection: 'yazilar',
      id: a.id,
      locale: 'en',
      context: ctx,
      data: { baslik: 'Starting Riq’a' },
    })
    expect(en.slug).toBe('rikaya-baslarken')
  })

  it('yalnızca yayındaki yazılar listelenir; İngilizce yerel boşsa Türkçeye düşer', async () => {
    const tr = await findYazilar(payload, 'tr')
    expect(tr.map((y) => y.slug)).toEqual(['rikaya-baslarken'])
    expect(await findYazi(payload, 'rikaya-baslarken-2', 'tr')).toBeNull()
    const en = await findYazi(payload, 'rikaya-baslarken', 'en')
    expect(en?.baslik).toBe('Starting Riq’a')
    expect(en?.ozet).toBe('ö') // çevrilmemiş alan Türkçeye düşer
  })

  it('Türkçe başlık zorunlu, İngilizce değil', async () => {
    await expect(
      payload.create({
        collection: 'yazilar',
        locale: 'tr',
        context: ctx,
        data: { baslik: '', ozet: 'x', kategori: 'yazilim', tarih: '2026-01-01' },
      }),
    ).rejects.toThrow()
  })

  it('yayındaki yazının Türkçe gövdesi boş olamaz', async () => {
    await expect(
      payload.create({
        collection: 'yazilar',
        locale: 'tr',
        context: ctx,
        data: { baslik: 'Boş', ozet: 'x', kategori: 'yazilim', tarih: '2026-01-01', yayinda: true },
      }),
    ).rejects.toThrow()
  })

  it('fotoğrafın görselinin alt metni zorunlu', async () => {
    const m = (await payload.find({ collection: 'media', limit: 1 })).docs[0]
    await payload.update({
      collection: 'media',
      id: m.id,
      locale: 'tr',
      context: ctx,
      data: { alt: '' },
    })
    await expect(
      payload.create({
        collection: 'fotograflar',
        locale: 'tr',
        context: ctx,
        data: { gorsel: m.id, baslik: 'Besmele', tarih: '2026-11-26', yayinda: true },
      }),
    ).rejects.toThrow()
    await payload.update({
      collection: 'media',
      id: m.id,
      locale: 'tr',
      context: ctx,
      data: { alt: 'Besmele' },
    })
    const f = await payload.create({
      collection: 'fotograflar',
      locale: 'tr',
      context: ctx,
      data: { gorsel: m.id, baslik: 'Besmele', tarih: '2026-11-26', yayinda: true },
    })
    expect(f.slug).toBe('besmele')
    expect((await findFotograflar(payload, 'en'))[0]?.baslik).toBe('Besmele')
  })

  it('site ayarlarındaki "yer imlerini yenile" kutusu kaydedilince kendiliğinden kalkar', async () => {
    const s = await payload.updateGlobal({
      slug: 'site-ayarlari',
      data: { yerImleriniYenile: true },
    })
    expect(s.yerImleriniYenile).toBe(false)
  })
})

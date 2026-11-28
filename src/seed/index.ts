import fs from 'node:fs/promises'
import path from 'node:path'
import type { Payload } from 'payload'

import { LOCALES } from '@/i18n/config'

import { mediaDosyasiVar } from './media-var'
import { ANASAYFA, FOTOGRAF_ETIKETLERI, ILETISIM, KART_URL, SOSYAL, UI } from './metinler'
import { seedProjeler } from './projeler'

const ctx = { disableRevalidate: true }

const mediaDir = process.env.MEDIA_DIR || path.resolve(process.cwd(), 'public/media')

/**
 * Bir görseli `media`'ya yükler; aynı dosya adıyla kayıt varsa (ve dosyası duruyorsa) onu döndürür.
 * `alt` iki dilde yazılır.
 */
async function gorsel(
  payload: Payload,
  dosya: string,
  alt: { tr: string; en: string },
): Promise<number> {
  const ad = path.basename(dosya)
  const var_ = await payload.find({
    collection: 'media',
    where: { filename: { equals: ad } },
    limit: 1,
    depth: 0,
  })
  const doc = var_.docs[0]
  if (doc && (await mediaDosyasiVar(doc, mediaDir))) {
    await payload.update({
      collection: 'media',
      id: doc.id,
      data: { alt: alt.tr },
      locale: 'tr',
      context: ctx,
    })
    await payload.update({
      collection: 'media',
      id: doc.id,
      data: { alt: alt.en },
      locale: 'en',
      context: ctx,
    })
    return doc.id
  }
  if (doc) await payload.delete({ collection: 'media', id: doc.id, context: ctx })
  const data = await fs.readFile(dosya)
  const yeni = await payload.create({
    collection: 'media',
    data: { alt: alt.tr },
    file: { data, name: ad, mimetype: 'image/webp', size: data.length },
    locale: 'tr',
    context: ctx,
  })
  await payload.update({
    collection: 'media',
    id: yeni.id,
    data: { alt: alt.en },
    locale: 'en',
    context: ctx,
  })
  return yeni.id
}

async function yonetici(payload: Payload) {
  const email = process.env.SEED_ADMIN_EMAIL
  const password = process.env.SEED_ADMIN_PASSWORD
  if (!email || !password) throw new Error('SEED_ADMIN_EMAIL ve SEED_ADMIN_PASSWORD ayarlı olmalı')
  const var_ = await payload.find({
    collection: 'users',
    where: { email: { equals: email } },
    limit: 1,
  })
  if (var_.docs[0]) return
  await payload.create({ collection: 'users', data: { email, password } })
}

export async function seed(payload: Payload) {
  await yonetici(payload)

  // Arayüz metinleri
  for (const l of LOCALES) {
    await payload.updateGlobal({ slug: 'ui-metinleri', data: UI[l], locale: l, context: ctx })
  }

  // Site ayarları: sosyal bağlantılar ve varsayılanlar (form hedef adresi panelden girilir).
  await payload.updateGlobal({
    slug: 'site-ayarlari',
    data: { sosyal: SOSYAL, calLink: 'mustafagenc/15min', raindropKoleksiyon: 53949043 },
    context: ctx,
  })

  // Ana sayfa: portre ve ENKA/EGEM logoları
  const img = (f: string) => path.resolve(process.cwd(), 'public/images', f)
  const portre = await gorsel(payload, img('mustafa-genc.webp'), {
    tr: 'Mustafa Genç',
    en: 'Mustafa Genç',
  })
  const enka = await gorsel(payload, img('enka.webp'), { tr: 'ENKA logosu', en: 'ENKA logo' })
  const egem = await gorsel(payload, img('egem.webp'), { tr: 'EGEM logosu', en: 'EGEM logo' })
  const logolar = { enka, egem }

  // Dizi satırları dile göre ayrı yazılmaz: yerelleştirilmiş alt alanlar aynı satır kimlikleriyle güncellenir.
  let kartIdleri: (string | null | undefined)[] = []
  for (const l of LOCALES) {
    const a = ANASAYFA[l]
    const sonuc = await payload.updateGlobal({
      slug: 'anasayfa',
      locale: l,
      context: ctx,
      data: {
        selam: a.selam,
        unvan: a.unvan,
        giris: a.giris as never,
        portre,
        meta: { baslik: a.meta.baslik || null, aciklama: a.meta.aciklama },
        bilgiKartlari: (['enka', 'egem'] as const).map((k, i) => ({
          ...(kartIdleri[i] ? { id: kartIdleri[i] } : {}),
          anahtar: k,
          baslik: a.kartlar[k].baslik,
          aciklama: a.kartlar[k].aciklama,
          tarihMetni: a.kartlar[k].tarihMetni,
          logo: logolar[k],
          url: KART_URL[k],
        })),
      },
    })
    kartIdleri = (sonuc.bilgiKartlari ?? []).map((k) => k.id)
  }

  // İletişim
  let konuIdleri: (string | null | undefined)[] = []
  for (const l of LOCALES) {
    const m = ILETISIM[l]
    const sonuc = await payload.updateGlobal({
      slug: 'iletisim',
      locale: l,
      context: ctx,
      data: {
        baslik: m.baslik,
        aciklama: m.aciklama,
        konular: Object.entries(m.konular).map(([anahtar, ad], i) => ({
          ...(konuIdleri[i] ? { id: konuIdleri[i] } : {}),
          anahtar,
          ad,
        })),
        metinler: m.metinler,
        aydinlatmaMetni: m.aydinlatma as never,
      },
    })
    konuIdleri = (sonuc.konular ?? []).map((k) => k.id)
  }

  // Fotoğraf etiketleri (fotoğraf seed edilmez: gerçek fotoğrafları panelden yüklenir).
  for (const e of FOTOGRAF_ETIKETLERI) {
    const var_ = await payload.find({
      collection: 'fotograf-etiketleri',
      where: { slug: { equals: e.slug } },
      limit: 1,
      depth: 0,
    })
    const data = { ad: e.ad.tr, slug: e.slug, sira: e.sira, hatMi: true }
    const doc = var_.docs[0]
      ? await payload.update({
          collection: 'fotograf-etiketleri',
          id: var_.docs[0].id,
          data,
          locale: 'tr',
          context: ctx,
        })
      : await payload.create({
          collection: 'fotograf-etiketleri',
          data,
          locale: 'tr',
          context: ctx,
        })
    await payload.update({
      collection: 'fotograf-etiketleri',
      id: doc.id,
      data: { ad: e.ad.en },
      locale: 'en',
      context: ctx,
    })
  }

  const projeler = await seedProjeler(payload)
  return { projeler }
}

import fs from 'node:fs/promises'
import path from 'node:path'
import { put } from '@vercel/blob'
import type { Payload } from 'payload'

import { LOCALES } from '@/i18n/config'

import { seedFotograflar } from './fotograflar'
import { mediaDosyasiVar } from './media-var'
import { ANASAYFA, FOTOGRAF_ETIKETLERI, ILETISIM, KART_URL, SOSYAL, UI } from './metinler'
import { seedProjeler } from './projeler'

const ctx = { disableRevalidate: true }

const mediaDir = process.env.MEDIA_DIR || path.resolve(process.cwd(), 'public/media')

/** Eksik dosyayı kaydın adıyla geri koyar: Blob açıksa Blob'a, değilse yerel medya klasörüne. */
async function dosyayiGeriYukle(
  doc: { filename?: string | null; prefix?: string | null },
  dosya: string,
) {
  if (!doc.filename) return
  const data = await fs.readFile(dosya)
  const token = process.env.MG_BLOB_READ_WRITE_TOKEN
  if (token) {
    await put(path.posix.join(doc.prefix || '', doc.filename), data, {
      access: 'public',
      token,
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: 'image/webp',
    })
  } else {
    await fs.mkdir(mediaDir, { recursive: true })
    await fs.writeFile(path.join(mediaDir, doc.filename), data)
  }
}

/**
 * Bir görseli `media`'ya yükler; aynı dosya adıyla kayıt varsa (ve dosyası duruyorsa) onu döndürür.
 * `alt` iki dilde yazılır.
 */
export async function gorsel(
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
  if (doc) {
    // Kayıt var ama dosyası yok (ör. Blob sonradan açıldı): dosya kayda dokunmadan aynı adla yeniden yüklenir.
    // Kaydı silip yeniden oluşturmak, silme kancasının aynı adlı yeni Blob dosyasını da silmesiyle yarışıyor;
    // kayda dosyayla güncelleme ise adı "-1" ekiyle değiştiriyor.
    if (!(await mediaDosyasiVar(doc, mediaDir))) await dosyayiGeriYukle(doc, dosya)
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
  if (!(await mediaDosyasiVar(yeni, mediaDir))) await dosyayiGeriYukle(yeni, dosya)
  return yeni.id
}

export async function seedFotografEtiketleri(payload: Payload): Promise<Record<string, number>> {
  const idleri: Record<string, number> = {}
  for (const e of FOTOGRAF_ETIKETLERI) {
    const var_ = await payload.find({
      collection: 'fotograf-etiketleri',
      where: { slug: { equals: e.slug } },
      limit: 1,
      depth: 0,
    })
    const data = { ad: e.ad.tr, slug: e.slug, sira: e.sira, hatMi: e.hatMi }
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
    idleri[e.slug] = doc.id
  }
  return idleri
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

export async function seedAnasayfa(payload: Payload) {
  const img = (f: string) => path.resolve(process.cwd(), 'public/images', f)
  const portre = await gorsel(payload, img('mustafa-genc-portre.webp'), {
    tr: 'Mustafa Genç',
    en: 'Mustafa Genç',
  })
  const enka = await gorsel(payload, img('enka.webp'), { tr: 'ENKA logosu', en: 'ENKA logo' })
  const logolar = { enka }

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
        bilgiKartlari: (['enka'] as const).map((k, i) => ({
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

  await seedAnasayfa(payload)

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

  const etiketIdleri = await seedFotografEtiketleri(payload)
  const yukle = (dosya: string, alt: { tr: string; en: string }) => gorsel(payload, dosya, alt)
  const projeler = await seedProjeler(payload, yukle)
  const fotograflar = await seedFotograflar(payload, yukle, etiketIdleri)
  return { projeler, fotograflar }
}

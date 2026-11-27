import {
  BlockquoteFeature,
  EXPERIMENTAL_TableFeature,
  HeadingFeature,
  LinkFeature,
  UploadFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'
import type { CollectionBeforeChangeHook, CollectionSlug, Field, TextField } from 'payload'

import { readingTime, wordCount } from '@/lib/readingTime'
import { uniqueSlug, yereldenOku } from '@/lib/slug'

import { KodBlogu } from './KodBlogu'

/**
 * Yazı ve proje gövdesi: başlıklar (h2/h3), kod bloğu, alıntı, liste, açıklamalı görsel, bağlantı.
 * Görseller `media`'dan seçilir; açıklama görselin altında çizilir.
 */
export const govdeEditor = lexicalEditor({
  features: ({ defaultFeatures }) => [
    ...defaultFeatures.filter(
      (f) => !['relationship', 'upload', 'heading', 'link', 'blockquote'].includes(f.key),
    ),
    HeadingFeature({ enabledHeadingSizes: ['h2', 'h3'] }),
    BlockquoteFeature(),
    LinkFeature({ enabledCollections: ['yazilar', 'projeler'] }),
    UploadFeature({
      collections: {
        media: { fields: [{ name: 'aciklama', label: 'Açıklama', type: 'text' }] },
      },
    }),
    EXPERIMENTAL_TableFeature(),
    KodBlogu,
  ],
})

/** Adres alanı: boşsa Türkçe başlıktan üretilir; iki dilde aynıdır. */
export const slugAlani = (
  collection: CollectionSlug,
  titleField: 'baslik' | 'ad' = 'baslik',
): TextField => ({
  name: 'slug',
  label: 'Adres (slug)',
  type: 'text',
  unique: true,
  index: true,
  admin: {
    position: 'sidebar',
    description: 'Boş bırakılırsa başlıktan üretilir. İki dilde aynıdır.',
  },
  hooks: { beforeValidate: [uniqueSlug(collection, titleField)] },
})

export const yayindaAlani: Field = {
  name: 'yayinda',
  label: 'Yayında',
  type: 'checkbox',
  defaultValue: false,
  index: true,
  admin: { position: 'sidebar', description: 'Kapalıysa sitede görünmez.' },
}

export const tarihAlani: Field = {
  name: 'tarih',
  label: 'Tarih',
  type: 'date',
  required: true,
  index: true,
  defaultValue: () => new Date().toISOString(),
  admin: {
    position: 'sidebar',
    date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMMM yyyy' },
  },
}

/** Metnin yazıldığı dil: sayfanın dilinden farklıysa içerik `lang` ile işaretlenir. */
export const metinDiliAlani: Field = {
  name: 'metinDili',
  label: 'Metnin dili',
  type: 'select',
  defaultValue: 'tr',
  options: [
    { label: 'Türkçe', value: 'tr' },
    { label: 'İngilizce', value: 'en' },
  ],
  admin: {
    position: 'sidebar',
    description: 'Türkçe alanlara yazılan metnin gerçek dili (ör. İngilizce yazılmış bir yazı).',
  },
}

/** Okuma süresi Türkçe gövdeden hesaplanır (gövde boşsa dokunulmaz). */
export const okumaSuresiHook =
  (collection: CollectionSlug): CollectionBeforeChangeHook =>
  async ({ data, originalDoc, req }) => {
    const isDefaultLocale = !req.locale || req.locale === 'tr'
    let govde = isDefaultLocale ? (data.govde ?? originalDoc?.govde) : undefined
    if (!isDefaultLocale && originalDoc?.id) {
      const doc = (await yereldenOku(req, () =>
        req.payload.findByID({
          collection,
          id: originalDoc.id,
          locale: 'tr',
          depth: 0,
          req,
        }),
      )) as {
        govde?: unknown
      }
      govde = doc.govde
    }
    if (wordCount(govde) > 0) data.okumaSuresi = readingTime(govde)
    return data
  }

/**
 * Türkçe yerelde zorunlu, İngilizcede isteğe bağlı: tek dilli içerik önce Türkçe yerele girilir, İngilizce
 * yalnızca gerçek çeviri varsa doldurulur (boşsa Türkçeye düşer). `required` kullanılmaz: o, İngilizce satırı da
 * veritabanında zorunlu kılardı.
 */
export const trZorunlu = (
  value: unknown,
  { req }: { req: { locale?: string | null } },
): true | string =>
  (req.locale && req.locale !== 'tr') || (typeof value === 'string' && value.trim().length > 0)
    ? true
    : 'Bu alan Türkçe için zorunlu.'

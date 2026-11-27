import type { CollectionConfig, PayloadRequest } from 'payload'

import { adminRead, adminWrite } from '@/lib/access'
import { revalidateHooks } from '@/lib/cache/revalidate'
import { yereldenOku } from '@/lib/slug'

import { slugAlani, tarihAlani, yayindaAlani, trZorunlu } from './ortak'

const hooks = revalidateHooks('fotograflar')

export const Fotograflar: CollectionConfig = {
  slug: 'fotograflar',
  labels: { singular: 'Fotoğraf', plural: 'Fotoğraflar' },
  admin: { useAsTitle: 'baslik', defaultColumns: ['baslik', 'tarih', 'yayinda'] },
  access: { ...adminRead, ...adminWrite },
  defaultSort: '-tarih',
  hooks: { afterChange: [hooks.afterChange], afterDelete: [hooks.afterDelete] },
  fields: [
    {
      name: 'gorsel',
      label: 'Görsel',
      type: 'upload',
      relationTo: 'media',
      required: true,
      // Her fotoğrafın alternatif metni olmalı (erişilebilirlik ve arama motorları).
      validate: async (value: unknown, { req }: { req: PayloadRequest }) => {
        if (!value) return 'Görsel seçin.'
        const id =
          typeof value === 'object' && value && 'id' in value ? (value as { id: number }).id : value
        try {
          const m = await yereldenOku(req, () =>
            req.payload.findByID({
              collection: 'media',
              id: id as number,
              locale: 'tr',
              depth: 0,
              req,
            }),
          )
          return m?.alt?.trim()
            ? true
            : 'Seçilen görselin alternatif metni (alt) boş. Önce görselde doldurun.'
        } catch {
          return 'Görsel bulunamadı.'
        }
      },
    },
    { name: 'baslik', label: 'Başlık', type: 'text', localized: true, validate: trZorunlu },
    slugAlani('fotograflar'),
    {
      name: 'etiketler',
      label: 'Etiketler',
      type: 'relationship',
      relationTo: 'fotograf-etiketleri',
      hasMany: true,
    },
    { name: 'not', label: 'Not', type: 'textarea', localized: true },
    tarihAlani,
    yayindaAlani,
  ],
}

import type { CollectionConfig } from 'payload'

import { adminRead, adminWrite } from '@/lib/access'
import { revalidateHooks } from '@/lib/cache/revalidate'
import { wordCount } from '@/lib/readingTime'

import {
  govdeEditor,
  metinDiliAlani,
  okumaSuresiHook,
  slugAlani,
  tarihAlani,
  yayindaAlani,
  trZorunlu,
} from './ortak'

const hooks = revalidateHooks('yazilar')

export const Yazilar: CollectionConfig = {
  slug: 'yazilar',
  labels: { singular: 'Yazı', plural: 'Yazılar' },
  admin: { useAsTitle: 'baslik', defaultColumns: ['baslik', 'kategori', 'tarih', 'yayinda'] },
  access: { ...adminRead, ...adminWrite },
  defaultSort: '-tarih',
  hooks: {
    beforeChange: [okumaSuresiHook('yazilar')],
    afterChange: [hooks.afterChange],
    afterDelete: [hooks.afterDelete],
  },
  fields: [
    { name: 'baslik', label: 'Başlık', type: 'text', localized: true, validate: trZorunlu },
    slugAlani('yazilar'),
    {
      name: 'ozet',
      label: 'Özet',
      type: 'textarea',
      localized: true,
      validate: trZorunlu,
      admin: { description: 'Liste satırında ve arama motoru açıklamasında görünür.' },
    },
    {
      name: 'govde',
      label: 'Gövde',
      type: 'richText',
      localized: true,
      editor: govdeEditor,
      validate: (value, { siblingData, req }) => {
        const isDefaultLocale = !req.locale || req.locale === 'tr'
        if (
          (siblingData as { yayinda?: boolean } | undefined)?.yayinda &&
          isDefaultLocale &&
          wordCount(value) === 0
        ) {
          return 'Yayındaki yazının gövdesi boş olamaz.'
        }
        return true
      },
    },
    {
      name: 'kategori',
      label: 'Kategori',
      type: 'select',
      required: true,
      defaultValue: 'yazilim',
      options: [
        { label: 'Yazılım', value: 'yazilim' },
        { label: 'Hat', value: 'hat' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'etiketler',
      label: 'Etiketler',
      type: 'text',
      hasMany: true,
      admin: { description: 'Yazının sonunda gösterilir.' },
    },
    tarihAlani,
    {
      name: 'okumaSuresi',
      label: 'Okuma süresi (dk)',
      type: 'number',
      min: 1,
      admin: {
        position: 'sidebar',
        readOnly: true,
        description: 'Türkçe gövdeden hesaplanır (dakikada 200 kelime).',
      },
    },
    metinDiliAlani,
    {
      name: 'kapak',
      label: 'Paylaşım görseli',
      type: 'upload',
      relationTo: 'media',
      admin: {
        description:
          'Yalnızca paylaşım önizlemesinde (Open Graph) kullanılır, listede gösterilmez.',
      },
    },
    yayindaAlani,
  ],
}

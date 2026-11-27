import type { CollectionConfig } from 'payload'

import { adminRead, adminWrite } from '@/lib/access'
import { revalidateHooks } from '@/lib/cache/revalidate'

import { trZorunlu } from './ortak'
import { uniqueSlug } from '@/lib/slug'

const hooks = revalidateHooks('fotograf-etiketleri')

export const FotografEtiketleri: CollectionConfig = {
  slug: 'fotograf-etiketleri',
  labels: { singular: 'Fotoğraf etiketi', plural: 'Fotoğraf etiketleri' },
  admin: { useAsTitle: 'ad', defaultColumns: ['ad', 'sira', 'hatMi'] },
  access: { ...adminRead, ...adminWrite },
  defaultSort: 'sira',
  hooks: { afterChange: [hooks.afterChange], afterDelete: [hooks.afterDelete] },
  fields: [
    { name: 'ad', label: 'Ad', type: 'text', localized: true, validate: trZorunlu },
    {
      name: 'slug',
      label: 'Adres (slug)',
      type: 'text',
      unique: true,
      index: true,
      admin: { position: 'sidebar' },
      hooks: { beforeValidate: [uniqueSlug('fotograf-etiketleri', 'ad')] },
    },
    {
      name: 'sira',
      label: 'Sıra',
      type: 'number',
      defaultValue: 0,
      admin: { position: 'sidebar' },
    },
    {
      name: 'hatMi',
      label: 'Hat etiketi',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description: 'İşaretliyse akış kartında "Fotoğraf · Hat" yazar.',
      },
    },
  ],
}

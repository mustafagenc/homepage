import type { CollectionConfig } from 'payload'

import { adminRead, adminWrite } from '@/lib/access'
import { revalidateHooks } from '@/lib/cache/revalidate'

import {
  govdeEditor,
  metinDiliAlani,
  slugAlani,
  tarihAlani,
  yayindaAlani,
  trZorunlu,
} from './ortak'

const hooks = revalidateHooks('projeler')

const url = (name: string, label: string) => ({
  name,
  label,
  type: 'text' as const,
  validate: (v: unknown) =>
    !v ||
    (typeof v === 'string' && /^https?:\/\/\S+$/.test(v)) ||
    'http(s):// ile başlayan bir adres girin',
})

export const Projeler: CollectionConfig = {
  slug: 'projeler',
  labels: { singular: 'Proje', plural: 'Projeler' },
  admin: { useAsTitle: 'ad', defaultColumns: ['ad', 'anaDil', 'durum', 'tarih', 'yayinda'] },
  access: { ...adminRead, ...adminWrite },
  defaultSort: '-tarih',
  hooks: { afterChange: [hooks.afterChange], afterDelete: [hooks.afterDelete] },
  fields: [
    { name: 'ad', label: 'Ad', type: 'text', localized: true, validate: trZorunlu },
    {
      ...slugAlani('projeler', 'ad'),
      admin: {
        position: 'sidebar',
        description: 'Eski adreslerle uyum için GitHub repo adı (ör. nitrokit).',
      },
    },
    {
      name: 'kisaAciklama',
      label: 'Kısa açıklama',
      type: 'textarea',
      localized: true,
      validate: trZorunlu,
    },
    { name: 'govde', label: 'Gövde', type: 'richText', localized: true, editor: govdeEditor },
    {
      type: 'row',
      fields: [
        {
          name: 'anaDil',
          label: 'Ana dil',
          type: 'text',
          admin: { description: 'Kartta görünür (ör. Rust, C# · WPF, API).' },
        },
        {
          name: 'suzgec',
          label: 'Süzgeç',
          type: 'select',
          hasMany: true,
          required: true,
          defaultValue: ['typescript'],
          options: [
            { label: 'TypeScript', value: 'typescript' },
            { label: 'C# · .NET', value: 'csharp' },
            { label: 'Rust', value: 'rust' },
            { label: 'Swift', value: 'swift' },
            { label: 'Kotlin', value: 'kotlin' },
            { label: 'React Native', value: 'react-native' },
            { label: 'Flutter', value: 'flutter' },
            { label: 'Diğer', value: 'diger' },
          ],
          admin: { description: 'Birden çok seçilebilir (ör. Swift + Kotlin).' },
        },
      ],
    },
    { name: 'teknolojiler', label: 'Teknolojiler', type: 'text', hasMany: true },
    {
      name: 'tur',
      label: 'Tür',
      type: 'text',
      localized: true,
      admin: { description: 'ör. Açık kaynak · Başlangıç kiti' },
    },
    {
      name: 'durum',
      label: 'Durum',
      type: 'select',
      required: true,
      defaultValue: 'gelistiriliyor',
      options: [
        { label: 'Geliştiriliyor', value: 'gelistiriliyor' },
        { label: 'Tamamlandı', value: 'tamamlandi' },
        { label: 'Arşiv', value: 'arsiv' },
      ],
      admin: { position: 'sidebar' },
    },
    { type: 'row', fields: [url('siteUrl', 'Site adresi'), url('githubUrl', 'GitHub adresi')] },
    { name: 'kapak', label: 'Kapak', type: 'upload', relationTo: 'media' },
    {
      name: 'ekranGoruntuleri',
      label: 'Ekran görüntüleri',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
    },
    {
      name: 'ilgiliYazilar',
      label: 'İlgili yazılar',
      type: 'relationship',
      relationTo: 'yazilar',
      hasMany: true,
    },
    {
      name: 'oneCikan',
      label: 'Öne çıkan',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description: 'Listenin en üstünde geniş kart. Birden çoksa en yenisi.',
      },
    },
    tarihAlani,
    metinDiliAlani,
    yayindaAlani,
  ],
}

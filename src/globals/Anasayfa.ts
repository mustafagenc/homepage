import { LinkFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import type { GlobalConfig } from 'payload'

import { adminRead, adminWrite } from '@/lib/access'
import { revalidateHooks } from '@/lib/cache/revalidate'

const hooks = revalidateHooks('anasayfa')

/** Giriş metni: yalnızca paragraf, kalın/italik ve bağlantı. */
const girisEditor = lexicalEditor({
  features: ({ defaultFeatures }) => [
    ...defaultFeatures.filter((f) => ['paragraph', 'bold', 'italic', 'inlineCode'].includes(f.key)),
    LinkFeature({ enabledCollections: [] }),
  ],
})

export const Anasayfa: GlobalConfig = {
  slug: 'anasayfa',
  label: 'Ana sayfa',
  access: { read: adminRead.read, update: adminWrite.update },
  hooks: { afterChange: [hooks.afterChange] },
  fields: [
    { name: 'selam', label: 'Başlık', type: 'text', required: true, localized: true },
    { name: 'unvan', label: 'Alt başlık', type: 'text', localized: true },
    {
      name: 'giris',
      label: 'Giriş metni',
      type: 'richText',
      localized: true,
      editor: girisEditor,
      admin: {
        description:
          'Bağlantı adresi "#kart-enka" gibi "#kart-<anahtar>" ise üzerine gelince aşağıdaki bilgi kartı açılır.',
      },
    },
    { name: 'portre', label: 'Portre', type: 'upload', relationTo: 'media' },
    {
      name: 'bilgiKartlari',
      label: 'Bilgi kartları',
      type: 'array',
      fields: [
        {
          name: 'anahtar',
          label: 'Anahtar',
          type: 'text',
          required: true,
          admin: { description: 'ör. enka, egem' },
        },
        { name: 'baslik', label: 'Başlık', type: 'text', required: true, localized: true },
        { name: 'aciklama', label: 'Açıklama', type: 'textarea', localized: true },
        { name: 'tarihMetni', label: 'Tarih metni', type: 'text', localized: true },
        { name: 'logo', label: 'Logo', type: 'upload', relationTo: 'media' },
        { name: 'url', label: 'Adres', type: 'text' },
      ],
    },
    {
      name: 'meta',
      label: 'Arama motoru',
      type: 'group',
      fields: [
        { name: 'baslik', label: 'Başlık', type: 'text', localized: true },
        { name: 'aciklama', label: 'Açıklama', type: 'textarea', localized: true },
      ],
    },
  ],
}

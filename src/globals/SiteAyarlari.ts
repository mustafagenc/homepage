import type { GlobalConfig } from 'payload'

import { adminRead, adminWrite } from '@/lib/access'
import { revalidateHooks, yerImleriniYenile } from '@/lib/cache/revalidate'

const hooks = revalidateHooks('site-ayarlari')

export const SiteAyarlari: GlobalConfig = {
  slug: 'site-ayarlari',
  label: 'Site ayarları',
  access: { read: adminRead.read, update: adminWrite.update },
  hooks: {
    // "Yer imlerini şimdi yenile" bir kez çalışır: kutu kaydedilirken kendiliğinden kalkar.
    beforeChange: [
      ({ data, context }) => {
        if (data.yerImleriniYenile) {
          context.yerImleriniYenile = true
          data.yerImleriniYenile = false
        }
        return data
      },
    ],
    afterChange: [
      hooks.afterChange,
      ({ doc, context }) => {
        if (context.yerImleriniYenile) yerImleriniYenile()
        return doc
      },
    ],
  },
  fields: [
    {
      name: 'sosyal',
      label: 'Sosyal bağlantılar',
      type: 'group',
      admin: { description: 'Alt bilgideki ikonlar yalnızca dolu olanlar için çizilir.' },
      fields: [
        { name: 'github', label: 'GitHub', type: 'text' },
        { name: 'linkedin', label: 'LinkedIn', type: 'text' },
        { name: 'instagram', label: 'Instagram', type: 'text' },
      ],
    },
    {
      name: 'formHedefEposta',
      label: 'İletişim formu hedef e-postası',
      type: 'email',
      admin: { description: 'Form mesajları bu adrese gider. Sitede gösterilmez.' },
    },
    {
      name: 'calLink',
      label: 'Cal.com bağlantısı',
      type: 'text',
      defaultValue: 'mustafagenc/15min',
      admin: { description: 'kullanici/etkinlik biçiminde (ör. mustafagenc/15min).' },
    },
    {
      name: 'raindropKoleksiyon',
      label: 'Raindrop koleksiyon numarası',
      type: 'number',
      defaultValue: 53949043,
    },
    {
      name: 'yerImleriniYenile',
      label: 'Kaydedince yer imlerini şimdi yenile',
      type: 'checkbox',
      defaultValue: false,
      admin: { description: 'Yer imleri 6 saatte bir kendiliğinden yenilenir; bu kutu beklemeden yeniler.' },
    },
  ],
}

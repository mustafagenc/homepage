import { HeadingFeature, LinkFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import type { GlobalConfig } from 'payload'

import { adminRead, adminWrite } from '@/lib/access'
import { revalidateHooks } from '@/lib/cache/revalidate'

const hooks = revalidateHooks('iletisim')

/** Aydınlatma metni: varsayılan araçlar, h2/h3 başlık ve düz bağlantı. */
const aydinlatmaEditor = lexicalEditor({
  features: ({ defaultFeatures }) => [
    ...defaultFeatures.filter(
      (f) => !['relationship', 'upload', 'heading', 'link'].includes(f.key),
    ),
    HeadingFeature({ enabledHeadingSizes: ['h2', 'h3'] }),
    LinkFeature({ enabledCollections: [] }),
  ],
})

/** Formun arayüz metinleri. Anahtar eklemek için buraya satır ekleyin ve seed'e iki dilde metnini yazın. */
const LABELS = {
  formBaslik: 'Form: başlık',
  formAd: 'Form: Ad',
  formAdYer: 'Form: ad yer tutucusu',
  formEposta: 'Form: E-posta',
  formEpostaYer: 'Form: e-posta yer tutucusu',
  formKonu: 'Form: Konu',
  formMesaj: 'Form: Mesaj',
  formMesajYer: 'Form: mesaj yer tutucusu',
  formOnayBaglanti: 'Form: onay kutusundaki bağlantı ("Aydınlatma metnini")',
  formOnayMetin: 'Form: onay kutusu metni (bağlantıdan sonra)',
  formGonder: 'Form: Gönder',
  formGonderiliyor: 'Form: Gönderiliyor',
  formIpucu: 'Form: düğme yanındaki ipucu (boşsa çizilmez)',
  formBasariBaslik: 'Form: başarı başlığı',
  formBasariMetin: 'Form: başarı metni',
  formAdHata: 'Form: ad hatası',
  formEpostaHata: 'Form: e-posta hatası',
  formKonuHata: 'Form: konu hatası',
  formMesajHata: 'Form: mesaj hatası',
  formOnayHata: 'Form: onay hatası',
  formHata: 'Form: gönderim hatası',
  formKullanilamaz: 'Form: gönderim kapalı',
  gorusmeBaslik: 'Görüşme: başlık',
  gorusmeAciklama: 'Görüşme: açıklama',
  gorusmeAc: 'Görüşme: takvimi açma düğmesi',
  aydinlatmaBaslik: 'Aydınlatma sayfası: başlık',
  iletisimeDon: 'Aydınlatma sayfası: ← İletişim',
} as const

export type IletisimMetinKey = keyof typeof LABELS
export const ILETISIM_METIN_KEYS = Object.keys(LABELS) as readonly IletisimMetinKey[]

/** İletişim sayfası. Form mesajları kaydedilmez; `site-ayarlari.formHedefEposta` adresine e-posta olarak gider. */
export const Iletisim: GlobalConfig = {
  slug: 'iletisim',
  label: 'İletişim',
  access: { read: adminRead.read, update: adminWrite.update },
  hooks: { afterChange: [hooks.afterChange] },
  fields: [
    { name: 'baslik', label: 'Sayfa başlığı', type: 'text', required: true, localized: true },
    { name: 'aciklama', label: 'Sayfa açıklaması', type: 'textarea', localized: true },
    {
      name: 'konular',
      label: 'Form konuları',
      type: 'array',
      fields: [
        { name: 'ad', label: 'Konu', type: 'text', required: true, localized: true },
        {
          name: 'anahtar',
          label: 'Anahtar',
          type: 'text',
          required: true,
          admin: { description: 'İki dilde aynı (ör. proje, hat).' },
        },
      ],
    },
    {
      name: 'metinler',
      label: 'Arayüz metinleri',
      type: 'group',
      fields: ILETISIM_METIN_KEYS.map((k) => ({
        name: k,
        label: LABELS[k],
        type: 'text' as const,
        localized: true,
      })),
    },
    {
      name: 'aydinlatmaMetni',
      label: 'Aydınlatma metni',
      type: 'richText',
      localized: true,
      editor: aydinlatmaEditor,
    },
  ],
}

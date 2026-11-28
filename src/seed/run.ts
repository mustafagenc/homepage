import { getPayload } from 'payload'

import { LOCALES } from '@/i18n/config'
import config from '@/payload.config'

import { seedFotograflar } from './fotograflar'
import { gorsel, seed, seedAnasayfa, seedFotografEtiketleri } from './index'
import { ILETISIM, UI } from './metinler'
import { seedProjeler } from './projeler'
import { uzakVeritabaniniReddet } from './uzak-koruma'

// Veritabanına bağlanmadan önce: canlıya yanlışlıkla seed atılmasın.
const ret = uzakVeritabaniniReddet()
if (ret) {
  console.error(ret)
  process.exit(1)
}

const payload = await getPayload({ config })
const yukle = (d: string, alt: { tr: string; en: string }) => gorsel(payload, d, alt)

// SEED_PROJELER=slug1,slug2: yalnızca bu projeler (ve görselleri) yazılır; metinlere/global'lere dokunulmaz.
const yalnizProjeler = process.env.SEED_PROJELER?.split(',')
  .map((s) => s.trim())
  .filter(Boolean)

// SEED_FOTOGRAFLAR=hepsi veya slug1,slug2: yalnızca fotoğraf etiketleri, fotoğraflar ve galeri alt başlığı güncellenir.
const yalnizFotograflar = process.env.SEED_FOTOGRAFLAR?.split(',')
  .map((s) => s.trim())
  .filter(Boolean)

// SEED_ANASAYFA=evet: yalnızca ana sayfa global'ini (giriş metni, portre, bilgi kartları) günceller.
const yalnizAnasayfa = process.env.SEED_ANASAYFA === 'evet'

// SEED_AYDINLATMA=evet: yalnızca iletişim global'indeki aydınlatma metnini (iki dilde) günceller.
const yalnizAydinlatma = process.env.SEED_AYDINLATMA === 'evet'

if (yalnizAydinlatma) {
  for (const l of LOCALES) {
    await payload.updateGlobal({
      slug: 'iletisim',
      locale: l,
      data: { aydinlatmaMetni: ILETISIM[l].aydinlatma as never },
      context: { disableRevalidate: true },
    })
  }
  console.log('seed tamam (yalnızca aydınlatma metni)')
} else if (yalnizAnasayfa) {
  await seedAnasayfa(payload)
  console.log('seed tamam (yalnızca ana sayfa)')
} else if (yalnizProjeler?.length) {
  const n = await seedProjeler(payload, yukle, yalnizProjeler)
  console.log(`seed tamam (yalnızca projeler): ${n}/${yalnizProjeler.length} proje`)
} else if (yalnizFotograflar?.length) {
  const etiketIdleri = await seedFotografEtiketleri(payload)
  const filtre = yalnizFotograflar.includes('hepsi') ? undefined : yalnizFotograflar
  const n = await seedFotograflar(payload, yukle, etiketIdleri, filtre)
  for (const l of LOCALES) {
    await payload.updateGlobal({
      slug: 'ui-metinleri',
      locale: l,
      data: { fotograflarAciklama: UI[l].fotograflarAciklama },
      context: { disableRevalidate: true },
    })
  }
  console.log(`seed tamam (yalnızca fotoğraflar): ${n} fotoğraf`)
} else {
  const result = await seed(payload)
  console.log(`seed tamam: ${result.projeler} proje, ${result.fotograflar} fotoğraf`)
}
await payload.destroy?.()
process.exit(0)

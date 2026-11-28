import { getPayload } from 'payload'

import config from '@/payload.config'

import { gorsel, seed } from './index'
import { seedProjeler } from './projeler'
import { uzakVeritabaniniReddet } from './uzak-koruma'

// Veritabanına bağlanmadan önce: canlıya yanlışlıkla seed atılmasın.
const ret = uzakVeritabaniniReddet()
if (ret) {
  console.error(ret)
  process.exit(1)
}

const payload = await getPayload({ config })
// SEED_PROJELER=slug1,slug2: yalnızca bu projeler (ve görselleri) yazılır; metinlere/global'lere dokunulmaz.
const yalniz = process.env.SEED_PROJELER?.split(',')
  .map((s) => s.trim())
  .filter(Boolean)
if (yalniz?.length) {
  const n = await seedProjeler(payload, (d, alt) => gorsel(payload, d, alt), yalniz)
  console.log(`seed tamam (yalnızca projeler): ${n}/${yalniz.length} proje`)
} else {
  const result = await seed(payload)
  console.log(`seed tamam: ${result.projeler} proje`)
}
await payload.destroy?.()
process.exit(0)

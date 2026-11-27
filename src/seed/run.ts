import { getPayload } from 'payload'

import config from '@/payload.config'

import { seed } from './index'
import { uzakVeritabaniniReddet } from './uzak-koruma'

// Veritabanına bağlanmadan önce: canlıya yanlışlıkla seed atılmasın.
const ret = uzakVeritabaniniReddet()
if (ret) {
  console.error(ret)
  process.exit(1)
}

const payload = await getPayload({ config })
const result = await seed(payload)
console.log(`seed tamam: ${result.projeler} proje`)
await payload.destroy?.()
process.exit(0)

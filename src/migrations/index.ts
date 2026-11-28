import * as migration_20261128_003858_ilk from './20261128_003858_ilk'
import * as migration_20261128_024227_projeler_suzgec_coklu from './20261128_024227_projeler_suzgec_coklu'

export const migrations = [
  {
    up: migration_20261128_003858_ilk.up,
    down: migration_20261128_003858_ilk.down,
    name: '20261128_003858_ilk',
  },
  {
    up: migration_20261128_024227_projeler_suzgec_coklu.up,
    down: migration_20261128_024227_projeler_suzgec_coklu.down,
    name: '20261128_024227_projeler_suzgec_coklu',
  },
]

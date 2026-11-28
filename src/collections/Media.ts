import os from 'node:os'
import path from 'node:path'
import type { CollectionConfig } from 'payload'

import { adminRead, adminWrite } from '@/lib/access'
import { revalidateHooks } from '@/lib/cache/revalidate'

/**
 * Yerel dosyaların klasörü. Blob açıkken dosyalar yerelde tutulmaz; Payload yine de aynı adda yerel dosya
 * varsa adı `-1`, `-2`… diye değiştirir. Blob açıkken hiç dosya yazılmayan boş bir klasör gösterilir.
 */
const staticDir = process.env.MG_BLOB_READ_WRITE_TOKEN
  ? path.join(os.tmpdir(), 'mustafagenc-blob-yerel-yok')
  : process.env.MEDIA_DIR || 'public/media'

const hooks = revalidateHooks('media')

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Görsel', plural: 'Görseller' },
  admin: { useAsTitle: 'filename' },
  access: { ...adminRead, ...adminWrite },
  hooks: { afterChange: [hooks.afterChange], afterDelete: [hooks.afterDelete] },
  upload: {
    staticDir,
    mimeTypes: [
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/avif',
      'image/gif',
      'image/svg+xml',
    ],
  },
  fields: [
    {
      name: 'alt',
      label: 'Alternatif metin',
      type: 'text',
      localized: true,
      admin: {
        description:
          'Görseli göremeyenler ve arama motorları için kısa açıklama. Fotoğraflarda zorunlu.',
      },
    },
  ],
}

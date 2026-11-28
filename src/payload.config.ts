import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import { tr } from '@payloadcms/translations/languages/tr'
import { appendFileSync } from 'fs'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { FotografEtiketleri } from './collections/FotografEtiketleri'
import { Fotograflar } from './collections/Fotograflar'
import { Media } from './collections/Media'
import { Projeler } from './collections/Projeler'
import { Users } from './collections/Users'
import { Yazilar } from './collections/Yazilar'
import { Anasayfa } from './globals/Anasayfa'
import { Iletisim } from './globals/Iletisim'
import { SiteAyarlari } from './globals/SiteAyarlari'
import { UiMetinleri } from './globals/UiMetinleri'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

// Kabul kontrolü için: SORGU_LOG ayarlıysa Drizzle'ın çalıştırdığı her SQL sorgusu bu dosyaya
// bir satır olarak eklenir (scripts/sorgu-kontrol.mjs okur). Ayarlı değilse günlük kapalı.
const sorguLog = process.env.SORGU_LOG
const logger = sorguLog
  ? {
      logQuery: (query: string) => {
        try {
          appendFileSync(sorguLog, query.replace(/\s+/g, ' ') + '\n')
        } catch {
          // Günlük yazılamazsa sorgu yine de çalışsın.
        }
      },
    }
  : false

// Şema `push` (otomatik eşitleme) yalnızca yerel veritabanında açık; uzak/Neon'da migration kullanılır.
const dbHost = (() => {
  try {
    return new URL(process.env.DATABASE_URL || '').hostname.replace(/^\[|\]$/g, '')
  } catch {
    return ''
  }
})()
const yerelDb = ['localhost', '127.0.0.1', '::1'].includes(dbHost)

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: { titleSuffix: ' · Mustafa Genç' },
  },
  collections: [Users, Media, Yazilar, Projeler, Fotograflar, FotografEtiketleri],
  globals: [Anasayfa, Iletisim, SiteAyarlari, UiMetinleri],
  localization: {
    locales: [
      { code: 'tr', label: 'Türkçe' },
      { code: 'en', label: 'English' },
    ],
    defaultLocale: 'tr',
    // Tek dilli içerik Türkçe yerele girilir; İngilizce çevirisi yoksa Türkçe gösterilir.
    fallback: true,
  },
  i18n: {
    supportedLanguages: { tr },
    fallbackLanguage: 'tr',
  },
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URL },
    // Üretim/Neon: `pnpm payload migrate` bu klasördeki migration'ları uygular.
    push: yerelDb,
    migrationDir: path.resolve(dirname, 'migrations'),
    logger,
  }),
  sharp,
  plugins: [
    vercelBlobStorage({
      enabled: !!process.env.MG_BLOB_READ_WRITE_TOKEN,
      // Blob'un `prefix` ve `_objectKey` alanları token olsa da olmasa da şemada: migration'lar iki durumda aynı.
      alwaysInsertFields: true,
      collections: { media: { disablePayloadAccessControl: true } },
      token: process.env.MG_BLOB_READ_WRITE_TOKEN,
    }),
  ],
})

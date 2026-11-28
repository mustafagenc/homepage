import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

import { ESKI_YONLENDIRMELER } from './src/lib/redirects'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)

/** Vercel Blob mağaza adresi: kanonik /media/* isteklerini kendi alan adımızdan sunmak için. */
function blobHedefi(): string | null {
  const m = /^vercel_blob_rw_([a-z0-9]+)_/i.exec(process.env.MG_BLOB_READ_WRITE_TOKEN ?? '')
  return m ? `https://${m[1].toLowerCase()}.public.blob.vercel-storage.com` : null
}

/**
 * Veri önbelleği anahtarına eklenen derleme sürümü (src/lib/data.ts). Vercel'de commit; yerelde her derleme
 * yeni bir değer alır: `.next/cache` derlemeler arasında korunduğu için sabit bir anahtar, panel kancası
 * olmadan değişen veriyi (seed, elle silme, migration) eski hâliyle göstermeye devam ederdi.
 */
const DERLEME_SURUMU =
  process.env.VERCEL_GIT_COMMIT_SHA || process.env.VERCEL_DEPLOYMENT_ID || `yerel-${Date.now()}`

const nextConfig: NextConfig = {
  env: { DERLEME_SURUMU },
  trailingSlash: false,
  images: {
    // /_next/image ile küçültülecek kaynaklar: yerel medya ve Vercel Blob.
    localPatterns: [{ pathname: '/media/**' }, { pathname: '/images/**' }],
    remotePatterns: [{ protocol: 'https', hostname: '*.public.blob.vercel-storage.com' }],
    formats: ['image/avif', 'image/webp'],
  },
  // Blob açıkken /media/<dosya> istekleri kendi alan adımızdan Blob'a yönlendirilir (sitemap, JSON-LD ve OG uyumu).
  async rewrites() {
    const hedef = blobHedefi()
    return {
      afterFiles: hedef ? [{ source: '/media/:dosya*', destination: `${hedef}/:dosya*` }] : [],
    }
  },
  // Eski sitenin adresleri (blog, projeler, iş, iletişim…) kalıcı olarak yeni adreslerine.
  async redirects() {
    return ESKI_YONLENDIRMELER
  },
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }
    return webpackConfig
  },
  turbopack: {
    root: path.resolve(dirname),
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })

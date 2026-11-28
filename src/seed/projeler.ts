import fs from 'node:fs/promises'
import path from 'node:path'
import type { Payload } from 'payload'

import type { Projeler } from '@/payload-types'

import { emojisiz, markdowndanLexical, temizMarkdown } from './markdown'

/** `src/seed/projeler/<repo>_README.mdx` frontmatter'ı (eski sitenin GitHub eylemi üretmişti). */
type Frontmatter = {
  title: string
  description: string
  clone_url: string
  language: string
  homepage: string
  topics: string[]
  created_at: string
}

function frontmatter(md: string): Frontmatter {
  const blok = /^---\n([\s\S]*?)\n---/.exec(md)?.[1] ?? ''
  const out: Record<string, string | string[]> = {}
  let liste: string | null = null
  for (const line of blok.split('\n')) {
    const item = /^\s+-\s+"?(.*?)"?\s*$/.exec(line)
    if (item && liste) {
      ;(out[liste] as string[]).push(item[1])
      continue
    }
    const kv = /^([a-z_]+):\s*(.*)$/.exec(line)
    if (!kv) continue
    const [, k, v] = kv
    if (v === '') {
      liste = k
      out[k] = []
    } else {
      liste = null
      out[k] = v.replace(/^"(.*)"$/, '$1')
    }
  }
  return {
    title: String(out.title ?? ''),
    description: String(out.description ?? ''),
    clone_url: String(out.clone_url ?? ''),
    language: String(out.language ?? ''),
    homepage: String(out.homepage ?? ''),
    topics: Array.isArray(out.topics) ? out.topics : [],
    created_at: String(out.created_at ?? ''),
  }
}

type Ek = {
  ad: string
  anaDil: string
  suzgec: Projeler['suzgec']
  durum: Projeler['durum']
  metinDili: 'tr' | 'en'
  tur: { tr: string; en: string }
  kisaAciklama?: string
  teknolojiler?: string[]
  siteUrl?: string
}

/**
 * Projelerin sitede görünen bilgileri (taslaktaki adlar, ana dil etiketleri). Açıklamalar README'nin
 * dilinde kalır. Durumlar tahmin; panelden düzeltilir. Diğer projeler panelden eklenir.
 */
const EK: Record<string, Ek> = {
  zelzeleharitasi: {
    ad: 'Zelzele Haritası',
    anaDil: 'TypeScript',
    suzgec: 'typescript',
    durum: 'tamamlandi',
    metinDili: 'tr',
    tur: { tr: 'Açık kaynak · Harita uygulaması', en: 'Open source · Map app' },
    teknolojiler: ['Next.js', 'TypeScript', 'Leaflet'],
  },
  kurlar: {
    ad: 'Kurlar',
    anaDil: 'TypeScript',
    suzgec: 'typescript',
    durum: 'tamamlandi',
    metinDili: 'tr',
    tur: { tr: 'Açık kaynak · Kütüphane', en: 'Open source · Library' },
    teknolojiler: ['TypeScript', 'Node.js'],
  },
  'sozlerkosku-web-ui': {
    ad: 'Sözler Köşkü',
    anaDil: 'TypeScript',
    suzgec: 'typescript',
    durum: 'tamamlandi',
    metinDili: 'tr',
    tur: { tr: 'Web sitesi', en: 'Website' },
    kisaAciklama: "Sözler Köşkü İlim ve Kültür Derneği'nin web sitesi.",
    teknolojiler: ['Next.js', 'TypeScript'],
  },
}

const KLASOR = path.resolve(process.cwd(), 'src/seed/projeler')

/** Projeleri README'lerden kurar; slug (repo adı) ile eşleşen kayıt varsa günceller (çift kayıt yok). */
export async function seedProjeler(payload: Payload): Promise<number> {
  const dosyalar = (await fs.readdir(KLASOR)).filter((f) => f.endsWith('_README.mdx'))
  let n = 0
  for (const dosya of dosyalar) {
    const slug = dosya.replace(/_README\.mdx$/, '')
    const md = await fs.readFile(path.join(KLASOR, dosya), 'utf8')
    const fm = frontmatter(md)
    const ek = EK[slug]
    if (!ek) {
      console.warn(`proje atlandı (EK tablosunda yok): ${slug}`)
      continue
    }
    const govde = markdowndanLexical(payload, 'projeler', temizMarkdown(md))
    const github = fm.clone_url.replace(/\.git$/, '')
    const veri = {
      ad: ek.ad,
      slug,
      kisaAciklama: ek.kisaAciklama ?? emojisiz(fm.description),
      govde: govde as never,
      anaDil: ek.anaDil,
      suzgec: ek.suzgec,
      teknolojiler: ek.teknolojiler ?? fm.topics.filter((t) => t !== 'showcase').slice(0, 6),
      tur: ek.tur.tr,
      durum: ek.durum,
      siteUrl: ek.siteUrl ?? (fm.homepage || null),
      githubUrl: github || null,
      tarih: fm.created_at || new Date().toISOString(),
      metinDili: ek.metinDili,
      yayinda: true,
    }
    const var_ = await payload.find({
      collection: 'projeler',
      where: { slug: { equals: slug } },
      limit: 1,
      depth: 0,
    })
    const ctx = { disableRevalidate: true }
    let doc
    try {
      doc = var_.docs[0]
        ? await payload.update({
            collection: 'projeler',
            id: var_.docs[0].id,
            data: veri,
            locale: 'tr',
            context: ctx,
          })
        : await payload.create({ collection: 'projeler', data: veri, locale: 'tr', context: ctx })
    } catch (e) {
      console.error(
        `proje kaydedilemedi: ${slug}`,
        JSON.stringify((e as { data?: unknown }).data, null, 1),
      )
      throw e
    }
    // Gerçek İngilizce çeviri yok: yalnızca "Tür" künyesi arayüz metni gibi iki dilde.
    await payload.update({
      collection: 'projeler',
      id: doc.id,
      data: { tur: ek.tur.en },
      locale: 'en',
      context: ctx,
    })
    n++
  }
  return n
}

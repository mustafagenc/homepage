/**
 * Hashnode'daki yazıları bir kerelik panele aktarır: `pnpm aktar:hashnode` (önce `-- --kuru` ile deneyin).
 *
 * - `HASHNODE_HOST` yayınının bütün yazılarını GraphQL ile çeker (API ücretli: `HASHNODE_TOKEN` gerekir).
 * - Markdown'ı yazı gövdesinin editörüyle Lexical'a çevirir; gövdedeki ve kapaktaki görselleri indirip `media`'ya yükler.
 * - slug, tarih ve etiketler korunur (eski /blogs/<slug> adresleri /yazilar/<slug>'a yönlenir).
 * - Hepsi `tr` yereline yazılır; `metinDili` basit bir dil tespitiyle önerilir, kuru çalıştırmada listelenir.
 * - Aynı slug'lı yazı varsa atlanır (tekrar çalıştırmak güvenli).
 */
import path from 'node:path'
import { getPayload, type Payload } from 'payload'

import config from '@/payload.config'

import { markdowndanLexical, temizMarkdown } from './markdown'
import { uzakVeritabaniniReddet } from './uzak-koruma'

const KURU = process.argv.includes('--kuru')
const HOST = process.env.HASHNODE_HOST
const GQL = 'https://gql.hashnode.com'

type Yazi = {
  title: string
  slug: string
  brief: string
  publishedAt: string
  tags: { name: string }[] | null
  coverImage: { url: string } | null
  seo: { description: string | null } | null
  content: { markdown: string }
}

const SORGU = `query Yazilar($host: String!, $after: String) {
  publication(host: $host) {
    posts(first: 20, after: $after) {
      edges { node { title slug brief publishedAt tags { name } coverImage { url } seo { description } content { markdown } } }
      pageInfo { hasNextPage endCursor }
    }
  }
}`

async function yazilariCek(host: string): Promise<Yazi[]> {
  const out: Yazi[] = []
  let after: string | null = null
  for (;;) {
    const res = await fetch(GQL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(process.env.HASHNODE_TOKEN ? { Authorization: process.env.HASHNODE_TOKEN } : {}),
      },
      body: JSON.stringify({ query: SORGU, variables: { host, after } }),
      redirect: 'manual',
    })
    // 2026-05'ten beri GraphQL API ücretli: anahtarsız istek duyuru sayfasına yönlenir.
    if (res.status >= 300 && res.status < 400) {
      throw new Error('Hashnode GraphQL API anahtar istiyor (HASHNODE_TOKEN). https://hashnode.com/announcements/graphql-api')
    }
    if (!res.ok) throw new Error(`Hashnode HTTP ${res.status}`)
    const json = (await res.json()) as {
      data?: { publication?: { posts: { edges: { node: Yazi }[]; pageInfo: { hasNextPage: boolean; endCursor: string } } } }
      errors?: unknown
    }
    const posts = json.data?.publication?.posts
    if (!posts) throw new Error(`Hashnode yanıtı beklenmedik: ${JSON.stringify(json.errors ?? json)}`)
    out.push(...posts.edges.map((e) => e.node))
    if (!posts.pageInfo.hasNextPage) break
    after = posts.pageInfo.endCursor
  }
  return out
}

/** Basit dil tespiti: Türkçeye özgü harfler ve sık kelimeler. */
export function dilTahmini(metin: string): 'tr' | 'en' {
  const kucuk = metin.toLocaleLowerCase('tr')
  const harf = (kucuk.match(/[çğıöşü]/g) ?? []).length
  const kelimeler = kucuk.split(/[^a-zçğıöşü]+/).filter(Boolean)
  const tr = kelimeler.filter((k) => ['ve', 'bir', 'bu', 'için', 'ile', 'da', 'de', 'olarak', 'gibi', 'daha'].includes(k)).length
  const en = kelimeler.filter((k) => ['the', 'and', 'is', 'to', 'of', 'in', 'for', 'with', 'this', 'that'].includes(k)).length
  return harf / Math.max(1, kelimeler.length) > 0.05 || tr > en ? 'tr' : 'en'
}

/** Bir görseli indirip media'ya yükler; aynı dosya adı varsa onu kullanır. */
async function gorselYukle(payload: Payload, url: string, alt: string): Promise<number | null> {
  try {
    const ad = decodeURIComponent(path.basename(new URL(url).pathname)).replace(/[^a-zA-Z0-9._-]/g, '-') || 'gorsel'
    const var_ = await payload.find({ collection: 'media', where: { filename: { equals: ad } }, limit: 1, depth: 0 })
    if (var_.docs[0]) return var_.docs[0].id
    const res = await fetch(url)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = Buffer.from(await res.arrayBuffer())
    const mimetype = res.headers.get('content-type')?.split(';')[0] || 'image/jpeg'
    const doc = await payload.create({
      collection: 'media',
      data: { alt },
      file: { data, name: ad, mimetype, size: data.length },
      locale: 'tr',
      context: { disableRevalidate: true },
    })
    return doc.id
  } catch (e) {
    console.warn(`  görsel yüklenemedi: ${url} (${(e as Error).message})`)
    return null
  }
}

type LexNode = { type?: string; children?: LexNode[]; text?: string; [k: string]: unknown }

/** `@@GORSEL:<id>:<alt>@@` yer tutucularını içeren paragrafları upload düğümüne çevirir. */
function gorselleriYerlestir(node: LexNode): LexNode {
  if (node.children) {
    node.children = node.children.map((c) => {
      if (c.type === 'paragraph' && c.children?.length === 1 && c.children[0].type === 'text') {
        const m = /^@@GORSEL:(\d+):(.*)@@$/.exec(c.children[0].text ?? '')
        if (m) {
          return { type: 'upload', version: 3, format: '', relationTo: 'media', value: Number(m[1]), fields: m[2] ? { aciklama: m[2] } : {} }
        }
      }
      return gorselleriYerlestir(c)
    })
  }
  return node
}

async function main() {
  if (!HOST) throw new Error('HASHNODE_HOST ayarlı değil (ör. mustafagenc.hashnode.dev)')
  const ret = uzakVeritabaniniReddet()
  if (ret && !KURU) throw new Error(ret)

  const yazilar = await yazilariCek(HOST)
  console.log(`${yazilar.length} yazı bulundu (${HOST})${KURU ? ' — kuru çalıştırma, hiçbir şey yazılmaz' : ''}`)
  const payload = KURU ? null : await getPayload({ config })

  for (const y of yazilar) {
    const dil = dilTahmini(`${y.title} ${y.brief} ${y.content.markdown.slice(0, 3000)}`)
    const tarih = y.publishedAt.slice(0, 10)
    console.log(`- [${dil}] ${tarih} ${y.slug} — ${y.title}`)
    if (!payload) continue

    const var_ = await payload.find({ collection: 'yazilar', where: { slug: { equals: y.slug } }, limit: 1, depth: 0 })
    if (var_.docs[0]) {
      console.log('  zaten var, atlandı')
      continue
    }

    // Gövdedeki görseller: indirilip yüklenir, yerlerine yer tutucu paragraf konur.
    let md = temizMarkdown(y.content.markdown, { ilkBasligiAt: false, gorselleriTut: true })
    const gorseller = [...md.matchAll(/!\[([^\]]*)\]\((\S+?)(?:\s+"[^"]*")?\)/g)]
    for (const [tam, alt, url] of gorseller) {
      const id = await gorselYukle(payload, url, alt || y.title)
      md = md.replace(tam, id ? `\n\n@@GORSEL:${id}:${alt.replace(/@/g, '')}@@\n\n` : '')
    }
    const govde = gorselleriYerlestir(markdowndanLexical(payload, 'yazilar', md) as unknown as LexNode)
    const kapak = y.coverImage?.url ? await gorselYukle(payload, y.coverImage.url, y.title) : null

    await payload.create({
      collection: 'yazilar',
      locale: 'tr',
      context: { disableRevalidate: true },
      data: {
        baslik: y.title,
        slug: y.slug,
        ozet: (y.seo?.description || y.brief || '').trim(),
        govde: govde as never,
        kategori: 'yazilim',
        etiketler: (y.tags ?? []).map((t) => t.name),
        tarih: y.publishedAt,
        metinDili: dil,
        kapak,
        yayinda: true,
      },
    })
    console.log('  aktarıldı')
  }
  await payload?.destroy?.()
}

// `payload run` modül yüklenince çıkar: üst düzeyde beklenir.
try {
  await main()
  process.exit(0)
} catch (e) {
  console.error(e)
  process.exit(1)
}

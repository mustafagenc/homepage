import { createHash } from 'node:crypto'
import { convertMarkdownToLexical, editorConfigFactory } from '@payloadcms/richtext-lexical'
import type { CollectionSlug, Payload, RichTextField } from 'payload'

/** Emoji ve `:kısa_ad:` biçimli emoji kodları (açıklamalardan ve başlıklardan temizlenir). */
export function emojisiz(s: string): string {
  return s
    .replace(/:[a-z0-9_+-]+:/gi, '')
    .replace(/[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u{FE0F}\u{200D}\u{20E3}]/gu, '')
    .replace(/[ \t]{2,}/g, ' ')
    .trim()
}

/** Kod çiti dillerini Payload kod bloğunun dil listesine çevirir (bilinmeyen → plaintext). */
const DIL: Record<string, string> = {
  ts: 'typescript',
  tsx: 'typescript',
  typescript: 'typescript',
  js: 'javascript',
  jsx: 'javascript',
  javascript: 'javascript',
  mjs: 'javascript',
  json: 'javascript',
  bash: 'shell',
  sh: 'shell',
  shell: 'shell',
  zsh: 'shell',
  console: 'shell',
  powershell: 'powershell',
  ps1: 'powershell',
  cs: 'csharp',
  csharp: 'csharp',
  'c#': 'csharp',
  rust: 'rust',
  rs: 'rust',
  python: 'python',
  py: 'python',
  html: 'html',
  xml: 'xml',
  css: 'css',
  scss: 'scss',
  yaml: 'yaml',
  yml: 'yaml',
  sql: 'sql',
  dockerfile: 'dockerfile',
  docker: 'dockerfile',
  graphql: 'graphql',
  go: 'go',
  java: 'java',
  php: 'php',
  markdown: 'markdown',
  md: 'markdown',
  ini: 'ini',
  toml: 'ini',
  env: 'ini',
}

export type GovdeGorseli = {
  dosya: string
  mediaId: number
  aciklama: string
}

const YER_TUTUCU_RE = /^GORSELYERTUTUCU(\d+)SON$/

/**
 * GitHub README Markdown'ını sitenin gövde editörüne uygun hâle getirir: HTML blokları, rozetler ve
 * eşleşmeyen göreli görseller atılır, emojiler temizlenir, ilk H1 (sayfa başlığı zaten var) kalkar,
 * H1 → H2, H4+ → H3. `gorseller` haritasında bulunan satır başı `![açıklama](gorseller/ad.webp)`
 * görselleri ise Lexical `upload` düğümüne dönüştürülmek üzere korunur.
 */
export function temizMarkdown(
  md: string,
  {
    ilkBasligiAt = true,
    gorseller,
    kayitliGorseller,
  }: {
    ilkBasligiAt?: boolean
    gorseller?: ReadonlyMap<string, number>
    kayitliGorseller?: GovdeGorseli[]
  } = {},
): string {
  let s = md.replace(/^---\n[\s\S]*?\n---\n/, '').replace(/\r\n/g, '\n')
  // Kod bloklarını koru: içlerine dokunulmasın.
  const kodlar: string[] = []
  s = s.replace(/```([^\n`]*)\n([\s\S]*?)```/g, (_, dil: string, kod: string) => {
    const d = DIL[dil.trim().toLowerCase()] ?? 'plaintext'
    kodlar.push('```' + d + '\n' + kod.replace(/\n$/, '') + '\n```')
    return `\u0000KOD${kodlar.length - 1}\u0000`
  })
  s = s
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(div|p|picture|table|details|summary|center|h\d)[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<\/?[a-z][^>]*>/gi, '')
    .replace(/\[!\[[^\]]*\]\([^)]*\)\]\([^)]*\)/g, '') // bağlantılı rozet
  if (gorseller && kayitliGorseller) {
    s = s.replace(
      /^[ \t]*!\[([^\]]*)\]\((?:(?:\.\/)?gorseller\/)?([a-z0-9._-]+\.webp)\)[ \t]*$/gim,
      (tam, alt: string, dosya: string) => {
        const mediaId = gorseller.get(dosya)
        if (mediaId === undefined) return tam
        const idx = kayitliGorseller.length
        kayitliGorseller.push({ dosya, mediaId, aciklama: emojisiz(alt) })
        return `\nGORSELYERTUTUCU${idx}SON\n`
      },
    )
  }
  s = s.replace(/!\[[^\]]*\]\([^)]*\)/g, '')
  s = s
    .split('\n')
    .map((line) => {
      const m = /^(#{1,6})\s+(.*)$/.exec(line)
      if (m) {
        const seviye = m[1].length === 1 ? 2 : Math.min(3, m[1].length)
        const metin = emojisiz(m[2])
        return metin ? `${'#'.repeat(seviye)} ${metin}` : ''
      }
      return emojisiz(line) || (line.trim() ? '' : line)
    })
    .join('\n')
  if (ilkBasligiAt) s = s.replace(/^\s*## [^\n]*\n/, '')
  s = s.replace(/\n{3,}/g, '\n\n').trim()
  return s.replace(/\u0000KOD(\d+)\u0000/g, (_, i) => kodlar[Number(i)])
}

/** Bir koleksiyonun `govde` alanının editör ayarıyla Markdown → Lexical. */
export function markdowndanLexical(
  payload: Payload,
  collection: CollectionSlug,
  markdown: string,
  govdeGorselleri?: { slug: string; liste: readonly GovdeGorseli[] },
) {
  const field = payload.collections[collection].config.fields.find(
    (f): f is RichTextField => 'name' in f && f.name === 'govde' && f.type === 'richText',
  )
  if (!field) throw new Error(`${collection}.govde bulunamadı`)
  const editorConfig = editorConfigFactory.fromField({ field })
  const state = convertMarkdownToLexical({ editorConfig, markdown })
  if (govdeGorselleri?.liste.length && state?.root?.children) {
    state.root.children = state.root.children.map((node) => {
      if (node.type !== 'paragraph') return node
      const children = (node as { children?: { type?: string; text?: string }[] }).children ?? []
      if (children.length !== 1 || children[0]?.type !== 'text') return node
      const m = YER_TUTUCU_RE.exec((children[0].text ?? '').trim())
      if (!m) return node
      const g = govdeGorselleri.liste[Number(m[1])]
      if (!g) return node
      const id = createHash('md5')
        .update(`${govdeGorselleri.slug}:${g.dosya}:${m[1]}`)
        .digest('hex')
        .slice(0, 24)
      return {
        type: 'upload',
        version: 3,
        format: '',
        id,
        relationTo: 'media',
        value: g.mediaId,
        fields: { aciklama: g.aciklama },
      }
    })
  }
  return state
}

// Server component: Lexical JSON → JSX. No client editor code is shipped to visitors.
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import {
  RichText as LexicalRichText,
  type JSXConverter,
  type JSXConvertersFunction,
} from '@payloadcms/richtext-lexical/react'
import type { ReactNode } from 'react'
import { highlight } from 'sugar-high'

import { projePath, yaziPath, type Locale } from '@/i18n/config'
import { duyarli } from '@/lib/img'
import { mediaUrl } from '@/lib/media'
import { slugify } from '@/lib/slug'
import type { Media } from '@/payload-types'

type Node = {
  type?: string
  tag?: string
  text?: unknown
  children?: Node[]
  fields?: Record<string, unknown>
  value?: unknown
}

type Data = SerializedEditorState | null | undefined

function plainText(node: Node): string {
  if (node.type === 'text') return typeof node.text === 'string' ? node.text : ''
  return (node.children ?? []).map(plainText).join('')
}

type HeadingInfo = { id: string; text: string; tag: string }

/** Id allocator: slugify(text), "bolum" when empty, duplicates get -2, -3… */
function idAllocator() {
  const seen = new Map<string, number>()
  return (text: string) => {
    const base = slugify(text) || 'bolum'
    const n = (seen.get(base) ?? 0) + 1
    seen.set(base, n)
    return n === 1 ? base : `${base}-${n}`
  }
}

/** Heading ids in document order. */
function headingIds(data: Data): Map<Node, HeadingInfo> {
  const ids = new Map<Node, HeadingInfo>()
  const next = idAllocator()
  const walk = (node: Node) => {
    if (node.type === 'heading') {
      const text = plainText(node).trim()
      ids.set(node, { id: next(text), text, tag: node.tag ?? 'h2' })
    }
    for (const c of node.children ?? []) walk(c)
  }
  const root = (data as { root?: Node } | null | undefined)?.root
  if (root) walk(root)
  return ids
}

/** Table of contents: the h2 headings with the same ids `RichText` renders. */
export function headings(data: Data): { id: string; text: string }[] {
  return [...headingIds(data).values()]
    .filter((h) => h.tag === 'h2')
    .map(({ id, text }) => ({ id, text }))
}

const isExternal = (url: string) => /^(https?:)?\/\//i.test(url)

type LinkFields = {
  url?: string
  newTab?: boolean
  linkType?: 'custom' | 'internal'
  doc?: { relationTo?: string; value?: unknown } | null
}

function linkHref(fields: LinkFields, locale: Locale): string {
  if (fields.linkType === 'internal') {
    const value = fields.doc?.value
    const slug = value && typeof value === 'object' ? (value as { slug?: unknown }).slug : undefined
    if (typeof slug === 'string' && slug) {
      if (fields.doc?.relationTo === 'yazilar') return yaziPath(slug, locale)
      if (fields.doc?.relationTo === 'projeler') return projePath(slug, locale)
    }
    return '#'
  }
  return fields.url ?? ''
}

/** Bağlantı düğümü: dış bağlantılar `noopener`; `#kart-*` adresleri bilgi kartına bağlanır (bkz. Anasayfa). */
export const linkConverter = (
  locale: Locale,
  kart?: (anahtar: string, children: ReactNode) => ReactNode,
): JSXConverter =>
  function Baglanti({ node, nodesToJSX }) {
    const fields = (node as unknown as { fields: LinkFields }).fields
    const href = linkHref(fields, locale)
    const children = nodesToJSX({ nodes: (node as Node).children as never })
    const m = /^#kart-([a-z0-9-]+)$/.exec(href)
    if (m && kart) return kart(m[1], children)
    const external = isExternal(href)
    const yeniSekme = fields.newTab || external
    return (
      <a
        href={href}
        rel={yeniSekme ? 'noopener noreferrer' : undefined}
        target={yeniSekme ? '_blank' : undefined}
      >
        {children}
      </a>
    )
  }

function converters(ids: Map<Node, HeadingInfo>, locale: Locale): JSXConvertersFunction {
  const link = linkConverter(locale)
  return ({ defaultConverters }) => ({
    ...defaultConverters,
    heading: ({ node, nodesToJSX }) => {
      const Tag = (['h2', 'h3', 'h4'].includes(node.tag) ? node.tag : 'h2') as 'h2' | 'h3' | 'h4'
      return <Tag id={ids.get(node as Node)?.id}>{nodesToJSX({ nodes: node.children })}</Tag>
    },
    link,
    autolink: link,
    // Açıklamalı görsel: kendi alan adımızdan, küçültülmüş; açıklama altta.
    upload: ({ node }) => {
      const n = node as unknown as { value?: Media | number; fields?: { aciklama?: string } }
      const m = n.value && typeof n.value === 'object' ? n.value : null
      const src = mediaUrl(m)
      if (!m || !src) return null
      const aciklama = n.fields?.aciklama
      return (
        <figure className="govde-gorsel">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            {...duyarli(src, '(max-width: 760px) 100vw, 700px', 1200)}
            alt={m.alt ?? ''}
            width={m.width ?? undefined}
            height={m.height ?? undefined}
            loading="lazy"
            decoding="async"
          />
          {aciklama && <figcaption>{aciklama}</figcaption>}
        </figure>
      )
    },
    blocks: {
      // Kod bloğu derlemede renklendirilir (sugar-high); ziyaretçiye JS gitmez.
      Code: ({ node }: { node: Node }) => {
        const code = typeof node.fields?.code === 'string' ? node.fields.code : ''
        const dil = typeof node.fields?.language === 'string' ? node.fields.language : ''
        return (
          <pre data-dil={dil || undefined}>
            <code dangerouslySetInnerHTML={{ __html: highlight(code) }} />
          </pre>
        )
      },
    },
  })
}

/** Renders a Lexical body: headings with anchor ids, code blocks, captioned images, internal links. */
export function RichText({
  data,
  locale,
  className,
}: {
  data: Data
  locale: Locale
  className?: string
}): ReactNode {
  if (!data?.root) return null
  return (
    <LexicalRichText
      data={data}
      converters={converters(headingIds(data), locale)}
      className={className}
      disableContainer={!className}
    />
  )
}

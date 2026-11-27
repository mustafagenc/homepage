type Node = { type?: string; text?: unknown; code?: unknown; children?: unknown }

const WORDS_PER_MINUTE = 200

/** Plain text of a node; adjacent text nodes join without a space (a word may span formats). */
function plainText(node: Node): string {
  if (node.type === 'text') return typeof node.text === 'string' ? node.text : ''
  if (node.type === 'linebreak' || node.type === 'tab') return ' '
  if (!Array.isArray(node.children)) return ''
  return ` ${(node.children as Node[]).map(plainText).join('')} `
}

/** Number of words in a Lexical document. */
export function wordCount(data: unknown): number {
  const root = (data as { root?: Node } | null | undefined)?.root
  if (!root) return 0
  return plainText(root).split(/\s+/).filter(Boolean).length
}

/** Reading time in minutes: words / 200, rounded up, at least 1. */
export function readingTime(data: unknown): number {
  return Math.max(1, Math.ceil(wordCount(data) / WORDS_PER_MINUTE))
}

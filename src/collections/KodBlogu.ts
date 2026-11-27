import { BlocksFeature, CodeBlock } from '@payloadcms/richtext-lexical'

/**
 * Kod bloğu (Payload'un hazır "Code" bloğu): Markdown'daki ``` çitleri de buna dönüşür.
 * Sitede derleme anında renklendirilir (sugar-high).
 */
export const KodBlogu = BlocksFeature({ blocks: [CodeBlock({ defaultLanguage: 'typescript' })] })

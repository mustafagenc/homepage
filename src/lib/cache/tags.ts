export type Tag =
  | 'yazilar'
  | 'projeler'
  | 'fotograflar'
  | 'fotografVarlik'
  | 'yaziVarlik'
  | 'media'
  | 'anasayfa'
  | 'iletisim'
  | 'ayarlar'
  | 'ui'
  | 'yerimleri'

/**
 * Which cache tags a content source (collection/global slug) invalidates. `fotografVarlik` / `yaziVarlik` (is there any
 * published photo? — menu item on every page) is not here: the photo hooks invalidate it only when the
 * answer may flip (see `revalidate.ts`), so a routine photo save does not touch every page.
 */
export const TAGS_BY_SOURCE: Record<string, Tag[]> = {
  yazilar: ['yazilar'],
  projeler: ['projeler'],
  fotograflar: ['fotograflar'],
  'fotograf-etiketleri': ['fotograflar'],
  media: ['media'],
  anasayfa: ['anasayfa'],
  iletisim: ['iletisim'],
  'site-ayarlari': ['ayarlar'],
  'ui-metinleri': ['ui'],
}

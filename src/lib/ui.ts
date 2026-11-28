import { ILETISIM_METIN_KEYS, type IletisimMetinKey } from '@/globals/Iletisim'
import { UI_KEYS, type UiKey } from '@/globals/UiMetinleri'
import type { Iletisim, UiMetinleri } from '@/payload-types'

export type Ui = Record<UiKey, string>

/** Panelden gelen arayüz metinleri; boş alanlar '' olur (kodda sabit metin yok). */
export function uiMetinleri(doc: Partial<UiMetinleri> | null | undefined): Ui {
  return Object.fromEntries(
    UI_KEYS.map((k) => [k, (doc?.[k] as string | null | undefined) ?? '']),
  ) as Ui
}

export type FormMetinleri = Record<IletisimMetinKey, string>

/** İletişim sayfasının form ve görüşme metinleri; boş alanlar ''. */
export const formMetinleri = (doc: Pick<Iletisim, 'metinler'>): FormMetinleri =>
  Object.fromEntries(ILETISIM_METIN_KEYS.map((k) => [k, doc.metinler?.[k] ?? ''])) as FormMetinleri

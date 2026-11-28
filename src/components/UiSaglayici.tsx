'use client'

import { createContext, useContext, type ReactNode } from 'react'

import type { Locale } from '@/i18n/config'

type Deger = {
  locale: Locale
  bulunamadiBaslik: string
  bulunamadiMetin: string
  anaSayfayaDon: string
}

const Baglam = createContext<Deger | null>(null)

/** 404 sayfası parametre almaz: dil ve metinleri yerleşimden bu bağlamla alır. */
export function UiSaglayici({ value, children }: { value: Deger; children: ReactNode }) {
  return <Baglam.Provider value={value}>{children}</Baglam.Provider>
}

export const useUi = () => useContext(Baglam)

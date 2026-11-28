import type { GlobalConfig } from 'payload'

import { adminRead, adminWrite } from '@/lib/access'
import { revalidateHooks } from '@/lib/cache/revalidate'

const hooks = revalidateHooks('ui-metinleri')

/**
 * Anahtar -> panel etiketi. Anahtar eklemek için buraya satır ekleyin ve seed'e iki dilde metnini yazın.
 * Postgres bir fonksiyona en çok 100 argüman verir ve Payload yerelleştirilmiş sütunları tek
 * `json_build_array` ile okur: anahtar sayısını ~90'ın altında tutun.
 */
const LABELS = {
  logoEk: 'Logo: ad yanındaki ek ("Yazılım · Hat")',
  navYazilar: 'Menü: Yazılar',
  navProjeler: 'Menü: Projeler',
  navFotograflar: 'Menü: Fotoğraflar',
  navIletisim: 'Menü: İletişim',
  anaMenu: 'Menü: dar ekrandaki Menü düğmesi ve erişilebilirlik adı',
  telif: 'Alt bilgi: telif ({yil} yıl yerine geçer)',
  hepsi: 'Süzgeç: Hepsi',
  suzYazilar: 'Süzgeç: Yazılar',
  suzProjeler: 'Süzgeç: Projeler',
  suzFotograflar: 'Süzgeç: Fotoğraflar',
  suzYerImleri: 'Süzgeç: Yer imleri',
  yazilim: 'Kategori: Yazılım',
  hat: 'Kategori: Hat',
  turYazi: 'Kart türü: Yazı',
  turProje: 'Kart türü: Proje',
  turFotograf: 'Kart türü: Fotoğraf',
  turYerImi: 'Kart türü: Yer imi',
  sonPaylasimlar: 'Ana sayfa: Son paylaşımlar',
  dahaFazla: 'Ana sayfa: Daha fazla göster',
  okumaKisa: 'Okuma süresi, kısa ({n} dakika yerine geçer; ör. "{n} dk")',
  okumaUzun: 'Okuma süresi, uzun ({n}; ör. "{n} dk okuma")',
  yazilarBaslik: 'Yazılar: başlık',
  yazilarAciklama: 'Yazılar: açıklama',
  yazilarAra: 'Yazılar: arama kutusu yer tutucusu',
  yazilarBos: 'Yazılar: arama sonucu yok',
  geriYazilar: 'Yazı: ← Yazılar',
  buYazida: 'Yazı: Bu yazıda (içindekiler)',
  paylas: 'Yazı: Paylaş',
  baglantiyiKopyala: 'Yazı: Bağlantıyı kopyala',
  kopyalandi: 'Yazı: Kopyalandı',
  onceki: 'Önceki',
  sonraki: 'Sonraki',
  projelerBaslik: 'Projeler: başlık',
  projelerAciklama: 'Projeler: açıklama',
  projeSayaci: 'Projeler: sayaç ({n} sayı yerine geçer)',
  oneCikan: 'Projeler: Öne çıkan',
  geriProjeler: 'Proje: ← Projeler',
  siteyiAc: 'Proje: Siteyi aç',
  kunyeTur: 'Proje künyesi: Tür',
  kunyeTeknolojiler: 'Proje künyesi: Teknolojiler',
  kunyeDurum: 'Proje künyesi: Durum',
  durumGelistiriliyor: 'Durum: Geliştiriliyor',
  durumTamamlandi: 'Durum: Tamamlandı',
  durumArsiv: 'Durum: Arşiv',
  ekranGoruntuleri: 'Proje: Ekran görüntüleri',
  ilgiliYazilar: 'Proje: İlgili yazılar',
  fotograflarBaslik: 'Fotoğraflar: başlık',
  fotograflarAciklama: 'Fotoğraflar: açıklama',
  fotografSayaci: 'Fotoğraflar: sayaç ({n} sayı yerine geçer)',
  geriFotograflar: 'Fotoğraf: ← Fotoğraflar',
  kapat: 'Büyük görünüm: Kapat',
  bulunamadiBaslik: '404: başlık',
  bulunamadiMetin: '404: metin',
  anaSayfayaDon: '404: Ana sayfaya dön',
} as const

export type UiKey = keyof typeof LABELS
export const UI_KEYS = Object.keys(LABELS) as readonly UiKey[]

export const UiMetinleri: GlobalConfig = {
  slug: 'ui-metinleri',
  label: 'Arayüz metinleri',
  access: { read: adminRead.read, update: adminWrite.update },
  hooks: { afterChange: [hooks.afterChange] },
  fields: UI_KEYS.map((k) => ({
    name: k,
    label: LABELS[k],
    type: 'text' as const,
    localized: true,
  })),
}

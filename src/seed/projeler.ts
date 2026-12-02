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

type Alt = { tr: string; en: string }

type Ek = {
  ad: string
  anaDil: string
  suzgec: Projeler['suzgec']
  durum: Projeler['durum']
  metinDili: 'tr' | 'en'
  tur: Alt
  kisaAciklama?: string
  teknolojiler?: string[]
  siteUrl?: string
  oneCikan?: boolean
  /** `src/seed/projeler/gorseller/` altındaki webp dosyaları. */
  kapak?: { dosya: string; alt: Alt }
  ekranlar?: { dosya: string; alt: Alt }[]
}

/** Bir görseli media'ya yükleyip kimliğini döndürür (seed/index.ts'teki `gorsel`). */
export type GorselYukle = (dosya: string, alt: Alt) => Promise<number>

const ekran = (dosya: string, tr: string, en: string) => ({ dosya, alt: { tr, en } })

/**
 * Projelerin sitede görünen bilgileri (taslaktaki adlar, ana dil etiketleri). Açıklamalar README'nin
 * dilinde kalır. Durumlar tahmin; panelden düzeltilir. Diğer projeler panelden eklenir.
 */
const EK: Record<string, Ek> = {
  zelzeleharitasi: {
    ad: 'Zelzele Haritası',
    anaDil: 'TypeScript',
    suzgec: ['typescript'],
    durum: 'tamamlandi',
    metinDili: 'tr',
    tur: { tr: 'Açık kaynak · Harita uygulaması', en: 'Open source · Map app' },
    teknolojiler: ['Next.js', 'TypeScript', 'Leaflet', 'Tailwind CSS'],
    kapak: ekran(
      'zelzeleharitasi-kapak.webp',
      'Zelzele Haritası: Türkiye son depremler haritası ve listesi',
      'Zelzele Haritası: recent earthquakes map and list in Türkiye',
    ),
    ekranlar: [
      ekran(
        'zelzeleharitasi-detay.webp',
        'Deprem ayrıntısı ve yakın görünüm',
        'Earthquake detail and zoomed view',
      ),
      ekran('zelzeleharitasi-acik.webp', 'Açık tema görünümü', 'Light theme view'),
    ],
  },
  kurlar: {
    ad: 'Kurlar',
    anaDil: 'TypeScript',
    suzgec: ['typescript'],
    durum: 'tamamlandi',
    metinDili: 'tr',
    tur: { tr: 'Açık kaynak · Kütüphane', en: 'Open source · Library' },
    teknolojiler: ['TypeScript', 'Node.js'],
  },
  'sozlerkosku-web-ui': {
    ad: 'Sözler Köşkü',
    anaDil: 'TypeScript',
    suzgec: ['typescript'],
    durum: 'tamamlandi',
    metinDili: 'tr',
    tur: { tr: 'Web sitesi', en: 'Website' },
    kisaAciklama: "Sözler Köşkü İlim ve Kültür Derneği'nin web sitesi.",
    teknolojiler: ['Next.js', 'TypeScript', 'Tailwind CSS'],
    kapak: ekran('sozlerkosku-kapak.webp', 'Sözler Köşkü ana sayfası', 'Sözler Köşkü home page'),
    ekranlar: [
      ekran('sozlerkosku-hakkimizda.webp', 'Hakkımızda sayfası', 'About page'),
      ekran('sozlerkosku-uygulamalar.webp', 'Uygulamalarımız sayfası', 'Applications page'),
      ekran('sozlerkosku-iletisim.webp', 'İletişim sayfası', 'Contact page'),
    ],
  },
  sitkicoban: {
    ad: 'Sıtkı Çoban',
    anaDil: 'TypeScript',
    suzgec: ['typescript'],
    durum: 'tamamlandi',
    metinDili: 'tr',
    tur: { tr: 'Web sitesi · Hattat', en: 'Website · Calligrapher' },
    teknolojiler: ['Next.js', 'Payload CMS', 'PostgreSQL', 'Vercel Blob', 'Resend'],
    kapak: ekran('sitkicoban-kapak.webp', 'sitkicoban.com ana sayfası', 'sitkicoban.com home page'),
    ekranlar: [
      ekran('sitkicoban-eserler.webp', 'Eserler sayfası', 'Works page'),
      ekran('sitkicoban-kitaplar.webp', 'Kitaplar sayfası', 'Books page'),
      ekran('sitkicoban-hayati.webp', 'Hayatı sayfası', 'Biography page'),
    ],
  },
  sureyyaalper: {
    ad: 'Süreyya Alper',
    anaDil: 'TypeScript',
    suzgec: ['typescript'],
    durum: 'tamamlandi',
    metinDili: 'tr',
    tur: { tr: 'Web sitesi · Müzehhibe', en: 'Website · Illuminator' },
    teknolojiler: ['Next.js', 'Payload CMS', 'PostgreSQL', 'Vercel Blob'],
    kapak: ekran(
      'sureyyaalper-kapak.webp',
      'sureyyaalper.com ana sayfası',
      'sureyyaalper.com home page',
    ),
    ekranlar: [
      ekran('sureyyaalper-eserler.webp', 'Eserler sayfası', 'Works page'),
      ekran('sureyyaalper-hayati.webp', 'Hakkında sayfası', 'About page'),
    ],
  },
  namazvakti: {
    ad: 'Namaz Vakti',
    anaDil: 'Swift · Kotlin',
    suzgec: ['swift', 'kotlin'],
    durum: 'gelistiriliyor',
    metinDili: 'tr',
    tur: { tr: 'Orbitus · Mobil uygulama', en: 'Orbitus · Mobile app' },
    teknolojiler: ['SwiftUI', 'WidgetKit', 'watchOS', 'Jetpack Compose', 'Wear OS', 'Next.js'],
    kapak: ekran(
      'namazvakti-kapak.webp',
      'Namaz Vakti: vakitler, tesbih ve kıble ekranları',
      'Namaz Vakti: prayer times, tasbih and qibla screens',
    ),
    ekranlar: [
      ekran('namazvakti-iphone-1.webp', 'Sıradaki vakit', 'Next prayer'),
      ekran('namazvakti-iphone-2.webp', 'Dijital tesbih', 'Digital tasbih'),
      ekran('namazvakti-iphone-3.webp', 'Kıble pusulası', 'Qibla compass'),
      ekran('namazvakti-iphone-4.webp', 'Apple Watch', 'Apple Watch'),
      ekran('namazvakti-iphone-5.webp', 'Ayarlar', 'Settings'),
      ekran('namazvakti-ipad.webp', 'iPad', 'iPad'),
      ekran('namazvakti-mac.webp', 'Mac menü çubuğu', 'Mac menu bar'),
      ekran('namazvakti-watch.webp', 'Apple Watch vakitleri', 'Apple Watch times'),
    ],
  },
  rika: {
    ad: "Rik'a Hat Atölyesi",
    anaDil: 'TypeScript',
    suzgec: ['typescript'],
    durum: 'gelistiriliyor',
    metinDili: 'tr',
    tur: { tr: 'Web uygulaması · Hüsn-i hat', en: 'Web app · Islamic calligraphy' },
    kisaAciklama:
      'Türkçe ve Arapça metinleri çevrimdışı Osmanlı Türkçesi imlâ motoru, HarfBuzz WASM vektör teknolojisi, 20 gerçek ebru dokusu ve kamış kalem animasyonuyla hat levhasına dönüştüren web uygulaması.',
    teknolojiler: ['React', 'TypeScript', 'Vite', 'HarfBuzz WASM', 'Tailwind CSS', 'PWA'],
    oneCikan: true,
    kapak: ekran(
      'rika-hero.webp',
      "Rik'a Hat Atölyesi: Türkçe ve Arapça vektörel hüsn-i hat uygulaması",
      "Rik'a Hat Atölyesi: vector Islamic calligraphy app for Turkish and Arabic",
    ),
    ekranlar: [
      ekran(
        'rika-imla-rehberi.webp',
        'Çevrimdışı Osmanlı Türkçesi imlâ motoru ve imlâ rehberi',
        'Offline Ottoman Turkish spelling engine and spelling guide',
      ),
      ekran(
        'rika-kamis-kalem.webp',
        'HarfBuzz ile vektörel hat çizimi ve kamış kalem animasyonu',
        'Vector calligraphy with HarfBuzz and reed pen animation',
      ),
      ekran(
        'rika-ebru-tezhip.webp',
        'Ebru ve kâğıt dokuları ile tezhip çerçeveleri',
        'Marbling and paper textures with illumination frames',
      ),
      ekran(
        'rika-klavye-cikti.webp',
        'Sosyal medya boyutları, sanal klavye ve çıktı seçenekleri',
        'Social media sizes, virtual keyboard and export options',
      ),
    ],
  },

  orbitwake: {
    ad: 'Orbitwake',
    anaDil: 'Swift · Kotlin',
    suzgec: ['swift', 'kotlin'],
    durum: 'gelistiriliyor',
    metinDili: 'tr',
    tur: { tr: 'Orbitus · Mobil uygulama', en: 'Orbitus · Mobile app' },
    teknolojiler: ['SwiftUI', 'WidgetKit', 'watchOS', 'StoreKit', 'Kotlin'],
    kapak: ekran(
      'orbitwake-kapak.webp',
      'Orbitwake: akıllı çift vardiya ve görevli alarm',
      'Orbitwake: smart shift and task alarm',
    ),
    ekranlar: [
      ekran('orbitwake-alarmlar.webp', 'Vardiya alarmları', 'Shift alarms'),
      ekran('orbitwake-tekrar.webp', 'Tekrar modları', 'Repeat modes'),
      ekran('orbitwake-matematik.webp', 'Matematik görevi', 'Math task'),
      ekran('orbitwake-salla.webp', 'Telefonu salla görevi', 'Shake task'),
      ekran('orbitwake-takvim.webp', 'Aylık vardiya takvimi', 'Monthly shift calendar'),
      ekran('orbitwake-watch.webp', 'Apple Watch alarmı', 'Apple Watch alarm'),
    ],
  },
}

const KLASOR = path.resolve(process.cwd(), 'src/seed/projeler')

/**
 * Projeleri README'lerden kurar; slug (repo adı) ile eşleşen kayıt varsa günceller (çift kayıt yok).
 * `yalniz` verilirse yalnızca o slug'lar işlenir (canlıya tek tek proje eklemek için).
 */
export async function seedProjeler(
  payload: Payload,
  gorsel: GorselYukle,
  yalniz?: string[],
): Promise<number> {
  const dosyalar = (await fs.readdir(KLASOR)).filter((f) => f.endsWith('_README.mdx'))
  let n = 0
  for (const dosya of dosyalar) {
    const slug = dosya.replace(/_README\.mdx$/, '')
    if (yalniz && !yalniz.includes(slug)) continue
    const md = await fs.readFile(path.join(KLASOR, dosya), 'utf8')
    const fm = frontmatter(md)
    const ek = EK[slug]
    if (!ek) {
      console.warn(`proje atlandı (EK tablosunda yok): ${slug}`)
      continue
    }
    const govde = markdowndanLexical(payload, 'projeler', temizMarkdown(md))
    const github = fm.clone_url.replace(/\.git$/, '')
    const g = (d: string, alt: Alt) => gorsel(path.join(KLASOR, 'gorseller', d), alt)
    const kapak = ek.kapak ? await g(ek.kapak.dosya, ek.kapak.alt) : null
    const ekranGoruntuleri: number[] = []
    for (const e of ek.ekranlar ?? []) ekranGoruntuleri.push(await g(e.dosya, e.alt))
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
      oneCikan: ek.oneCikan ?? false,
      // Görseli tanımlanmamış projede panelden eklenen kapak/ekranlar korunur.
      ...(kapak ? { kapak } : {}),
      ...(ekranGoruntuleri.length ? { ekranGoruntuleri } : {}),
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

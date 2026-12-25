import fs from 'node:fs/promises'
import path from 'node:path'
import type { Payload } from 'payload'

import type { Projeler } from '@/payload-types'

import { emojisiz, markdowndanLexical, temizMarkdown, type GovdeGorseli } from './markdown'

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
  mansurney: {
    ad: 'Mansur Ney',
    anaDil: 'TypeScript',
    suzgec: ['typescript'],
    durum: 'tamamlandi',
    metinDili: 'tr',
    tur: { tr: 'Web sitesi · Ney atölyesi', en: 'Website · Ney workshop' },
    teknolojiler: ['Next.js', 'Payload CMS', 'PostgreSQL', 'Vercel Blob', 'Resend'],
    kapak: ekran('mansurney-kapak.webp', 'mansurney.com ana sayfası', 'mansurney.com home page'),
    ekranlar: [
      ekran('mansurney-akortlar.webp', 'Akortlar sayfası', 'Tunings page'),
      ekran('mansurney-rehber.webp', 'Ney Rehberi sayfası', 'Ney Guide page'),
      ekran('mansurney-basin.webp', 'Basında Biz sayfası', 'Press page'),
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
    anaDil: 'TypeScript · Swift · Kotlin',
    suzgec: ['typescript', 'swift', 'kotlin'],
    durum: 'gelistiriliyor',
    metinDili: 'tr',
    tur: {
      tr: 'Web, iOS & Android · Hüsn-i hat',
      en: 'Web, iOS & Android · Islamic calligraphy',
    },
    kisaAciklama:
      "Türkçe ve Arapça metinleri 4.700+ kelimelik çevrimdışı Osmanlı Türkçesi imlâ motoru, HarfBuzz ve CoreText vektör teknolojisi, İstif 2.0, Hicrî tarihli Ketebe, 27 derslik Rik'a meşkleri ve 20 gerçek ebru dokusuyla hat levhasına dönüştüren Web, iOS ve Android uygulaması.",
    teknolojiler: [
      'React',
      'TypeScript',
      'SwiftUI',
      'CoreText',
      'Kotlin · Compose',
      'HarfBuzz WASM',
      'PWA',
    ],
    oneCikan: true,
    kapak: ekran(
      'rika-hero-v2.webp',
      "Rik'a Hat Atölyesi: Web, iOS ve Android'de vektörel hüsn-i hat ve Osmanlıca ekosistemi",
      "Rik'a Hat Atölyesi: vector Islamic calligraphy ecosystem on Web, iOS and Android",
    ),
    ekranlar: [
      ekran(
        'rika-ios-android.webp',
        "iPhone, iPad ve Android'de çevrimdışı Rik'a Hat Atölyesi",
        "Offline Rik'a Hat Atölyesi on iPhone, iPad and Android",
      ),
      ekran(
        'rika-imla-rehberi-v2.webp',
        '4.700+ kelimelik çevrimdışı Osmanlı Türkçesi imlâ motoru, Kâmûs hattı ve gönüllü sözlük',
        'Offline Ottoman Turkish spelling engine with 4,700+ entries and community verification',
      ),
      ekran(
        'rika-kamis-kalem-v2.webp',
        'İstif 2.0, Hicrî tarihli Ketebe imzası ve 3 gerçekçi kalem ucu',
        'Layout 2.0, Hijri-dated Ketebe signature and 3 realistic calligraphy nibs',
      ),
      ekran(
        'rika-mesk-okuma-ebced.webp',
        "27 derslik Rik'a Meşkleri (Yatay A4 PDF), Okuma Modu ve İsim & Ebced",
        "27-lesson Riq'a curriculum (A4 PDF), Reading Mode and Name & Abjad calculator",
      ),
      ekran(
        'rika-ebru-tezhip-v2.webp',
        '20 gerçek ebru ve kâğıt dokusu ile 10 klasik tezhip cetveli',
        '20 authentic marbling and paper textures with 10 illumination frames',
      ),
      ekran(
        'rika-klavye-cikti-v2.webp',
        '467 seçkin hazır eser, 42 duvar kâğıdı, sanal klavye ve sesli MP4/vektör çıktı',
        '467 curated works, 42 phone wallpapers, virtual keyboard and audio MP4/vector export',
      ),
      ekran(
        'rika-web-ketebe.webp',
        'Web v2.5: Hicrî tarihli Ketebe (hattat imzası) ve kelime mürekkebi',
        'Web v2.5: Hijri-dated Ketebe signature and per-word traditional inks',
      ),
      ekran(
        'rika-web-meskler.webp',
        "27 derslik Rik'a Meşkleri müfredatı ve yatay A4 çalışma kâğıdı",
        "27-lesson Riq'a practice curriculum and printable landscape A4 worksheet",
      ),
      ekran(
        'rika-web-okuma-modu.webp',
        'Etkileşimli Osmanlıca Okuma Modu ve kelime kelime ipucu kartları',
        'Interactive Ottoman Turkish Reading Mode with word-by-word hint cards',
      ),
      ekran(
        'rika-web-isim-ebced.webp',
        'İsim & Ebced hesaplayıcı ve indirilebilir Gece & Altın isim kartı',
        'Name & Abjad calculator with downloadable Night & Gold name card',
      ),
      ekran(
        'rika-web-isim-mustafa.webp',
        'Mustafa isminin doğrulanmış Osmanlıca yazılışı ve harf harf Ebced tablosu',
        'Verified Ottoman Turkish spelling and letter-by-letter Abjad table for Mustafa',
      ),
      ekran(
        'rika-web-ornekler.webp',
        '12 kategoride şair, kitap ve etiket filtreli 467 seçkin eser',
        '467 curated works across 12 categories with poet, book and tag filters',
      ),
      ekran(
        'rika-web-duvar-kagitlari.webp',
        '42 levhalık yüksek çözünürlüklü telefon duvar kâğıtları galerisi',
        'High-resolution phone wallpapers gallery with 42 calligraphy plates',
      ),
      ekran(
        'rika-ipad-atolye.webp',
        'iPadOS çift sütun atölye görünümü (SwiftUI & CoreText)',
        'iPadOS two-column studio view (SwiftUI & CoreText)',
      ),
      ekran(
        'rika-iphone-istif.webp',
        'iPhone İstif editörü ve kelime bazlı geleneksel mürekkep seçimi',
        'iPhone Layout editor with per-word traditional ink selection',
      ),
      ekran(
        'rika-android-istif.webp',
        'Android Material 3 İstif editörü (Jetpack Compose)',
        'Android Material 3 Layout editor (Jetpack Compose)',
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
    const github = fm.clone_url.replace(/\.git$/, '')
    const g = (d: string, alt: Alt) => gorsel(path.join(KLASOR, 'gorseller', d), alt)
    const gorselHaritasi = new Map<string, number>()
    const kapak = ek.kapak ? await g(ek.kapak.dosya, ek.kapak.alt) : null
    if (ek.kapak && kapak !== null) gorselHaritasi.set(ek.kapak.dosya, kapak)
    const ekranGoruntuleri: number[] = []
    for (const e of ek.ekranlar ?? []) {
      const id = await g(e.dosya, e.alt)
      ekranGoruntuleri.push(id)
      gorselHaritasi.set(e.dosya, id)
    }
    const kayitliGorseller: GovdeGorseli[] = []
    const temiz = temizMarkdown(md, { gorseller: gorselHaritasi, kayitliGorseller })
    const govde = markdowndanLexical(payload, 'projeler', temiz, {
      slug,
      liste: kayitliGorseller,
    })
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

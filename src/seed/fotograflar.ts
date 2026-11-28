import path from 'node:path'
import type { Payload } from 'payload'

import type { GorselYukle } from './projeler'

type Metin = { baslik: string; not: string }

type FotografKaydi = {
  slug: string
  dosya: string
  tarih: string
  etiketler: ('sehir' | 'doga' | 'yol')[]
  alt: { tr: string; en: string }
  tr: Metin
  en: Metin
}

const KLASOR = path.resolve(process.cwd(), 'src/seed/fotograflar/gorseller')

/** Seçilmiş kişisel fotoğraflar: gerçek çekim tarihleri ve iki dilde samimi notlarla. */
export const FOTOGRAFLAR: FotografKaydi[] = [
  {
    slug: 'gun-agarmadan-once',
    dosya: 'gun-agarmadan-once.webp',
    tarih: '2026-11-25T04:05:35.000Z',
    etiketler: ['sehir'],
    alt: {
      tr: 'Gün doğumundan önce zeytin ağaçları, uzakta Boğaz köprüsü kulesi ve lacivert gökyüzünde parlayan sabah yıldızı',
      en: 'Olive trees before sunrise with a Bosphorus bridge tower in the distance and Venus shining in a deep blue sky',
    },
    tr: {
      baslik: 'Gün ağarmadan önce',
      not: 'Kasım sabahı yediyi biraz geçe; hava buz gibi ama gökyüzü tertemiz. Zeytin dallarının arasından köprünün kulesi, tepede hâlâ sönmemiş sabah yıldızı.',
    },
    en: {
      baslik: 'Before daybreak',
      not: 'Just past seven on a freezing November morning. The bridge tower peeking through olive branches, with the morning star still bright overhead.',
    },
  },
  {
    slug: 'kulelerin-arasinda',
    dosya: 'kulelerin-arasinda.webp',
    tarih: '2026-10-18T20:20:10.000Z',
    etiketler: ['sehir'],
    alt: {
      tr: 'Gece ışıklı gökdelenlerin arasında parlayan yarım ay',
      en: 'Half-moon glowing between illuminated skyscrapers at night',
    },
    tr: {
      baslik: 'Kulelerin arasında',
      not: 'Gece camdan dışarı bakınca ayın tam kulelerin arasına denk geldiğini gördüm; telefonu alıp çekene kadar kaybolmadı neyse ki.',
    },
    en: {
      baslik: 'Between the towers',
      not: 'Looked out the window late at night and caught the half-moon sitting right between the lit towers.',
    },
  },
  {
    slug: 'ekim-aksami',
    dosya: 'ekim-aksami.webp',
    tarih: '2026-10-03T15:38:42.000Z',
    etiketler: ['sehir'],
    alt: {
      tr: 'Şehir silüeti ve Çamlıca Kulesi üzerinde kızıl ve turuncu gün batımı bulutları',
      en: 'Fiery orange sunset clouds above the city skyline and Çamlıca Tower',
    },
    tr: {
      baslik: 'Ekim akşamı',
      not: 'Yağmur bulutları dağılırken batan güneş ortalığı birkaç dakikalığına kızıla boyadı.',
    },
    en: {
      baslik: 'October evening',
      not: 'As the rain clouds broke apart, the setting sun painted the whole sky crimson for a few minutes.',
    },
  },
  {
    slug: 'tepede-bayrak-ve-hilal',
    dosya: 'tepede-bayrak-ve-hilal.webp',
    tarih: '2026-07-15T18:13:35.000Z',
    etiketler: ['sehir'],
    alt: {
      tr: 'Kızıl alacakaranlık gökyüzünde tepe üzerindeki Türk bayrağı silüeti ve tam üstündeki ince hilal',
      en: 'Silhouette of a Turkish flag on a hill with a thin crescent moon directly above against a coral dusk sky',
    },
    tr: {
      baslik: 'Tepede bayrak ve hilal',
      not: "15 Temmuz akşamı, gün batımının kızıllığı henüz çekilmemişken Çamlıca'daki bayrağın tam üstünde beliren incecik hilal.",
    },
    en: {
      baslik: 'Flag and crescent on the hill',
      not: 'On the evening of July 15, a slender crescent appeared right above the flag on Çamlıca hill before the dusk glow faded.',
    },
  },
  {
    slug: 'sabah-beste-yolda',
    dosya: 'sabah-beste-yolda.webp',
    tarih: '2026-07-06T01:58:25.000Z',
    etiketler: ['yol'],
    alt: {
      tr: 'Gün doğumundan hemen önce boş otoyol ve ufukta pembeleşen gökyüzü',
      en: 'Empty highway just before sunrise with a soft pink glow on the horizon',
    },
    tr: {
      baslik: 'Sabah beşte yolda',
      not: 'Uzun yola gün doğmadan çıkmayı seviyorum; ne trafik var ne gürültü, sadece ufukta yavaşça açılan kızıllık.',
    },
    en: {
      baslik: 'On the road at five',
      not: 'I love setting off on long drives before sunrise—no traffic, no noise, just the horizon slowly brightening.',
    },
  },
  {
    slug: 'aksamustu-hilali',
    dosya: 'aksamustu-hilali.webp',
    tarih: '2026-06-16T18:15:40.000Z',
    etiketler: ['sehir'],
    alt: {
      tr: 'Mavi ve turuncu alacakaranlık bulutları arasında ince hilal ve şehir silüeti',
      en: 'Thin crescent moon among blue and orange dusk clouds above the city silhouette',
    },
    tr: {
      baslik: 'Akşamüstü hilali',
      not: 'Yaz akşamı gün kavuşurken bulutların arasından sessizce yüzünü gösteren yeni ay.',
    },
    en: {
      baslik: 'Evening crescent',
      not: 'A thin new crescent quietly showing through the clouds as a summer day winds down.',
    },
  },
  {
    slug: 'zeytinlikte-aksam',
    dosya: 'zeytinlikte-aksam.webp',
    tarih: '2026-05-27T17:20:08.000Z',
    etiketler: ['doga'],
    alt: {
      tr: 'Zeytin ağaçları arasındaki tek ev, toprak patika ve kızıl gün batımı gökyüzü',
      en: 'A lone house among olive trees, a dirt path and a glowing orange sunset sky',
    },
    tr: {
      baslik: 'Zeytinlikte akşam',
      not: 'Günün son ışığı tepelerin ardına inerken zeytin ağaçlarının arasındaki o dingin sessizlik.',
    },
    en: {
      baslik: 'Evening in the olive grove',
      not: 'That quiet stillness among the olive trees as the last light drops behind the hills.',
    },
  },
  {
    slug: 'mayis-sonu',
    dosya: 'mayis-sonu.webp',
    tarih: '2026-05-27T10:05:33.000Z',
    etiketler: ['doga'],
    alt: {
      tr: 'Yemyeşil tarla, dağ eteklerinde köy yapıları ve beyaz bulutlu mavi gökyüzü',
      en: 'Lush green field, rural buildings at the foot of mountains and fluffy white clouds in a blue sky',
    },
    tr: {
      baslik: 'Mayıs sonu',
      not: 'Yaz sıcağı henüz otları sarartmadan önce ovanın en yeşil, bulutların en kabarık olduğu zamanlar.',
    },
    en: {
      baslik: 'Late May',
      not: 'Before the summer heat turns the grass dry—when the plain is at its greenest and the clouds sit low over the hills.',
    },
  },
  {
    slug: 'kupe-cicegi',
    dosya: 'kupe-cicegi.webp',
    tarih: '2026-05-04T15:41:54.000Z',
    etiketler: ['doga'],
    alt: {
      tr: 'Yeşil yapraklar arasında açmış pembe ve mor küpe çiçekleri',
      en: 'Blooming magenta and purple fuchsia flowers among green leaves',
    },
    tr: {
      baslik: 'Küpe çiçeği',
      not: 'Bahar gelince balkonda ilk o açtı; morla pembenin bu tonunu başka hiçbir şeyde göremiyorum.',
    },
    en: {
      baslik: 'Fuchsia',
      not: 'The first to bloom on the balcony when spring arrived—hard to find that exact shade of purple and magenta anywhere else.',
    },
  },
  {
    slug: 'yilin-son-kari',
    dosya: 'yilin-son-kari.webp',
    tarih: '2025-12-30T21:40:22.000Z',
    etiketler: ['sehir'],
    alt: {
      tr: 'Karlı kış gecesinde beyaz çatılar, sarı sokak ışıkları ve sisli şehir manzarası',
      en: 'Snow-dusted rooftops and warm yellow streetlights on a misty winter night',
    },
    tr: {
      baslik: 'Yılın son karı',
      not: 'Aralık sonu, gece yarısını biraz geçe çatılar beyazlamış; sokak lambalarının sarı ışığında kar yağışını izlemek gibisi yok.',
    },
    en: {
      baslik: 'Last snow of the year',
      not: 'Just past midnight at the end of December, roofs dusted white—nothing beats watching snow fall under warm streetlights.',
    },
  },
  {
    slug: 'binalarin-arasindan',
    dosya: 'binalarin-arasindan.webp',
    tarih: '2025-10-10T15:29:20.000Z',
    etiketler: ['sehir'],
    alt: {
      tr: 'Binaların ve gökdelenlerin arasından batan parlak kızıl-turuncu güneş',
      en: 'Bright red-orange sun setting between apartment blocks and distant skyscrapers',
    },
    tr: {
      baslik: 'Binaların arasından',
      not: 'Şehrin betonu arasında bile batan güneş kendine süzülecek bir aralık buluyor.',
    },
    en: {
      baslik: 'Between the blocks',
      not: 'Even through dense city blocks, the setting sun finds a gap to slip through.',
    },
  },
  {
    slug: 'yol-arkadasi',
    dosya: 'yol-arkadasi.webp',
    tarih: '2025-09-07T04:50:47.000Z',
    etiketler: ['yol'],
    alt: {
      tr: 'Arabanın ön konsolunda uzanmış etrafı izleyen kehribar gözlü tüylü gri kedi',
      en: 'Fluffy grey cat with amber eyes resting on a car dashboard looking outside',
    },
    tr: {
      baslik: 'Yol arkadaşı',
      not: 'Mola verdiğimizde ön konsola kurulup yolu benden daha ciddi bir ifadeyle izlemesi.',
    },
    en: {
      baslik: 'Co-pilot',
      not: 'Settled onto the dashboard during a rest stop, watching the road far more seriously than I do.',
    },
  },
  {
    slug: 'sehre-karsi-cay',
    dosya: 'sehre-karsi-cay.webp',
    tarih: '2025-08-22T18:30:46.000Z',
    etiketler: ['sehir'],
    alt: {
      tr: 'Gece bulanık şehir ışıkları önünde elde tutulan ince belli çay bardağı',
      en: 'A glass of Turkish tea held up against blurred city lights at night',
    },
    tr: {
      baslik: 'Şehre karşı bir çay',
      not: 'Günün yorgunluğunu atmak için akşam serinliğinde balkonda içilen o tek bardak çay.',
    },
    en: {
      baslik: 'Evening tea',
      not: 'That one glass of tea on the balcony in the evening breeze to shake off a long day.',
    },
  },
  {
    slug: 'aksamustu-bostanda',
    dosya: 'aksamustu-bostanda.webp',
    tarih: '2025-08-10T16:19:13.000Z',
    etiketler: ['doga'],
    alt: {
      tr: 'Ön planda turuncu kadife çiçekleri, biber ve patlıcan sıraları ve uzakta dağlar',
      en: 'Orange marigolds in the foreground with rows of vegetables and mountains in the background',
    },
    tr: {
      baslik: 'Akşamüstü bostanda',
      not: 'Güneşin harareti kırılınca bahçede başlayan telaşsız akşam mesaisi; en önde kadife çiçekleri nöbette.',
    },
    en: {
      baslik: 'Late afternoon in the garden',
      not: 'Unhurried evening work in the vegetable patch once the heat breaks, with marigolds standing guard up front.',
    },
  },
  {
    slug: 'dalindan-kopunca',
    dosya: 'dalindan-incir.webp',
    tarih: '2025-08-10T04:28:50.000Z',
    etiketler: ['doga'],
    alt: {
      tr: 'Sabah güneşinde elde tutulan, içi pembe-kırmızı olgunlaşmış taze incir',
      en: 'A freshly split ripe fig held in morning sunlight showing its ruby-pink interior',
    },
    tr: {
      baslik: 'Dalından kopunca',
      not: 'Sabah serinliğinde dalından yeni kopmuş incir; markette satılanlarla pek ilgisi yok.',
    },
    en: {
      baslik: 'Straight off the branch',
      not: 'A ripe fig picked in the morning cool—nothing like the ones in grocery stores.',
    },
  },
  {
    slug: 'sabah-hasadi',
    dosya: 'sabah-hasadi.webp',
    tarih: '2025-08-10T04:10:05.000Z',
    etiketler: ['doga'],
    alt: {
      tr: 'Kova içinde yeni toplanmış parlak mor patlıcanlar',
      en: 'Freshly picked glossy purple eggplants in a bucket',
    },
    tr: {
      baslik: 'Sabah hasadı',
      not: 'Daha üstlerindeki çiğ kurumadan toplanan kemer patlıcanlar.',
    },
    en: {
      baslik: 'Morning harvest',
      not: 'Fresh eggplants gathered early in the morning before the dew had even dried.',
    },
  },
  {
    slug: 'bir-kova-incir',
    dosya: 'bir-kova-incir.webp',
    tarih: '2025-08-10T04:09:57.000Z',
    etiketler: ['doga'],
    alt: {
      tr: 'Beyaz kova içinde taze toplanmış sarı-yeşil incirler',
      en: 'Freshly picked yellow-green figs inside a white bucket',
    },
    tr: {
      baslik: 'Bir kova incir',
      not: 'Güneş tepeye çıkmadan, arılardan önce davranıp topladığımız sabah nasibi.',
    },
    en: {
      baslik: 'A bucket of figs',
      not: "Morning's share, picked before the sun climbed high and before the bees beat us to it.",
    },
  },
  {
    slug: 'gunebakan',
    dosya: 'gunebakan.webp',
    tarih: '2025-08-10T04:04:23.000Z',
    etiketler: ['doga'],
    alt: {
      tr: 'Sabah güneşinde bahçe patikası kenarında tek başına açmış sarı ayçiçeği',
      en: 'A single yellow sunflower standing beside a garden path in golden morning light',
    },
    tr: {
      baslik: 'Günebakan',
      not: 'Patikanın kenarında tek başına boy atmış, sabahın ilk güneşini karşılayan ayçiçeği.',
    },
    en: {
      baslik: 'Sunflower',
      not: 'Grown all on its own beside the path, facing the first light of morning.',
    },
  },
  {
    slug: 'kizil-dolunay',
    dosya: 'kizil-dolunay.webp',
    tarih: '2025-08-09T17:51:55.000Z',
    etiketler: ['sehir'],
    alt: {
      tr: 'Gece karanlık dağ sırtı ve şehir ışıkları üzerinde yükselen turuncu-kızıl dolunay',
      en: 'Deep orange full moon rising above a dark mountain ridge and distant city lights at night',
    },
    tr: {
      baslik: 'Kızıl dolunay',
      not: 'Ağustos akşamı dağın sırtından kıpkırmızı doğan dolunay; yükseldikçe rengi açıldı ama o ilk birkaç dakikası bambaşkaydı.',
    },
    en: {
      baslik: 'Red full moon',
      not: 'A full moon rising deep orange over the ridge on an August night—it paled as it climbed, but those first few minutes were unforgettable.',
    },
  },
]

/**
 * Fotoğrafları `src/seed/fotograflar/gorseller/` altından yükler; slug ile eşleşen kayıt varsa günceller
 * (çift kayıt üretmez). `yalniz` verilirse yalnızca o slug'lar işlenir.
 */
export async function seedFotograflar(
  payload: Payload,
  gorsel: GorselYukle,
  etiketIdleri: Record<string, number>,
  yalniz?: string[],
): Promise<number> {
  const ctx = { disableRevalidate: true }
  let n = 0
  for (const f of FOTOGRAFLAR) {
    if (yalniz && !yalniz.includes(f.slug)) continue
    const gorselId = await gorsel(path.join(KLASOR, f.dosya), f.alt)
    const etiketler = f.etiketler
      .map((s) => etiketIdleri[s])
      .filter((id): id is number => Boolean(id))
    const veri = {
      gorsel: gorselId,
      baslik: f.tr.baslik,
      slug: f.slug,
      etiketler,
      not: f.tr.not,
      tarih: f.tarih,
      yayinda: true,
    }
    const var_ = await payload.find({
      collection: 'fotograflar',
      where: { slug: { equals: f.slug } },
      limit: 1,
      depth: 0,
    })
    const doc = var_.docs[0]
      ? await payload.update({
          collection: 'fotograflar',
          id: var_.docs[0].id,
          data: veri,
          locale: 'tr',
          context: ctx,
        })
      : await payload.create({
          collection: 'fotograflar',
          data: veri,
          locale: 'tr',
          context: ctx,
        })
    await payload.update({
      collection: 'fotograflar',
      id: doc.id,
      data: { baslik: f.en.baslik, not: f.en.not },
      locale: 'en',
      context: ctx,
    })
    n++
  }
  return n
}

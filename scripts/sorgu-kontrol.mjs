// Kabul kontrolü: çalışan bir üretim sunucusuna (pnpm build && pnpm start) karşı
//  1) ziyaretçi gezintisi (iki dilde bütün sayfalar, bir yazı, bir proje, bir fotoğraf) hiç SQL sorgusu göndermiyor mu?
//  2) bir projenin adı panelden (REST) değişince yalnızca Projeler, ana sayfa, o projenin ve komşularının
//     detayları (iki dilde) ve sitemap yeniden üretiliyor mu; Yazılar üretilmiyor mu; yeni ad ilk ziyarette sorgusuz mu?
//  3) bir fotoğraf kaydedilince Fotoğraflar, ana sayfa, o fotoğrafın sayfası (+ komşuları) ve sitemap üretiliyor mu?
//  4) iletişim formu gönderimi sorgu göndermeden "unavailable" dönüyor mu (RESEND_API_KEY boş)?
//  5) `yerimleri` etiketi geçersiz kılınınca ana sayfa yalnızca Raindrop isteğiyle, SQL sorgusu atmadan üretiliyor mu?
//  6) eski adresler beklenen 308 hedefine gidiyor mu?
//
// Yayında yazı ya da fotoğraf yoksa betik birer geçici kayıt oluşturur ve sonunda siler.
//
// Sunucu şu ortamla başlatılmalı (bkz. README):
//   SORGU_LOG=<dosya> RESEND_API_KEY= RAINDROP_TOKEN=test RAINDROP_API_URL=http://127.0.0.1:4010 pnpm start > <SUNUCU_LOG>
// Betiğin ortamı: SORGU_LOG, SUNUCU_LOG; .env'den SITE_URL (yoksa http://localhost:3000), SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD
import 'dotenv/config'
import { existsSync, readFileSync, statSync, writeFileSync } from 'fs'
import { createServer } from 'http'
import { createRequire } from 'module'

const require = createRequire(import.meta.url)
// Sunucu eylemi gövdesi, tarayıcıdaki React istemcisinin ürettiği biçimde kodlanır.
const { encodeReply } = require('next/dist/compiled/react-server-dom-webpack/client.edge.js')

const BASE = process.env.SITE_URL || 'http://localhost:3000'
const SORGU_LOG = process.env.SORGU_LOG
const SUNUCU_LOG = process.env.SUNUCU_LOG
const EMAIL = process.env.SEED_ADMIN_EMAIL
const PASSWORD = process.env.SEED_ADMIN_PASSWORD
const RAINDROP_PORT = 4010

// src/i18n/config.ts ROUTES ile aynı.
const YOLLAR = {
  tr: ['', 'yazilar', 'projeler', 'fotograflar', 'iletisim', 'iletisim/aydinlatma'],
  en: ['', 'writings', 'projects', 'photos', 'contact', 'contact/privacy'],
}
const DETAY = {
  yazi: { tr: 'yazilar', en: 'writings' },
  proje: { tr: 'projeler', en: 'projects' },
  fotograf: { tr: 'fotograflar', en: 'photos' },
}
const onEk = (l) => (l === 'tr' ? '' : `/${l}`)
const sayfa = (l, y) => `${onEk(l)}/${y}`.replace(/\/$/, '') || '/'
const SAYFALAR = Object.entries(YOLLAR).flatMap(([l, yollar]) => yollar.map((y) => sayfa(l, y)))
const detay = (tur, slug) => ['tr', 'en'].map((l) => `${onEk(l)}/${DETAY[tur][l]}/${slug}`)
const DURAGAN = ['/sitemap.xml', '/robots.txt', '/rss.xml', '/en/rss.xml']

const ESKI_ADRESLER = {
  '/tr/blogs/ornek-yazi': '/yazilar/ornek-yazi',
  '/blogs/ornek-yazi': '/yazilar/ornek-yazi',
  '/en/blogs/ornek-yazi': '/en/writings/ornek-yazi',
  '/tr/projects/nitrokit': '/projeler/nitrokit',
  '/projects/nitrokit': '/projeler/nitrokit',
  '/tr/work': '/',
  '/en/work': '/en',
  '/tr/contact': '/iletisim',
  '/en/meet': '/en/contact',
  '/tr/privacy': '/iletisim/aydinlatma',
  '/tr': '/',
  '/tr/projeler': '/projeler',
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

function hata(mesaj) {
  console.error(`HATA: ${mesaj}`)
  process.exitCode = 1
  throw new Error(mesaj)
}

for (const [ad, deger] of Object.entries({
  SITE_URL: BASE,
  SORGU_LOG,
  SUNUCU_LOG,
  SEED_ADMIN_EMAIL: EMAIL,
  SEED_ADMIN_PASSWORD: PASSWORD,
})) {
  if (!deger) {
    console.error(`HATA: ${ad} ayarlı değil`)
    process.exit(1)
  }
}
if (!existsSync(SUNUCU_LOG)) {
  console.error(`HATA: SUNUCU_LOG bulunamadı: ${SUNUCU_LOG}`)
  process.exit(1)
}
// Betik yönetici bilgisini gönderir ve içerik düzenler: yalnızca yerel sunucuya karşı çalışır.
const SUNUCU_ADI = new URL(BASE).hostname.replace(/^\[|\]$/g, '')
if (!['localhost', '127.0.0.1', '::1'].includes(SUNUCU_ADI)) {
  console.error(`HATA: SITE_URL yerel değil (${SUNUCU_ADI}); betik yalnızca localhost ile çalışır`)
  process.exit(1)
}

const url = (p) => new URL(p, BASE).toString()
const boyut = (f) => (existsSync(f) ? statSync(f).size : 0)
const okuFrom = (f, ofs) => (existsSync(f) ? readFileSync(f).subarray(ofs).toString('utf8') : '')
const sorgular = (ofs) => okuFrom(SORGU_LOG, ofs).split('\n').filter(Boolean)
// Türkçe sayfalar dil yönlendirmesine (Accept-Language) uğramasın: ziyaretçi Türkçe seçmiş gibi.
const BASLIK = { cookie: 'dil=tr' }

async function getHtml(p) {
  const res = await fetch(url(p), { redirect: 'manual', headers: BASLIK })
  if (res.status !== 200) hata(`${p} → HTTP ${res.status}`)
  return res.text()
}

function icerir(html, metin) {
  const kacisli = metin.replace(/&/g, '&amp;').replace(/'/g, '&#x27;').replace(/"/g, '&quot;')
  return html.includes(metin) || html.includes(kacisli)
}

/** Sorgu günlüğü `sureMs` boyunca büyümeyene kadar bekle (ısıtma bitti). */
async function sessizlikBekle(sureMs = 2000, enFazlaMs = 60000) {
  const bitis = Date.now() + enFazlaMs
  let son = boyut(SORGU_LOG)
  let sabitten = Date.now()
  while (Date.now() < bitis) {
    await sleep(200)
    const b = boyut(SORGU_LOG)
    if (b !== son) {
      son = b
      sabitten = Date.now()
    } else if (Date.now() - sabitten >= sureMs) return
  }
  hata('sorgu günlüğü durulmadı (ısıtma bitmedi)')
}

/** Sunucu günlüğünde ofsetten sonra çıkan [yenile] satırlarını (birleşik) bekle. */
async function yenileSatiri(ofs, enFazlaMs = 15000) {
  const bitis = Date.now() + enFazlaMs
  while (Date.now() < bitis) {
    const satirlar = okuFrom(SUNUCU_LOG, ofs)
      .split('\n')
      .filter((s) => s.includes('[yenile]'))
    if (satirlar.length) {
      await sleep(500)
      return [
        ...new Set(
          okuFrom(SUNUCU_LOG, ofs)
            .split('\n')
            .filter((s) => s.includes('[yenile]'))
            .flatMap((s) =>
              s
                .slice(s.indexOf('[yenile]') + 8)
                .trim()
                .split(',')
                .filter(Boolean),
            ),
        ),
      ]
    }
    await sleep(200)
  }
  hata('sunucu günlüğünde [yenile] satırı görünmedi')
}

async function girisYap() {
  const res = await fetch(url('/api/users/login'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
  })
  if (!res.ok) hata(`giriş başarısız (HTTP ${res.status}); SEED_ADMIN_* bilgilerini kontrol edin`)
  return (await res.json()).token
}

async function istek(token, yontem, yol, veri) {
  const res = await fetch(url(yol), {
    method: yontem,
    headers: { 'Content-Type': 'application/json', Authorization: `JWT ${token}` },
    body: veri ? JSON.stringify(veri) : undefined,
  })
  if (!res.ok) hata(`${yontem} ${yol} → HTTP ${res.status}: ${await res.text()}`)
  return res.json()
}

/** Kaydet → [yenile] satırını oku → ısıtmanın bitmesini bekle. */
async function kaydetVeBekle(fn) {
  const ofs = boyut(SUNUCU_LOG)
  const sonuc = await fn()
  const yollar = await yenileSatiri(ofs)
  await sleep(3000)
  await sessizlikBekle()
  return { yollar, sonuc }
}

function ayniKume(gercek, beklenen, ad) {
  const fazla = gercek.filter((y) => !beklenen.includes(y))
  const eksik = beklenen.filter((y) => !gercek.includes(y))
  if (fazla.length || eksik.length)
    hata(
      `${ad}: yenilenen yollar beklenenden farklı\n  fazla: ${fazla.join(', ')}\n  eksik: ${eksik.join(', ')}`,
    )
}

async function sorgusuzZiyaret(yollar, metin) {
  for (const p of yollar) {
    const ofs = boyut(SORGU_LOG)
    const html = await getHtml(p)
    const yeni = sorgular(ofs)
    if (metin && !icerir(html, metin)) hata(`${p} yeni metni ("${metin}") içermiyor`)
    if (yeni.length) hata(`${p} ilk ziyarette ${yeni.length} sorgu gönderdi:\n${yeni.join('\n')}`)
  }
}

function iletisimEylemi() {
  const dosya = '.next/server/server-reference-manifest.json'
  if (!existsSync(dosya)) hata(`${dosya} yok: önce pnpm build`)
  const manifest = JSON.parse(readFileSync(dosya, 'utf8'))
  const id = Object.entries(manifest.node ?? {}).find(
    ([, v]) => v.exportedName === 'sendContact' && v.filename.endsWith('iletisim/actions.ts'),
  )?.[0]
  if (!id) hata('sendContact eylemi derleme çıktısında bulunamadı')
  return id
}

async function formuGonder() {
  const fd = new FormData()
  for (const [k, v] of Object.entries({
    ad: 'Kabul Kontrolü',
    eposta: 'kabul@example.com',
    konu: 'Diğer',
    mesaj: 'sorgu-kontrol test gönderimi',
    onay: 'on',
    website: '',
    t: String(Date.now() - 10_000),
    locale: 'tr',
  }))
    fd.set(k, v)
  const govde = await encodeReply([{ status: 'idle' }, fd])
  const ofs = boyut(SORGU_LOG)
  const res = await fetch(url('/iletisim'), {
    method: 'POST',
    headers: { 'Next-Action': iletisimEylemi(), Accept: 'text/x-component', ...BASLIK },
    body: govde,
  })
  const metin = await res.text()
  if (res.status !== 200) hata(`form gönderimi → HTTP ${res.status}`)
  const yeni = sorgular(ofs)
  if (yeni.length) hata(`form gönderimi ${yeni.length} sorgu gönderdi:\n${yeni.join('\n')}`)
  if (!metin.includes('"status":"unavailable"'))
    hata(
      `form "unavailable" dönmedi (sunucu RESEND_API_KEY= ile mi başlatıldı?): ${metin.slice(0, 300)}`,
    )
  console.log('✓ form gönderimi: unavailable, 0 sorgu')
}

/** Sahte Raindrop sunucusu: gelen istekleri sayar. */
function raindropSahte() {
  let sayac = 0
  const sunucu = createServer((req, res) => {
    sayac++
    res.setHeader('Content-Type', 'application/json')
    res.end(
      JSON.stringify({
        items: [
          {
            _id: 1000 + sayac,
            title: `Sahte yer imi ${sayac}`,
            excerpt: 'sorgu-kontrol',
            link: 'https://example.com/yer-imi',
            cover: '',
            created: new Date().toISOString(),
          },
        ],
      }),
    )
  })
  return new Promise((resolve) =>
    sunucu.listen(RAINDROP_PORT, '127.0.0.1', () =>
      resolve({ sayi: () => sayac, kapat: () => sunucu.close() }),
    ),
  )
}

const LEX = (t) => ({
  root: {
    type: 'root',
    version: 1,
    direction: 'ltr',
    format: '',
    indent: 0,
    children: [
      {
        type: 'paragraph',
        version: 1,
        direction: 'ltr',
        format: '',
        indent: 0,
        textFormat: 0,
        children: [
          { type: 'text', version: 1, text: t, format: 0, detail: 0, mode: 'normal', style: '' },
        ],
      },
    ],
  },
})

async function main() {
  const raindrop = await raindropSahte()
  const token = await girisYap()
  const temizlik = []

  try {
    // Hazırlık: yayında yazı ve fotoğraf yoksa geçici kayıt (gezinti için). Kayıtlar ısıtmayı tetikler.
    let yazi = (
      await istek(token, 'GET', '/api/yazilar?where[yayinda][equals]=true&limit=1&depth=0')
    ).docs?.[0]
    if (!yazi) {
      yazi = (
        await kaydetVeBekle(() =>
          istek(token, 'POST', '/api/yazilar?locale=tr', {
            baslik: 'Sorgu kontrol yazısı',
            ozet: 'Geçici',
            govde: LEX('Geçici kabul kontrolü yazısı.'),
            kategori: 'yazilim',
            tarih: '2020-01-01',
            yayinda: true,
          }),
        )
      ).sonuc.doc
      temizlik.push(['yazilar', yazi.id])
    }
    let foto = (
      await istek(token, 'GET', '/api/fotograflar?where[yayinda][equals]=true&limit=1&depth=0')
    ).docs?.[0]
    if (!foto) {
      const m = (await istek(token, 'GET', '/api/media?limit=1&depth=0&locale=tr')).docs?.[0]
      if (!m) hata('media boş: önce pnpm seed')
      foto = (
        await kaydetVeBekle(() =>
          istek(token, 'POST', '/api/fotograflar?locale=tr', {
            gorsel: m.id,
            baslik: 'Sorgu kontrol fotoğrafı',
            tarih: '2020-01-01',
            yayinda: true,
          }),
        )
      ).sonuc.doc
      temizlik.push(['fotograflar', foto.id])
    }
    const projeler = (
      await istek(
        token,
        'GET',
        '/api/projeler?where[yayinda][equals]=true&sort=-tarih&limit=1000&depth=0&locale=tr',
      )
    ).docs
    if (projeler.length < 3) hata('en az 3 proje gerekli: önce pnpm seed')
    const fotolar = (
      await istek(
        token,
        'GET',
        '/api/fotograflar?where[yayinda][equals]=true&sort=-tarih&limit=1000&depth=0&locale=tr',
      )
    ).docs
    await sessizlikBekle()

    // Ziyaretçi gezintisinde bir kez üretilmemiş sayfalar olabilir (ör. geçici kayıt): önce bir tur ısıt.
    const gezilen = [
      ...SAYFALAR,
      ...detay('yazi', yazi.slug),
      ...detay('proje', projeler[1].slug),
      ...detay('fotograf', foto.slug),
      ...DURAGAN,
    ]
    for (const p of gezilen) await getHtml(p)
    await sessizlikBekle()

    // 1) Ziyaretçi gezintisi: sıfır sorgu.
    writeFileSync(SORGU_LOG, '')
    for (const p of gezilen) for (let i = 0; i < 3; i++) await getHtml(p)
    const gezinti = sorgular(0)
    if (gezinti.length) hata(`gezinti sırasında ${gezinti.length} sorgu:\n${gezinti.join('\n')}`)
    console.log(`✓ 0 sorgu: ${gezilen.length} adres × 3`)

    // 6) Eski adresler.
    for (const [eski, yeni] of Object.entries(ESKI_ADRESLER)) {
      const res = await fetch(url(eski), { redirect: 'manual', headers: BASLIK })
      const hedef =
        res.headers.get('location') && new URL(res.headers.get('location'), BASE).pathname
      if (res.status !== 308 || hedef !== yeni)
        hata(`${eski} → ${res.status} ${hedef} (beklenen 308 ${yeni})`)
    }
    console.log(`✓ eski adresler: ${Object.keys(ESKI_ADRESLER).length} yönlendirme 308`)

    // 4) İletişim formu.
    await formuGonder()

    // 2) Ortadaki bir projenin adını değiştir; sonra geri yükle.
    const i = 1
    const proje = projeler[i]
    const komsular = [projeler[i - 1], projeler[i + 1]].filter(Boolean).map((p) => p.slug)
    const beklenen = [
      '/projeler',
      '/en/projects',
      '/',
      '/en',
      '/sitemap.xml',
      ...[proje.slug, ...komsular].flatMap((s) => detay('proje', s)),
    ]
    const yeniAd = `${proje.ad} (test)`
    try {
      const { yollar } = await kaydetVeBekle(() =>
        istek(token, 'PATCH', `/api/projeler/${proje.id}?locale=tr`, { ad: yeniAd }),
      )
      ayniKume(yollar, beklenen, 'proje kaydı')
      if (yollar.some((y) => y.startsWith('/yazilar') || y.startsWith('/en/writings')))
        hata('Yazılar yeniden üretildi')
      await sorgusuzZiyaret(['/projeler', '/', ...detay('proje', proje.slug)], yeniAd)
      await sorgusuzZiyaret([...detay('proje', komsular[0])])
      console.log(`✓ proje kaydı yeniledi: ${yollar.join(', ')}`)
    } finally {
      await kaydetVeBekle(() =>
        istek(token, 'PATCH', `/api/projeler/${proje.id}?locale=tr`, { ad: proje.ad }),
      )
      console.log(`  geri yüklendi: "${proje.ad}"`)
    }

    // 3) Bir fotoğrafın notunu değiştir.
    const fi = fotolar.findIndex((f) => f.id === foto.id)
    const fKomsu = [fotolar[fi - 1], fotolar[fi + 1]].filter(Boolean).map((f) => f.slug)
    const fBeklenen = [
      '/fotograflar',
      '/en/photos',
      '/',
      '/en',
      '/sitemap.xml',
      ...[foto.slug, ...fKomsu].flatMap((s) => detay('fotograf', s)),
    ]
    const eskiNot = foto.not ?? null
    try {
      const { yollar } = await kaydetVeBekle(() =>
        istek(token, 'PATCH', `/api/fotograflar/${foto.id}?locale=tr`, {
          not: 'sorgu-kontrol notu',
        }),
      )
      // Yayında tek fotoğraf varsa "Fotoğraflar" menüsünün varlığı da yeniden doğrulanır: bütün sayfalar.
      if (fotolar.length > 1) ayniKume(yollar, fBeklenen, 'fotoğraf kaydı')
      else
        for (const y of fBeklenen)
          if (!yollar.includes(y)) hata(`fotoğraf kaydı ${y} yolunu ısıtmadı`)
      await sorgusuzZiyaret(detay('fotograf', foto.slug), 'sorgu-kontrol notu')
      console.log(`✓ fotoğraf kaydı yeniledi: ${yollar.length} yol`)
    } finally {
      await kaydetVeBekle(() =>
        istek(token, 'PATCH', `/api/fotograflar/${foto.id}?locale=tr`, { not: eskiNot }),
      )
    }

    // 5) Yer imleri: yalnızca `yerimleri` etiketi; ana sayfa Raindrop isteğiyle, sorgusuz üretilir.
    {
      const once = raindrop.sayi()
      const { yollar } = await kaydetVeBekle(() =>
        istek(token, 'POST', '/api/globals/site-ayarlari', { yerImleriniYenile: true }),
      )
      // Kaydın kendisi (panel isteği) sorgu yapar; ısıtma bittikten sonra ölçülür.
      ayniKume(yollar, ['/', '/en'], 'yer imi yenilemesi')
      writeFileSync(SORGU_LOG, '')
      const html = await getHtml('/')
      await getHtml('/en')
      const yeni = sorgular(0)
      if (raindrop.sayi() <= once)
        hata(
          'yer imleri yenilenirken Raindrop isteği görülmedi (sunucu RAINDROP_TOKEN/RAINDROP_API_URL ile mi başlatıldı?)',
        )
      if (!html.includes('Sahte yer imi')) hata('ana sayfa sahte yer imini içermiyor')
      if (yeni.length) hata(`yer imi yenilemesi ${yeni.length} sorgu gönderdi:\n${yeni.join('\n')}`)
      console.log(`✓ yer imleri: ${raindrop.sayi() - once} Raindrop isteği, 0 sorgu`)
    }
  } finally {
    for (const [koleksiyon, id] of temizlik.reverse()) {
      try {
        await kaydetVeBekle(() => istek(token, 'DELETE', `/api/${koleksiyon}/${id}`))
        console.log(`  geçici kayıt silindi: ${koleksiyon}/${id}`)
      } catch (e) {
        console.error(`UYARI: geçici kayıt silinemedi (${koleksiyon}/${id}): ${e.message}`)
      }
    }
    raindrop.kapat()
  }
}

main().then(
  () => process.exit(process.exitCode ?? 0),
  (e) => {
    if (!process.exitCode) console.error(e)
    process.exit(1)
  },
)

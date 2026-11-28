# mustafagenc.info

[![Support Palestine](https://raw.githubusercontent.com/mustafagenc/palestine/refs/heads/main/banners/b-2.svg)](https://github.com/mustafagenc/palestine/blob/main/Support.md)

Mustafa Genç'in kişisel sitesi: yazılım ve hat. Next.js 16 + Payload CMS 3; içerik `/admin` panelinden yönetilir,
ziyaretçi gezintisi veritabanına hiç sorgu göndermez (etiketli önbellek + panel kancalarıyla yenileme).

- **Yığın:** Next.js 16 (App Router), React 19, Payload 3 (Postgres, Lexical), Vercel Blob, Resend, Cal.com, Raindrop
- **Diller:** Türkçe (öneksiz, varsayılan) ve İngilizce (`/en`)
- **Node:** 22+ (`.nvmrc`), **pnpm**

## Yerelde çalıştırma

```bash
nvm use
pnpm install
cp .env.example .env   # değerleri doldurun
createdb mustafagenc && createdb mustafagenc_test
pnpm seed              # yönetici, metinler, görseller, örnek projeler
pnpm dev               # http://localhost:3000, panel /admin
```

Yerel veritabanında şema `push` ile kendiliğinden eşitlenir.

## Komutlar

| Komut | Açıklama |
| --- | --- |
| `pnpm dev` / `pnpm build` / `pnpm start` | Geliştirme, üretim derlemesi, üretim sunucusu |
| `pnpm seed` | Boş veritabanını kurar; tekrar çalıştırınca çift kayıt üretmez |
| `pnpm test` | Birim ve entegrasyon testleri (yalnızca adı `_test` ile biten veritabanında) |
| `pnpm lint`, `pnpm type-check` | ESLint ve TypeScript |
| `pnpm payload migrate:create <ad>` | Şema değişikliği için migration |
| `pnpm sorgu-kontrol` | Kabul betiği: gezintide sıfır SQL sorgusu, kayıt sonrası doğru sayfaların yenilenmesi |

### Kabul betiği

```bash
pnpm build
SORGU_LOG=/tmp/sorgu.log RESEND_API_KEY= RAINDROP_TOKEN=test RAINDROP_API_URL=http://127.0.0.1:4010 pnpm start > /tmp/sunucu.log 2>&1 &
SORGU_LOG=/tmp/sorgu.log SUNUCU_LOG=/tmp/sunucu.log pnpm sorgu-kontrol
```

## Yayın

Site Vercel'de yayındadır (`main` dalı → www.mustafagenc.info; `develop` otomatik yayınlanmaz). Veritabanı Neon
(Postgres), görseller Vercel Blob, e-posta Resend.

**Vercel ortam değişkenleri** (Production ve Preview; `pnpm build` veritabanını sorguladığı için derlemede de gerekir):
`DATABASE_URL` (Neon **pooled** adres), `PAYLOAD_SECRET`, `MG_BLOB_READ_WRITE_TOKEN`, `RESEND_API_KEY`, `RESEND_FROM`,
`RAINDROP_TOKEN`; `SITE_URL` isteğe bağlı. Eski sitenin `NEXT_PUBLIC_*`, Hashnode ve Resend audience değişkenleri silinebilir.

- **İlk kurulum (boş Neon veritabanı):** Neon'un **doğrudan** (adında `-pooler` olmayan) adresiyle
  `DATABASE_URL=<doğrudan adres> pnpm payload migrate`, ardından
  `DATABASE_URL=<doğrudan adres> SEED_UZAK_ONAY=evet pnpm seed`.
- **Şema değişikliği:** `pnpm payload migrate:create <ad>` ile migration oluşturup commitleyin; yayından önce
  `DATABASE_URL=<doğrudan adres> pnpm payload migrate`. Uzak veritabanında `push` kapalıdır; Neon'a bağlıyken `pnpm dev`
  çalıştırmayın.
- **Seed'i canlıda yeniden çalıştırmayın:** paneldeki düzenlemelerin üzerine yazar. `DATABASE_URL` yerel değilse
  `SEED_UZAK_ONAY=evet` olmadan durur.
- **Blob deposu:** Vercel'e bağlı depo canlı sitenin deposudur. Yerelde ayrı bir geliştirme deposu kullanın; canlı
  token'la yerelde görsel silmek canlıdaki dosyayı da siler.
- **Eski adresler:** `/blogs/*`, `/projects/*`, `/tr/*`, `/work`, `/contact`, `/meet`, `/privacy` yeni adreslerine 308 ile
  yönlenir (`src/lib/redirects.ts`).

## Lisans

MIT

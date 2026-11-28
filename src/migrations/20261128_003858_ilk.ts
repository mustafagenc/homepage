import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."_locales" AS ENUM('tr', 'en');
  CREATE TYPE "public"."enum_yazilar_kategori" AS ENUM('yazilim', 'hat');
  CREATE TYPE "public"."enum_yazilar_metin_dili" AS ENUM('tr', 'en');
  CREATE TYPE "public"."enum_projeler_suzgec" AS ENUM('typescript', 'csharp', 'rust', 'diger');
  CREATE TYPE "public"."enum_projeler_durum" AS ENUM('gelistiriliyor', 'tamamlandi', 'arsiv');
  CREATE TYPE "public"."enum_projeler_metin_dili" AS ENUM('tr', 'en');
  CREATE TABLE "users_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "users" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"email" varchar NOT NULL,
  	"reset_password_token" varchar,
  	"reset_password_expiration" timestamp(3) with time zone,
  	"salt" varchar,
  	"hash" varchar,
  	"reset_password_requested_at" timestamp(3) with time zone,
  	"login_attempts" numeric DEFAULT 0,
  	"lock_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "media" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"prefix" varchar DEFAULT '',
  	"_objectkey" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric
  );
  
  CREATE TABLE "media_locales" (
  	"alt" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "yazilar" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"slug" varchar,
  	"kategori" "enum_yazilar_kategori" DEFAULT 'yazilim' NOT NULL,
  	"tarih" timestamp(3) with time zone NOT NULL,
  	"okuma_suresi" numeric,
  	"metin_dili" "enum_yazilar_metin_dili" DEFAULT 'tr',
  	"kapak_id" integer,
  	"yayinda" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "yazilar_locales" (
  	"baslik" varchar,
  	"ozet" varchar,
  	"govde" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "yazilar_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "projeler" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"slug" varchar,
  	"ana_dil" varchar,
  	"suzgec" "enum_projeler_suzgec" DEFAULT 'typescript' NOT NULL,
  	"durum" "enum_projeler_durum" DEFAULT 'gelistiriliyor' NOT NULL,
  	"site_url" varchar,
  	"github_url" varchar,
  	"kapak_id" integer,
  	"one_cikan" boolean DEFAULT false,
  	"tarih" timestamp(3) with time zone NOT NULL,
  	"metin_dili" "enum_projeler_metin_dili" DEFAULT 'tr',
  	"yayinda" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "projeler_locales" (
  	"ad" varchar,
  	"kisa_aciklama" varchar,
  	"govde" jsonb,
  	"tur" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "projeler_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "projeler_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer,
  	"yazilar_id" integer
  );
  
  CREATE TABLE "fotograflar" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"gorsel_id" integer NOT NULL,
  	"slug" varchar,
  	"tarih" timestamp(3) with time zone NOT NULL,
  	"yayinda" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "fotograflar_locales" (
  	"baslik" varchar,
  	"not" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "fotograflar_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"fotograf_etiketleri_id" integer
  );
  
  CREATE TABLE "fotograf_etiketleri" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"slug" varchar,
  	"sira" numeric DEFAULT 0,
  	"hat_mi" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "fotograf_etiketleri_locales" (
  	"ad" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "payload_kv" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"data" jsonb NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"global_slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer,
  	"media_id" integer,
  	"yazilar_id" integer,
  	"projeler_id" integer,
  	"fotograflar_id" integer,
  	"fotograf_etiketleri_id" integer
  );
  
  CREATE TABLE "payload_preferences" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"value" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_preferences_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer
  );
  
  CREATE TABLE "payload_migrations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"batch" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "anasayfa_bilgi_kartlari" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"anahtar" varchar NOT NULL,
  	"logo_id" integer,
  	"url" varchar
  );
  
  CREATE TABLE "anasayfa_bilgi_kartlari_locales" (
  	"baslik" varchar NOT NULL,
  	"aciklama" varchar,
  	"tarih_metni" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "anasayfa" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"portre_id" integer,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "anasayfa_locales" (
  	"selam" varchar NOT NULL,
  	"unvan" varchar,
  	"giris" jsonb,
  	"meta_baslik" varchar,
  	"meta_aciklama" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "iletisim_konular" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"anahtar" varchar NOT NULL
  );
  
  CREATE TABLE "iletisim_konular_locales" (
  	"ad" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "iletisim" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "iletisim_locales" (
  	"baslik" varchar NOT NULL,
  	"aciklama" varchar,
  	"metinler_form_baslik" varchar,
  	"metinler_form_ad" varchar,
  	"metinler_form_ad_yer" varchar,
  	"metinler_form_eposta" varchar,
  	"metinler_form_eposta_yer" varchar,
  	"metinler_form_konu" varchar,
  	"metinler_form_mesaj" varchar,
  	"metinler_form_mesaj_yer" varchar,
  	"metinler_form_onay_baglanti" varchar,
  	"metinler_form_onay_metin" varchar,
  	"metinler_form_gonder" varchar,
  	"metinler_form_gonderiliyor" varchar,
  	"metinler_form_ipucu" varchar,
  	"metinler_form_basari_baslik" varchar,
  	"metinler_form_basari_metin" varchar,
  	"metinler_form_ad_hata" varchar,
  	"metinler_form_eposta_hata" varchar,
  	"metinler_form_konu_hata" varchar,
  	"metinler_form_mesaj_hata" varchar,
  	"metinler_form_onay_hata" varchar,
  	"metinler_form_hata" varchar,
  	"metinler_form_kullanilamaz" varchar,
  	"metinler_gorusme_baslik" varchar,
  	"metinler_gorusme_aciklama" varchar,
  	"metinler_gorusme_ac" varchar,
  	"metinler_aydinlatma_baslik" varchar,
  	"metinler_iletisime_don" varchar,
  	"aydinlatma_metni" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "site_ayarlari" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"sosyal_github" varchar,
  	"sosyal_linkedin" varchar,
  	"sosyal_instagram" varchar,
  	"form_hedef_eposta" varchar,
  	"cal_link" varchar DEFAULT 'mustafagenc/15min',
  	"raindrop_koleksiyon" numeric DEFAULT 53949043,
  	"yer_imlerini_yenile" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "ui_metinleri" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "ui_metinleri_locales" (
  	"logo_ek" varchar,
  	"nav_yazilar" varchar,
  	"nav_projeler" varchar,
  	"nav_fotograflar" varchar,
  	"nav_iletisim" varchar,
  	"ana_menu" varchar,
  	"telif" varchar,
  	"hepsi" varchar,
  	"suz_yazilar" varchar,
  	"suz_projeler" varchar,
  	"suz_fotograflar" varchar,
  	"suz_yer_imleri" varchar,
  	"yazilim" varchar,
  	"hat" varchar,
  	"tur_yazi" varchar,
  	"tur_proje" varchar,
  	"tur_fotograf" varchar,
  	"tur_yer_imi" varchar,
  	"son_paylasimlar" varchar,
  	"daha_fazla" varchar,
  	"okuma_kisa" varchar,
  	"okuma_uzun" varchar,
  	"yazilar_baslik" varchar,
  	"yazilar_aciklama" varchar,
  	"yazilar_ara" varchar,
  	"yazilar_bos" varchar,
  	"geri_yazilar" varchar,
  	"bu_yazida" varchar,
  	"paylas" varchar,
  	"baglantiyi_kopyala" varchar,
  	"kopyalandi" varchar,
  	"onceki" varchar,
  	"sonraki" varchar,
  	"projeler_baslik" varchar,
  	"projeler_aciklama" varchar,
  	"proje_sayaci" varchar,
  	"one_cikan" varchar,
  	"geri_projeler" varchar,
  	"siteyi_ac" varchar,
  	"kunye_tur" varchar,
  	"kunye_teknolojiler" varchar,
  	"kunye_durum" varchar,
  	"durum_gelistiriliyor" varchar,
  	"durum_tamamlandi" varchar,
  	"durum_arsiv" varchar,
  	"ekran_goruntuleri" varchar,
  	"ilgili_yazilar" varchar,
  	"fotograflar_baslik" varchar,
  	"fotograflar_aciklama" varchar,
  	"fotograf_sayaci" varchar,
  	"geri_fotograflar" varchar,
  	"kapat" varchar,
  	"bulunamadi_baslik" varchar,
  	"bulunamadi_metin" varchar,
  	"ana_sayfaya_don" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  ALTER TABLE "users_sessions" ADD CONSTRAINT "users_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "media_locales" ADD CONSTRAINT "media_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "yazilar" ADD CONSTRAINT "yazilar_kapak_id_media_id_fk" FOREIGN KEY ("kapak_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "yazilar_locales" ADD CONSTRAINT "yazilar_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."yazilar"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "yazilar_texts" ADD CONSTRAINT "yazilar_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."yazilar"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projeler" ADD CONSTRAINT "projeler_kapak_id_media_id_fk" FOREIGN KEY ("kapak_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projeler_locales" ADD CONSTRAINT "projeler_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projeler"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projeler_texts" ADD CONSTRAINT "projeler_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."projeler"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projeler_rels" ADD CONSTRAINT "projeler_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."projeler"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projeler_rels" ADD CONSTRAINT "projeler_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projeler_rels" ADD CONSTRAINT "projeler_rels_yazilar_fk" FOREIGN KEY ("yazilar_id") REFERENCES "public"."yazilar"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fotograflar" ADD CONSTRAINT "fotograflar_gorsel_id_media_id_fk" FOREIGN KEY ("gorsel_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "fotograflar_locales" ADD CONSTRAINT "fotograflar_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."fotograflar"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fotograflar_rels" ADD CONSTRAINT "fotograflar_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."fotograflar"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fotograflar_rels" ADD CONSTRAINT "fotograflar_rels_fotograf_etiketleri_fk" FOREIGN KEY ("fotograf_etiketleri_id") REFERENCES "public"."fotograf_etiketleri"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "fotograf_etiketleri_locales" ADD CONSTRAINT "fotograf_etiketleri_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."fotograf_etiketleri"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_yazilar_fk" FOREIGN KEY ("yazilar_id") REFERENCES "public"."yazilar"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_projeler_fk" FOREIGN KEY ("projeler_id") REFERENCES "public"."projeler"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_fotograflar_fk" FOREIGN KEY ("fotograflar_id") REFERENCES "public"."fotograflar"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_fotograf_etiketleri_fk" FOREIGN KEY ("fotograf_etiketleri_id") REFERENCES "public"."fotograf_etiketleri"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "anasayfa_bilgi_kartlari" ADD CONSTRAINT "anasayfa_bilgi_kartlari_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "anasayfa_bilgi_kartlari" ADD CONSTRAINT "anasayfa_bilgi_kartlari_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."anasayfa"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "anasayfa_bilgi_kartlari_locales" ADD CONSTRAINT "anasayfa_bilgi_kartlari_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."anasayfa_bilgi_kartlari"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "anasayfa" ADD CONSTRAINT "anasayfa_portre_id_media_id_fk" FOREIGN KEY ("portre_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "anasayfa_locales" ADD CONSTRAINT "anasayfa_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."anasayfa"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "iletisim_konular" ADD CONSTRAINT "iletisim_konular_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."iletisim"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "iletisim_konular_locales" ADD CONSTRAINT "iletisim_konular_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."iletisim_konular"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "iletisim_locales" ADD CONSTRAINT "iletisim_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."iletisim"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "ui_metinleri_locales" ADD CONSTRAINT "ui_metinleri_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."ui_metinleri"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "users_sessions_order_idx" ON "users_sessions" USING btree ("_order");
  CREATE INDEX "users_sessions_parent_id_idx" ON "users_sessions" USING btree ("_parent_id");
  CREATE INDEX "users_updated_at_idx" ON "users" USING btree ("updated_at");
  CREATE INDEX "users_created_at_idx" ON "users" USING btree ("created_at");
  CREATE UNIQUE INDEX "users_email_idx" ON "users" USING btree ("email");
  CREATE INDEX "media_updated_at_idx" ON "media" USING btree ("updated_at");
  CREATE INDEX "media_created_at_idx" ON "media" USING btree ("created_at");
  CREATE UNIQUE INDEX "media_filename_idx" ON "media" USING btree ("filename");
  CREATE UNIQUE INDEX "media_locales_locale_parent_id_unique" ON "media_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "media_locales_parent_id_idx" ON "media_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "yazilar_slug_idx" ON "yazilar" USING btree ("slug");
  CREATE INDEX "yazilar_tarih_idx" ON "yazilar" USING btree ("tarih");
  CREATE INDEX "yazilar_kapak_idx" ON "yazilar" USING btree ("kapak_id");
  CREATE INDEX "yazilar_yayinda_idx" ON "yazilar" USING btree ("yayinda");
  CREATE INDEX "yazilar_updated_at_idx" ON "yazilar" USING btree ("updated_at");
  CREATE INDEX "yazilar_created_at_idx" ON "yazilar" USING btree ("created_at");
  CREATE UNIQUE INDEX "yazilar_locales_locale_parent_id_unique" ON "yazilar_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "yazilar_locales_parent_id_idx" ON "yazilar_locales" USING btree ("_parent_id");
  CREATE INDEX "yazilar_texts_order_parent" ON "yazilar_texts" USING btree ("order","parent_id");
  CREATE UNIQUE INDEX "projeler_slug_idx" ON "projeler" USING btree ("slug");
  CREATE INDEX "projeler_kapak_idx" ON "projeler" USING btree ("kapak_id");
  CREATE INDEX "projeler_tarih_idx" ON "projeler" USING btree ("tarih");
  CREATE INDEX "projeler_yayinda_idx" ON "projeler" USING btree ("yayinda");
  CREATE INDEX "projeler_updated_at_idx" ON "projeler" USING btree ("updated_at");
  CREATE INDEX "projeler_created_at_idx" ON "projeler" USING btree ("created_at");
  CREATE UNIQUE INDEX "projeler_locales_locale_parent_id_unique" ON "projeler_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "projeler_locales_parent_id_idx" ON "projeler_locales" USING btree ("_parent_id");
  CREATE INDEX "projeler_texts_order_parent" ON "projeler_texts" USING btree ("order","parent_id");
  CREATE INDEX "projeler_rels_order_idx" ON "projeler_rels" USING btree ("order");
  CREATE INDEX "projeler_rels_parent_idx" ON "projeler_rels" USING btree ("parent_id");
  CREATE INDEX "projeler_rels_path_idx" ON "projeler_rels" USING btree ("path");
  CREATE INDEX "projeler_rels_media_id_idx" ON "projeler_rels" USING btree ("media_id");
  CREATE INDEX "projeler_rels_yazilar_id_idx" ON "projeler_rels" USING btree ("yazilar_id");
  CREATE INDEX "fotograflar_gorsel_idx" ON "fotograflar" USING btree ("gorsel_id");
  CREATE UNIQUE INDEX "fotograflar_slug_idx" ON "fotograflar" USING btree ("slug");
  CREATE INDEX "fotograflar_tarih_idx" ON "fotograflar" USING btree ("tarih");
  CREATE INDEX "fotograflar_yayinda_idx" ON "fotograflar" USING btree ("yayinda");
  CREATE INDEX "fotograflar_updated_at_idx" ON "fotograflar" USING btree ("updated_at");
  CREATE INDEX "fotograflar_created_at_idx" ON "fotograflar" USING btree ("created_at");
  CREATE UNIQUE INDEX "fotograflar_locales_locale_parent_id_unique" ON "fotograflar_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "fotograflar_locales_parent_id_idx" ON "fotograflar_locales" USING btree ("_parent_id");
  CREATE INDEX "fotograflar_rels_order_idx" ON "fotograflar_rels" USING btree ("order");
  CREATE INDEX "fotograflar_rels_parent_idx" ON "fotograflar_rels" USING btree ("parent_id");
  CREATE INDEX "fotograflar_rels_path_idx" ON "fotograflar_rels" USING btree ("path");
  CREATE INDEX "fotograflar_rels_fotograf_etiketleri_id_idx" ON "fotograflar_rels" USING btree ("fotograf_etiketleri_id");
  CREATE UNIQUE INDEX "fotograf_etiketleri_slug_idx" ON "fotograf_etiketleri" USING btree ("slug");
  CREATE INDEX "fotograf_etiketleri_updated_at_idx" ON "fotograf_etiketleri" USING btree ("updated_at");
  CREATE INDEX "fotograf_etiketleri_created_at_idx" ON "fotograf_etiketleri" USING btree ("created_at");
  CREATE UNIQUE INDEX "fotograf_etiketleri_locales_locale_parent_id_unique" ON "fotograf_etiketleri_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "fotograf_etiketleri_locales_parent_id_idx" ON "fotograf_etiketleri_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "payload_kv" USING btree ("key");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_users_id_idx" ON "payload_locked_documents_rels" USING btree ("users_id");
  CREATE INDEX "payload_locked_documents_rels_media_id_idx" ON "payload_locked_documents_rels" USING btree ("media_id");
  CREATE INDEX "payload_locked_documents_rels_yazilar_id_idx" ON "payload_locked_documents_rels" USING btree ("yazilar_id");
  CREATE INDEX "payload_locked_documents_rels_projeler_id_idx" ON "payload_locked_documents_rels" USING btree ("projeler_id");
  CREATE INDEX "payload_locked_documents_rels_fotograflar_id_idx" ON "payload_locked_documents_rels" USING btree ("fotograflar_id");
  CREATE INDEX "payload_locked_documents_rels_fotograf_etiketleri_id_idx" ON "payload_locked_documents_rels" USING btree ("fotograf_etiketleri_id");
  CREATE INDEX "payload_preferences_key_idx" ON "payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_users_id_idx" ON "payload_preferences_rels" USING btree ("users_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "payload_migrations" USING btree ("created_at");
  CREATE INDEX "anasayfa_bilgi_kartlari_order_idx" ON "anasayfa_bilgi_kartlari" USING btree ("_order");
  CREATE INDEX "anasayfa_bilgi_kartlari_parent_id_idx" ON "anasayfa_bilgi_kartlari" USING btree ("_parent_id");
  CREATE INDEX "anasayfa_bilgi_kartlari_logo_idx" ON "anasayfa_bilgi_kartlari" USING btree ("logo_id");
  CREATE UNIQUE INDEX "anasayfa_bilgi_kartlari_locales_locale_parent_id_unique" ON "anasayfa_bilgi_kartlari_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "anasayfa_bilgi_kartlari_locales_parent_id_idx" ON "anasayfa_bilgi_kartlari_locales" USING btree ("_parent_id");
  CREATE INDEX "anasayfa_portre_idx" ON "anasayfa" USING btree ("portre_id");
  CREATE UNIQUE INDEX "anasayfa_locales_locale_parent_id_unique" ON "anasayfa_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "anasayfa_locales_parent_id_idx" ON "anasayfa_locales" USING btree ("_parent_id");
  CREATE INDEX "iletisim_konular_order_idx" ON "iletisim_konular" USING btree ("_order");
  CREATE INDEX "iletisim_konular_parent_id_idx" ON "iletisim_konular" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "iletisim_konular_locales_locale_parent_id_unique" ON "iletisim_konular_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "iletisim_konular_locales_parent_id_idx" ON "iletisim_konular_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "iletisim_locales_locale_parent_id_unique" ON "iletisim_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "iletisim_locales_parent_id_idx" ON "iletisim_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "ui_metinleri_locales_locale_parent_id_unique" ON "ui_metinleri_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "ui_metinleri_locales_parent_id_idx" ON "ui_metinleri_locales" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "users_sessions" CASCADE;
  DROP TABLE "users" CASCADE;
  DROP TABLE "media" CASCADE;
  DROP TABLE "media_locales" CASCADE;
  DROP TABLE "yazilar" CASCADE;
  DROP TABLE "yazilar_locales" CASCADE;
  DROP TABLE "yazilar_texts" CASCADE;
  DROP TABLE "projeler" CASCADE;
  DROP TABLE "projeler_locales" CASCADE;
  DROP TABLE "projeler_texts" CASCADE;
  DROP TABLE "projeler_rels" CASCADE;
  DROP TABLE "fotograflar" CASCADE;
  DROP TABLE "fotograflar_locales" CASCADE;
  DROP TABLE "fotograflar_rels" CASCADE;
  DROP TABLE "fotograf_etiketleri" CASCADE;
  DROP TABLE "fotograf_etiketleri_locales" CASCADE;
  DROP TABLE "payload_kv" CASCADE;
  DROP TABLE "payload_locked_documents" CASCADE;
  DROP TABLE "payload_locked_documents_rels" CASCADE;
  DROP TABLE "payload_preferences" CASCADE;
  DROP TABLE "payload_preferences_rels" CASCADE;
  DROP TABLE "payload_migrations" CASCADE;
  DROP TABLE "anasayfa_bilgi_kartlari" CASCADE;
  DROP TABLE "anasayfa_bilgi_kartlari_locales" CASCADE;
  DROP TABLE "anasayfa" CASCADE;
  DROP TABLE "anasayfa_locales" CASCADE;
  DROP TABLE "iletisim_konular" CASCADE;
  DROP TABLE "iletisim_konular_locales" CASCADE;
  DROP TABLE "iletisim" CASCADE;
  DROP TABLE "iletisim_locales" CASCADE;
  DROP TABLE "site_ayarlari" CASCADE;
  DROP TABLE "ui_metinleri" CASCADE;
  DROP TABLE "ui_metinleri_locales" CASCADE;
  DROP TYPE "public"."_locales";
  DROP TYPE "public"."enum_yazilar_kategori";
  DROP TYPE "public"."enum_yazilar_metin_dili";
  DROP TYPE "public"."enum_projeler_suzgec";
  DROP TYPE "public"."enum_projeler_durum";
  DROP TYPE "public"."enum_projeler_metin_dili";`)
}

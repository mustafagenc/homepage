import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * Projelerin süzgeci tek değerden çok değere (Swift + Kotlin gibi) geçer; Swift, Kotlin, React Native ve
 * Flutter eklenir. Mevcut tek değer yeni tabloya taşınır (Payload'un ürettiği hâli sütunu doğrudan siliyordu).
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  ALTER TYPE "public"."enum_projeler_suzgec" ADD VALUE 'swift' BEFORE 'diger';
  ALTER TYPE "public"."enum_projeler_suzgec" ADD VALUE 'kotlin' BEFORE 'diger';
  ALTER TYPE "public"."enum_projeler_suzgec" ADD VALUE 'react-native' BEFORE 'diger';
  ALTER TYPE "public"."enum_projeler_suzgec" ADD VALUE 'flutter' BEFORE 'diger';
  CREATE TABLE "projeler_suzgec" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_projeler_suzgec",
  	"id" serial PRIMARY KEY NOT NULL
  );

  ALTER TABLE "projeler_suzgec" ADD CONSTRAINT "projeler_suzgec_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."projeler"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "projeler_suzgec_order_idx" ON "projeler_suzgec" USING btree ("order");
  CREATE INDEX "projeler_suzgec_parent_idx" ON "projeler_suzgec" USING btree ("parent_id");
  INSERT INTO "projeler_suzgec" ("order", "parent_id", "value") SELECT 1, "id", "suzgec" FROM "projeler";
  ALTER TABLE "projeler" DROP COLUMN "suzgec";`)
}

/** Geri alma: her projenin ilk süzgeci tek değere döner; yeni değerler 'diger' olur. */
export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  CREATE TYPE "public"."enum_projeler_suzgec_eski" AS ENUM('typescript', 'csharp', 'rust', 'diger');
  ALTER TABLE "projeler" ADD COLUMN "suzgec" "enum_projeler_suzgec_eski" DEFAULT 'typescript' NOT NULL;
  UPDATE "projeler" p SET "suzgec" = CASE
    WHEN s."value"::text IN ('typescript', 'csharp', 'rust', 'diger') THEN s."value"::text::"enum_projeler_suzgec_eski"
    ELSE 'diger' END
  FROM (SELECT DISTINCT ON ("parent_id") "parent_id", "value" FROM "projeler_suzgec" ORDER BY "parent_id", "order") s
  WHERE s."parent_id" = p."id";
  DROP TABLE "projeler_suzgec" CASCADE;
  DROP TYPE "public"."enum_projeler_suzgec";
  ALTER TYPE "public"."enum_projeler_suzgec_eski" RENAME TO "enum_projeler_suzgec";`)
}

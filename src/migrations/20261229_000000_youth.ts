import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

/**
 * Global «Jóvenes». Delta escrito a mano, con los nombres que Payload le da a
 * un global con uploads y relaciones `hasMany` (copiados de `sectors_rels`).
 * Solo agrega tablas: no toca ninguna existente.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    CREATE TABLE "youth" (
      "id" serial PRIMARY KEY NOT NULL,
      "hero_image_id" integer,
      "eyebrow" varchar,
      "title" varchar,
      "emphasis" varchar,
      "lead" varchar,
      "whatsapp" varchar,
      "instagram" varchar,
      "facebook" varchar,
      "groups_intro" varchar,
      "updated_at" timestamp(3) with time zone,
      "created_at" timestamp(3) with time zone
    );
    CREATE TABLE "youth_rels" (
      "id" serial PRIMARY KEY NOT NULL,
      "order" integer,
      "parent_id" integer NOT NULL,
      "path" varchar NOT NULL,
      "groups_id" integer,
      "media_id" integer
    );
    ALTER TABLE "youth" ADD CONSTRAINT "youth_hero_image_id_media_id_fk"
      FOREIGN KEY ("hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
    ALTER TABLE "youth_rels" ADD CONSTRAINT "youth_rels_parent_fk"
      FOREIGN KEY ("parent_id") REFERENCES "public"."youth"("id") ON DELETE cascade ON UPDATE no action;
    ALTER TABLE "youth_rels" ADD CONSTRAINT "youth_rels_groups_fk"
      FOREIGN KEY ("groups_id") REFERENCES "public"."groups"("id") ON DELETE cascade ON UPDATE no action;
    ALTER TABLE "youth_rels" ADD CONSTRAINT "youth_rels_media_fk"
      FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
    CREATE INDEX "youth_hero_image_idx" ON "youth" USING btree ("hero_image_id");
    CREATE INDEX "youth_rels_order_idx" ON "youth_rels" USING btree ("order");
    CREATE INDEX "youth_rels_parent_idx" ON "youth_rels" USING btree ("parent_id");
    CREATE INDEX "youth_rels_path_idx" ON "youth_rels" USING btree ("path");
    CREATE INDEX "youth_rels_groups_id_idx" ON "youth_rels" USING btree ("groups_id");
    CREATE INDEX "youth_rels_media_id_idx" ON "youth_rels" USING btree ("media_id");

    -- Como el resto: los visitantes leen por Payload, nunca por la Data API.
    ALTER TABLE "youth" ENABLE ROW LEVEL SECURITY;
    ALTER TABLE "youth_rels" ENABLE ROW LEVEL SECURITY;
    REVOKE ALL ON TABLE "youth", "youth_rels" FROM anon, authenticated;
    REVOKE ALL ON SEQUENCE "youth_id_seq", "youth_rels_id_seq" FROM anon, authenticated;
  `)
}

/** Solo para una reversión deliberada: borra lo cargado en «Jóvenes». */
export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`DROP TABLE "youth_rels"; DROP TABLE "youth";`)
}

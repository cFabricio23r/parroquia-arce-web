import 'dotenv/config'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { getPayload } from 'payload'
import { postgresAdapter } from '@payloadcms/db-postgres'
import config from '../src/payload.config.js'
import { richText } from '../src/lib/calendarization-2026-events.js'
import type { Event } from '../src/payload-types.js'

/**
 * Crea o actualiza actividades (`events`) y sus portadas desde un JSON.
 *
 *   Simulación:  npx tsx scripts/apply-events-manifest.ts <archivo.json>
 *   De verdad:   SEED_CONFIRM=cargar npx tsx scripts/apply-events-manifest.ts <archivo.json>
 *
 * Se puede repetir: los eventos se buscan por `slug` y las imágenes por nombre de
 * archivo. Nunca borra. Antes de escribir guarda los eventos tocados en
 * `<archivo>.antes-<fecha>.json`.
 *
 * `create`: solo se crea si el slug no existe (no pisa lo editado en /admin).
 * `update`: el slug debe existir; cambia solo los campos que trae. `lead` son los
 * párrafos de arriba; se conservan los de "Dirigido a:" y "Responsable:".
 * Las rutas de las imágenes son relativas a la carpeta del JSON.
 */
type Fields = Partial<
  Pick<Event, 'title' | 'eventType' | 'startsAt' | 'endsAt' | 'locationName' | 'sector' | 'status'>
>
type Manifest = {
  media?: { file: string; filename: string; alt: string; credit?: string }[]
  create?: ({ slug: string; paragraphs: string[]; cover?: string } & Fields)[]
  update?: ({ slug: string; lead?: string[]; cover?: string } & Fields)[]
}

const file = process.argv[2]
if (!file) throw new Error('Falta la ruta del JSON')
const manifest = JSON.parse(readFileSync(file, 'utf8')) as Manifest
const { media = [], create = [], update = [] } = manifest
const write = process.env.SEED_CONFIRM === 'cargar'

const slugs = [...create, ...update].map((e) => e.slug)
const repeated = slugs.filter((s, i) => slugs.indexOf(s) !== i)
if (repeated.length) throw new Error(`Slugs repetidos: ${repeated.join(', ')}`)
for (const m of media) {
  if (!m.alt.trim()) throw new Error(`Imagen sin alt: ${m.filename}`)
  if (!existsSync(path.resolve(path.dirname(file), m.file))) throw new Error(`No existe ${m.file}`)
}
for (const e of [...create, ...update]) {
  if (e.cover && !media.some((m) => m.filename === e.cover)) throw new Error(`${e.slug}: portada sin declarar`)
}

// La base es la de producción: `push: false` para que el script nunca toque el esquema.
const resolved = await config
resolved.db = {
  ...postgresAdapter({ pool: { connectionString: process.env.DATABASE_URL }, push: false }),
  allowIDOnCreate: false,
  defaultIDType: 'number',
  name: 'postgres',
}
const payload = await getPayload({ config: resolved })

const found = await payload.find({
  collection: 'events',
  where: { slug: { in: slugs } },
  pagination: false,
  depth: 0,
  overrideAccess: true,
})
const bySlug = new Map(found.docs.map((d) => [d.slug, d]))
const missing = update.filter((e) => !bySlug.has(e.slug))
if (missing.length) throw new Error(`No existen: ${missing.map((e) => e.slug).join(', ')}`)
const toCreate = create.filter((e) => !bySlug.has(e.slug))
console.log(`imágenes=${media.length} crear=${toCreate.length} (ya estaban ${create.length - toCreate.length}) actualizar=${update.length}`)
if (!write) {
  console.log('[SIMULACIÓN] No se escribió nada. Para cargar: SEED_CONFIRM=cargar')
  process.exit(0)
}
writeFileSync(`${file}.antes-${Date.now()}.json`, JSON.stringify(found.docs, null, 2))

const mediaIds = new Map<string, number>()
for (const m of media) {
  const existing = await payload.find({
    collection: 'media',
    where: { filename: { equals: m.filename } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  const data = readFileSync(path.resolve(path.dirname(file), m.file))
  const doc =
    existing.docs[0] ??
    (await payload.create({
      collection: 'media',
      data: { alt: m.alt, credit: m.credit },
      file: { data, name: m.filename, mimetype: m.filename.endsWith('.png') ? 'image/png' : 'image/jpeg', size: data.length },
      overrideAccess: true,
    }))
  mediaIds.set(m.filename, doc.id)
}

const now = new Date().toISOString()
const createOne = ({ paragraphs, cover, ...fields }: (typeof create)[number]) =>
  payload.create({
    collection: 'events',
    data: {
      status: 'published',
      ...fields,
      description: richText(paragraphs),
      ...(cover ? { cover: mediaIds.get(cover) } : {}),
      publishedAt: now,
      isFeatured: false,
    } as Omit<Event, 'id' | 'createdAt' | 'updatedAt'>,
    overrideAccess: true,
  })
// De a 6: más rápido que uno por uno, sin agotar las conexiones del pooler.
for (let i = 0; i < toCreate.length; i += 6) {
  await Promise.all(toCreate.slice(i, i + 6).map(createOne))
}

const paragraphsOf = (event: Event) =>
  (event.description?.root.children ?? []).map((node) =>
    ((node as { children?: { text?: string }[] }).children ?? []).map((c) => c.text ?? '').join(''),
  )
for (const { slug, lead, cover, ...fields } of update) {
  const current = bySlug.get(slug) as Event
  const kept = paragraphsOf(current).filter((p) => /^(Dirigido a|Responsable):/.test(p))
  await payload.update({
    collection: 'events',
    id: current.id,
    data: {
      ...fields,
      ...(lead ? { description: richText([...lead, ...kept]) } : {}),
      ...(cover ? { cover: mediaIds.get(cover) } : {}),
    },
    overrideAccess: true,
  })
}

const check = await payload.count({ collection: 'events', where: { slug: { in: slugs } }, overrideAccess: true })
console.log(`LISTO eventos=${check.totalDocs}/${slugs.length} imágenes=${mediaIds.size}`)
process.exit(check.totalDocs === slugs.length ? 0 : 1)

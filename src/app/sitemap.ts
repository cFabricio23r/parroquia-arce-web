import type { MetadataRoute } from 'next'
import { getPayload } from 'payload'
import config from '@/payload.config'
import { SITE_URL } from '@/lib/site-url'
import { hasBodyText, isPastEvent } from '@/lib/seo'

// Mapa del sitio para Google: paginas fijas y lo publicado en el CMS que vale
// la pena buscar (ver `include`).
export const revalidate = 3600

const STATIC_PATHS = [
  '',
  '/horarios',
  '/sectores',
  '/grupos',
  '/jovenes',
  '/eventos',
  '/noticias',
  '/sacerdotes',
  '/radio',
  '/reflexiones',
  '/actividad',
  '/contacto',
  '/app',
  '/privacidad',
]

type Collection = 'sectors' | 'groups' | 'news' | 'events' | 'reflections' | 'formation'
const DYNAMIC: [Collection, string][] = [
  ['sectors', '/sectores'],
  ['groups', '/grupos'],
  ['news', '/noticias'],
  ['events', '/eventos'],
  ['reflections', '/reflexiones'],
  ['formation', '/formacion'],
]

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = STATIC_PATHS.map((path) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: path === '' ? 'daily' : 'weekly',
    priority: path === '' ? 1 : 0.7,
  }))

  try {
    const payload = await getPayload({ config: await config })
    // Los horarios y el contacto cambian desde /admin: Google vuelve a leerlos
    // cuando ve una fecha nueva.
    const contact = await payload.findGlobal({ slug: 'contact', depth: 0 })
    if (contact.updatedAt) {
      for (const entry of entries) {
        if (/\/(horarios|contacto)$/.test(entry.url))
          entry.lastModified = new Date(contact.updatedAt)
      }
    }
    for (const [collection, base] of DYNAMIC) {
      const res = await payload.find({
        collection,
        where: { status: { equals: 'published' } },
        limit: 5000,
        depth: 0,
        pagination: false,
        select: SELECT[collection],
      })
      const docs = (res.docs as SitemapDoc[]).filter((doc) => include(collection, doc))
      // Sin reflexiones publicadas la pagina solo dice "todavia no hay": fuera.
      if (collection === 'reflections' && docs.length === 0) {
        const i = entries.findIndex((e) => e.url === `${SITE_URL}/reflexiones`)
        if (i >= 0) entries.splice(i, 1)
      }
      for (const doc of docs) {
        if (!doc.slug) continue
        entries.push({
          url: `${SITE_URL}${base}/${doc.slug}`,
          lastModified: doc.updatedAt ? new Date(doc.updatedAt) : undefined,
          changeFrequency: 'weekly',
          priority: 0.5,
        })
      }
    }
  } catch {
    // Si la base no responde, al menos se publican las paginas fijas.
  }
  return entries
}

type SitemapDoc = {
  slug?: string | null
  updatedAt?: string
  startsAt?: string
  endsAt?: string | null
  description?: unknown
  history?: unknown
}

const BASE_SELECT = { slug: true, updatedAt: true } as const
const SELECT: Record<Collection, Record<string, true>> = {
  sectors: { ...BASE_SELECT, description: true, history: true },
  groups: { ...BASE_SELECT, description: true, history: true },
  news: BASE_SELECT,
  events: { ...BASE_SELECT, startsAt: true, endsAt: true },
  reflections: BASE_SELECT,
  formation: BASE_SELECT,
}

/**
 * Que paginas se ofrecen a Google. Las mismas reglas que usan las paginas para
 * ponerse `noindex` (src/lib/seo.ts): eventos que ya pasaron y sectores o
 * grupos que todavia no tienen texto quedan afuera.
 */
function include(collection: Collection, doc: SitemapDoc): boolean {
  if (collection === 'events') {
    return (
      Boolean(doc.startsAt) &&
      !isPastEvent({ startsAt: doc.startsAt as string, endsAt: doc.endsAt })
    )
  }
  if (collection === 'sectors' || collection === 'groups') return hasBodyText(doc)
  return true
}

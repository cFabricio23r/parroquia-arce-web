import type { MetadataRoute } from 'next'
import { getPayload } from 'payload'
import config from '@/payload.config'
import { SITE_URL } from '@/lib/site-url'

// Mapa del sitio para Google: paginas fijas y todo lo publicado en el CMS.
export const revalidate = 3600

const STATIC_PATHS = [
  '',
  '/horarios',
  '/sectores',
  '/grupos',
  '/eventos',
  '/noticias',
  '/sacerdotes',
  '/radio',
  '/reflexiones',
  '/actividad',
  '/contacto',
  '/app',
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
    for (const [collection, base] of DYNAMIC) {
      const res = await payload.find({
        collection,
        where: { status: { equals: 'published' } },
        limit: 1000,
        depth: 0,
        pagination: false,
        select: { slug: true, updatedAt: true },
      })
      for (const doc of res.docs as { slug?: string | null; updatedAt?: string }[]) {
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

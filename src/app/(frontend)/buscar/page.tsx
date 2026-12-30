import type { Metadata } from 'next'
import { getPayload } from 'payload'
import config from '@/payload.config'
import { SearchBrowser } from '@/components/search/SearchBrowser'
import { PageHero } from '@/components/site/PageHero'
import { Container } from '@/components/ui/Container'
import { eventTimeLabel } from '@/lib/event-time'
import type { SearchItem } from '@/lib/search'
import { pageMetadata } from '@/lib/seo'
import { svDate, svStartOfToday } from '@/lib/sv-date'

export const metadata: Metadata = pageMetadata({
  title: 'Buscar',
  description: 'Buscá grupos, sectores, actividades y noticias de la parroquia.',
  path: '/buscar',
  // Una página de resultados no se ofrece a Google.
  noindex: true,
})
export const revalidate = 300

const PAGES: SearchItem[] = [
  { kind: 'pagina', title: 'Horarios', detail: 'Misas, confesiones y oficina', href: '/horarios' },
  { kind: 'pagina', title: 'Jóvenes', detail: 'Pastoral Juvenil y sus grupos', href: '/jovenes' },
  { kind: 'pagina', title: 'Agenda', detail: 'Actividades de la parroquia', href: '/eventos' },
  { kind: 'pagina', title: 'Radio', detail: 'Radio parroquial en vivo', href: '/radio' },
  { kind: 'pagina', title: 'Sacerdotes', detail: 'Párroco y vicario', href: '/sacerdotes' },
  { kind: 'pagina', title: 'Actividad', detail: 'Fotos y publicaciones', href: '/actividad' },
  { kind: 'pagina', title: 'Contacto', detail: 'Oficina, ubicación y redes', href: '/contacto' },
]

const published = { status: { equals: 'published' } } as const

export default async function BuscarPage() {
  const payload = await getPayload({ config: await config })
  const [sectors, groups, events, news, formation] = await Promise.all([
    payload.find({ collection: 'sectors', where: published, sort: 'number', limit: 200, depth: 0 }),
    payload.find({ collection: 'groups', where: published, sort: 'name', limit: 300, depth: 0 }),
    payload.find({
      collection: 'events',
      where: {
        ...published,
        startsAt: { greater_than_equal: svStartOfToday().toISOString() },
      },
      sort: 'startsAt',
      limit: 1000,
      depth: 0,
    }),
    payload.find({
      collection: 'news',
      where: published,
      sort: '-publishedAt',
      limit: 200,
      depth: 0,
    }),
    payload.find({
      collection: 'formation',
      where: published,
      sort: '-publishedAt',
      limit: 200,
      depth: 0,
    }),
  ])

  const items: SearchItem[] = [
    ...PAGES,
    ...sectors.docs.map((s) => ({
      kind: 'sector' as const,
      title: s.name,
      detail: [s.chapelName, s.summary].filter(Boolean).join(' · '),
      href: `/sectores/${s.slug}`,
    })),
    ...groups.docs.map((g) => ({
      kind: 'grupo' as const,
      title: g.name,
      detail: g.summary ?? '',
      href: `/grupos/${g.slug}`,
    })),
    ...events.docs.map((e) => ({
      kind: 'actividad' as const,
      title: e.title,
      detail: [
        svDate(e.startsAt, { weekday: 'long', day: 'numeric', month: 'long' }),
        eventTimeLabel(e),
        e.locationName,
      ]
        .filter(Boolean)
        .join(' · '),
      href: `/eventos/${e.slug}`,
    })),
    ...news.docs.map((n) => ({
      kind: 'noticia' as const,
      title: n.title,
      detail: n.excerpt ?? '',
      href: `/noticias/${n.slug}`,
    })),
    ...formation.docs.map((f) => ({
      kind: 'noticia' as const,
      title: f.title,
      detail: f.excerpt ?? '',
      href: `/formacion/${f.slug}`,
    })),
  ]

  return (
    <>
      <PageHero
        crumbs={[{ label: 'Inicio', href: '/' }, { label: 'Buscar' }]}
        title="Buscar en"
        emphasis="la parroquia"
        lead="Grupos, sectores, actividades y noticias en un solo lugar."
      />
      <section className="py-[clamp(32px,5vw,64px)]">
        <Container>
          <div className="mx-auto max-w-[760px]">
            <SearchBrowser items={items} />
          </div>
        </Container>
      </section>
    </>
  )
}

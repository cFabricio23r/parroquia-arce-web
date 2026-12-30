import type { Metadata } from 'next'
import { pageMetadata } from '@/lib/seo'
import Link from 'next/link'
import { getPayload } from 'payload'
import { Icon } from '@/components/ui/Icon'
import config from '@/payload.config'
import { Container } from '@/components/ui/Container'
import { PageHero } from '@/components/site/PageHero'
import { AgendaBrowser } from '@/components/agenda/AgendaBrowser'
import { Button } from '@/components/ui/Button'
import { MediaImage } from '@/components/news/MediaImage'
import { Reveal } from '@/components/news/Reveal'
import { toAgendaItem } from '@/lib/agenda'
import { svDate, svStartOfToday } from '@/lib/sv-date'

export const metadata: Metadata = pageMetadata({
  title: 'Agenda parroquial',
  description:
    'Próximas actividades de la Parroquia Inmaculada Concepción de María en Ciudad Arce: misas especiales, fiestas patronales, novenas y encuentros de los sectores.',
  path: '/eventos',
})
export const revalidate = 300

export default async function EventosPage() {
  const payload = await getPayload({ config: await config })
  const { docs } = await payload.find({
    collection: 'events',
    where: {
      status: { equals: 'published' },
      // Desde la medianoche de hoy en El Salvador: la agenda mira hacia
      // adelante, y lo de hoy temprano sigue visible el resto del dia.
      startsAt: { greater_than_equal: svStartOfToday().toISOString() },
    },
    sort: 'startsAt',
    // La agenda carga el año entero (592 actividades en 2027). Con 300 el
    // listado se cortaba en silencio en junio.
    limit: 1000,
  })

  // Solo lo marcado como destacado en /admin: repetir la primera de la lista no destaca nada.
  const featured = docs.find((e) => e.isFeatured)

  return (
    <>
      <PageHero
        crumbs={[{ label: 'Inicio', href: '/' }, { label: 'Eventos' }]}
        title="Agenda"
        emphasis="parroquial"
        lead="Encuentros para celebrar la fe, formarnos y servir juntos. Conocé las próximas actividades de nuestra parroquia."
      />

      <section className="py-[clamp(36px,6vw,72px)]">
        <Container>
          {docs.length === 0 ? (
            <div className="rounded-lg border border-border bg-surface p-6 sm:p-9">
              <h2 className="font-display text-[26px] font-medium">Estamos preparando la agenda</h2>
              <p className="mt-2 max-w-[56ch] text-muted">
                Pronto compartiremos las próximas actividades de la comunidad. Mientras tanto, podés
                consultar los horarios de misa y lo más reciente de la parroquia.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Button href="/horarios">Ver horarios de misa</Button>
                <Button href="/actividad" variant="ghost">
                  Ver la actividad
                </Button>
              </div>
            </div>
          ) : (
            <>
              {featured && (
                <Reveal>
                  <Link
                    href={`/eventos/${featured.slug}`}
                    className="group relative mb-[38px] flex min-h-[220px] sm:min-h-[300px] flex-col justify-end overflow-hidden rounded-xl p-6 text-white sm:p-9 shadow-md"
                  >
                    <div className="absolute inset-0">
                      <MediaImage
                        cover={featured.cover}
                        eager
                        sizes="(max-width: 1200px) 100vw, 1200px"
                      />
                    </div>
                    <div
                      className="absolute inset-0"
                      aria-hidden="true"
                      style={{
                        background:
                          'linear-gradient(110deg, rgba(5,23,51,.82) 30%, rgba(5,23,51,.25))',
                      }}
                    />
                    <div className="relative max-w-[60ch]">
                      <span className="text-[13.5px] font-bold uppercase tracking-[.15em] text-sky-light">
                        Evento destacado
                      </span>
                      <h2 className="my-3 font-display text-[clamp(30px,3.8vw,48px)] font-medium leading-[1.04]">
                        {featured.title}
                      </h2>
                      <div className="mt-[22px] flex flex-wrap items-center gap-5 font-bold">
                        <span className="inline-flex items-center gap-2">
                          <Icon name="calendar" className="h-[17px] w-[17px] flex-none" />
                          {svDate(featured.startsAt, {
                            weekday: 'long',
                            day: 'numeric',
                            month: 'long',
                          })}
                        </span>
                        <span className="inline-flex items-center gap-2">
                          <Icon name="pin" className="h-[17px] w-[17px] flex-none" />
                          {featured.locationName}
                        </span>
                      </div>
                    </div>
                  </Link>
                </Reveal>
              )}

              <AgendaBrowser items={docs.map(toAgendaItem)} />
            </>
          )}
        </Container>
      </section>
    </>
  )
}

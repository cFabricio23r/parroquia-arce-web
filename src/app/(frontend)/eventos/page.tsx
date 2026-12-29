import type { Metadata } from 'next'
import { pageMetadata } from '@/lib/seo'
import Link from 'next/link'
import { getPayload } from 'payload'
import { Icon } from '@/components/ui/Icon'
import config from '@/payload.config'
import type { Event } from '@/payload-types'
import { Container } from '@/components/ui/Container'
import { PageHero } from '@/components/site/PageHero'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { MediaImage } from '@/components/news/MediaImage'
import { Reveal } from '@/components/news/Reveal'
import { eventTimeLabel } from '@/lib/event-time'
import { svDate, svParts, svStartOfToday } from '@/lib/sv-date'
import { eventTypeLabel } from '@/lib/event-types'

export const metadata: Metadata = pageMetadata({
  title: 'Agenda parroquial',
  description:
    'Próximas actividades de la Parroquia Inmaculada Concepción de María en Ciudad Arce: misas especiales, fiestas patronales, novenas y encuentros de los sectores.',
  path: '/eventos',
})
export const revalidate = 300

const MESES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
]
const MES_CORTO = [
  'Ene',
  'Feb',
  'Mar',
  'Abr',
  'May',
  'Jun',
  'Jul',
  'Ago',
  'Sep',
  'Oct',
  'Nov',
  'Dic',
]

const typeVariant = (t?: string | null): 'blue' | 'sky' | 'amber' => {
  if (t === 'patronal' || t === 'vigilia' || t === 'novena') return 'amber'
  if (t === 'reunion' || t === 'jornada') return 'sky'
  return 'blue'
}

/** Agrupa los eventos por "Mes Año" preservando el orden cronológico. */
function groupByMonth(events: Event[]) {
  const groups: { key: string; label: string; events: Event[] }[] = []
  for (const e of events) {
    const { year, month } = svParts(e.startsAt)
    const key = `${year}-${month}`
    const label = `${MESES[month]} ${year}`
    let g = groups.find((x) => x.key === key)
    if (!g) {
      g = { key, label, events: [] }
      groups.push(g)
    }
    g.events.push(e)
  }
  return groups
}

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

  const featured = docs.find((e) => e.isFeatured) ?? docs[0]
  const months = groupByMonth(docs)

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
            <div className="rounded-lg border border-border bg-white p-6 sm:p-9">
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
              <nav aria-label="Meses de la agenda" className="mb-6 flex flex-wrap gap-2">
                {months.map((month) => (
                  <a
                    key={month.key}
                    href={`#month-${month.key}`}
                    className="inline-flex min-h-11 items-center rounded-pill border border-border bg-white px-4 py-2 font-semibold text-blue hover:bg-blue-tint"
                  >
                    {month.label}
                  </a>
                ))}
              </nav>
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

              {months.map(({ key, label, events }) => (
                <section key={key} id={`month-${key}`} aria-label={label}>
                  <Reveal className="mb-4 mt-[34px] font-display text-[22px] font-semibold text-blue">
                    {label}
                  </Reveal>
                  <div className="flex flex-col gap-[14px]">
                    {events.map((e) => {
                      const { month, day } = svParts(e.startsAt)
                      return (
                        <Reveal key={e.id}>
                          <Link
                            href={`/eventos/${e.slug}`}
                            className="group grid grid-cols-[auto_1fr_auto] items-center gap-6 rounded-lg border border-border bg-white p-4 sm:p-[22px_26px] transition-transform duration-200 hover:-translate-y-0.5 max-[600px]:grid-cols-[auto_1fr]"
                          >
                            <span className="grid h-16 w-16 flex-none place-items-center rounded-md bg-blue-tint text-center text-blue">
                              <span className="block font-display text-[26px] font-semibold leading-none">
                                {String(day).padStart(2, '0')}
                              </span>
                              <span className="mt-[2px] text-[12px] font-bold uppercase tracking-[.08em]">
                                {MES_CORTO[month]}
                              </span>
                            </span>
                            <div>
                              <h4 className="font-display text-[21px] font-semibold leading-[1.05]">
                                {e.title}
                              </h4>
                              <div className="mt-[5px] flex items-center gap-[7px] text-[15.5px] text-muted">
                                <Icon name="pin" className="h-[15px] w-[15px] flex-none text-sky" />
                                {eventTimeLabel(e)} · {e.locationName}
                              </div>
                            </div>
                            {e.eventType && (
                              <Badge
                                variant={typeVariant(e.eventType)}
                                className="max-[600px]:hidden"
                              >
                                {eventTypeLabel(e.eventType)}
                              </Badge>
                            )}
                          </Link>
                        </Reveal>
                      )
                    })}
                  </div>
                </section>
              ))}
            </>
          )}
        </Container>
      </section>
    </>
  )
}

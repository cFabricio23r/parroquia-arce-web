import type { Metadata } from 'next'
import Link from 'next/link'
import { getPayload } from 'payload'
import config from '@/payload.config'
import { GroupCard } from '@/components/community/GroupCard'
import { MediaImage } from '@/components/news/MediaImage'
import { Reveal } from '@/components/news/Reveal'
import { CtaBand } from '@/components/site/CtaBand'
import { PageHero } from '@/components/site/PageHero'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { Icon } from '@/components/ui/Icon'
import { toAgendaItem } from '@/lib/agenda'
import { pageMetadata } from '@/lib/seo'
import { svDate, svParts, svStartOfToday } from '@/lib/sv-date'
import { isYouthEvent, YOUTH_LINE } from '@/lib/youth'

export const metadata: Metadata = pageMetadata({
  title: 'Jóvenes',
  description:
    'Grupos y próximas actividades para jóvenes en la Parroquia Inmaculada Concepción de María, Ciudad Arce: encontrá dónde vivir la fe con otros jóvenes.',
  path: '/jovenes',
})
export const revalidate = 300

/** Cuántas actividades próximas se muestran antes de mandar a la agenda. */
const UPCOMING = 6
/** El grupo que abre la página, si está publicado. */
const LEAD_GROUP = 'pastoral-juvenil'

export default async function JovenesPage() {
  const payload = await getPayload({ config: await config })
  const [groupsRes, eventsRes] = await Promise.all([
    payload.find({
      collection: 'groups',
      where: { status: { equals: 'published' }, actionLine: { equals: YOUTH_LINE } },
      sort: 'name',
      limit: 50,
    }),
    payload.find({
      collection: 'events',
      where: {
        status: { equals: 'published' },
        startsAt: { greater_than_equal: svStartOfToday().toISOString() },
      },
      sort: 'startsAt',
      limit: 1000,
      depth: 0,
    }),
  ])

  const groups = groupsRes.docs
  const lead = groups.find((g) => g.slug === LEAD_GROUP)
  const leadPhoto = lead?.cover ?? lead?.groupPhoto
  const events = eventsRes.docs.filter(isYouthEvent).slice(0, UPCOMING).map(toAgendaItem)

  return (
    <>
      <PageHero
        crumbs={[{ label: 'Inicio', href: '/' }, { label: 'Jóvenes' }]}
        title="Jóvenes en"
        emphasis="la parroquia"
        lead="Un lugar para vivir la fe con otros jóvenes de Ciudad Arce. Acá están los grupos donde podés sumarte y lo que viene en la agenda."
      />

      {lead && (
        <section className="pt-[clamp(36px,6vw,72px)]">
          <Container>
            <Reveal>
              <Link
                href={`/grupos/${lead.slug}`}
                className="card-hover group grid overflow-hidden rounded-xl border border-border bg-white min-[820px]:grid-cols-2"
              >
                <div className="aspect-[16/10] min-[820px]:aspect-auto min-[820px]:min-h-[320px]">
                  <MediaImage cover={leadPhoto} eager />
                </div>
                <div className="flex flex-col justify-center p-6 sm:p-10">
                  <p className="text-[13.5px] font-bold uppercase tracking-[.08em] text-blue">
                    Empezá por acá
                  </p>
                  <h2 className="mt-2 font-display text-[clamp(30px,3.6vw,44px)] font-medium leading-[1.05]">
                    {lead.name}
                  </h2>
                  {lead.summary && (
                    <p className="mt-3 text-[17px] leading-relaxed text-muted">{lead.summary}</p>
                  )}
                  <span className="mt-5 inline-flex items-center gap-1.5 text-[16px] font-bold text-blue">
                    Conocer el grupo
                    <Icon
                      name="arrow"
                      className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-[3px]"
                    />
                  </span>
                </div>
              </Link>
            </Reveal>
          </Container>
        </section>
      )}

      <section className="py-[clamp(36px,6vw,72px)]">
        <Container>
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-display text-[clamp(28px,3.4vw,40px)] font-medium leading-[1.05]">
              Lo que viene
            </h2>
            <Link href="/eventos" className="whitespace-nowrap text-[15.5px] font-bold text-blue">
              Ver toda la agenda →
            </Link>
          </div>

          {events.length === 0 ? (
            <p className="rounded-lg border border-border bg-white p-6 text-muted">
              Por ahora no hay actividades de jóvenes en la agenda. Mirá la agenda parroquial para
              ver todo lo que viene.
            </p>
          ) : (
            <ol className="grid gap-3 min-[820px]:grid-cols-2">
              {events.map((e) => {
                // Mediodía UTC: el mismo día en El Salvador.
                const at = `${e.day}T12:00:00Z`
                return (
                  <li key={e.id}>
                    <Link
                      href={`/eventos/${e.slug}`}
                      prefetch={false}
                      className="card-hover group flex h-full items-center gap-4 rounded-lg border border-border bg-white p-4 sm:gap-5 sm:p-5"
                    >
                      <span className="flex h-[72px] w-[72px] flex-none flex-col items-center justify-center gap-1 rounded-md bg-blue-tint text-blue">
                        <span className="font-display text-[28px] font-semibold leading-none">
                          {svParts(at).day}
                        </span>
                        <span className="text-[12.5px] font-bold capitalize leading-none">
                          {svDate(at, { month: 'short' }).replace('.', '')}
                        </span>
                      </span>
                      <span className="min-w-0">
                        <span className="block font-display text-[20px] font-semibold leading-[1.15] group-hover:text-blue">
                          {e.title}
                        </span>
                        <span className="mt-1 block text-[15.5px] text-muted">
                          <span className="capitalize">{svDate(at, { weekday: 'long' })}</span>
                          {' · '}
                          <strong className="font-bold text-blue">{e.time}</strong>
                          {e.place && ` · ${e.place}`}
                        </span>
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ol>
          )}
        </Container>
      </section>

      {groups.some((g) => g !== lead) && (
        <section className="border-t border-line-soft bg-bg-soft py-[clamp(36px,6vw,72px)]">
          <Container>
            <h2 className="font-display text-[clamp(28px,3.4vw,40px)] font-medium leading-[1.05]">
              Dónde sumarte
            </h2>
            <p className="mb-6 mt-2 max-w-[60ch] text-[17px] text-muted">
              Los grupos de niñez, juventud y vocación de la parroquia. Entrá a cada uno para
              conocerlo.
            </p>
            <div className="grid grid-cols-3 gap-[22px] max-[980px]:grid-cols-2 max-[600px]:grid-cols-1">
              {groups
                .filter((g) => g !== lead)
                .map((g) => (
                  <Reveal key={g.id}>
                    <GroupCard group={g} />
                  </Reveal>
                ))}
            </div>
            <div className="mt-8">
              <Button href="/grupos" variant="ghost">
                Ver todos los grupos
              </Button>
            </div>
          </Container>
        </section>
      )}

      <section className="py-[clamp(36px,6vw,72px)]">
        <Container>
          <CtaBand
            title="¿Querés sumarte?"
            text="Escribinos y te ponemos en contacto con el grupo que buscás."
            primary={{ label: 'Contactar a la parroquia', href: '/contacto' }}
            secondary={{ label: 'Ver la agenda', href: '/eventos' }}
          />
        </Container>
      </section>
    </>
  )
}

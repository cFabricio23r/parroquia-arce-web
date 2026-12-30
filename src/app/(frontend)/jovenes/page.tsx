import type { Metadata } from 'next'
import Link from 'next/link'
import { getPayload } from 'payload'
import config from '@/payload.config'
import type { Group, Media, Youth } from '@/payload-types'
import { GroupCard } from '@/components/community/GroupCard'
import { MediaImage } from '@/components/news/MediaImage'
import { Reveal } from '@/components/news/Reveal'
import { PageHero } from '@/components/site/PageHero'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { Icon } from '@/components/ui/Icon'
import { SocialIcon } from '@/components/ui/SocialIcon'
import { toAgendaItem } from '@/lib/agenda'
import { responsiveImg } from '@/lib/image'
import { breadcrumbJsonLd, jsonLdString, pageMetadata } from '@/lib/seo'
import { svDate, svParts, svStartOfToday } from '@/lib/sv-date'
import {
  isYouthEvent,
  populated,
  safeLink,
  sectorLabels,
  whatsappUrl,
  YOUTH_LINE,
} from '@/lib/youth'

export const metadata: Metadata = pageMetadata({
  title: 'Jóvenes',
  description:
    'Grupos y próximas actividades para jóvenes en la Parroquia Inmaculada Concepción de María, Ciudad Arce: encontrá dónde vivir la fe con otros jóvenes.',
  path: '/jovenes',
})
export const revalidate = 300

/** Cuántas actividades próximas se muestran antes de mandar a la agenda. */
const UPCOMING = 6
const CRUMBS = [{ label: 'Inicio', href: '/' }, { label: 'Jóvenes' }]

const DEFAULTS = {
  title: 'Jóvenes en',
  emphasis: 'la parroquia',
  lead: 'Un lugar para vivir la fe con otros jóvenes de Ciudad Arce. Acá están los grupos donde podés sumarte y lo que viene en la agenda.',
  groupsIntro:
    'Hay un grupo de jóvenes en varios sectores de la parroquia. Buscá el que te queda cerca.',
}

const section = 'py-[clamp(36px,6vw,72px)]'
const h2 = 'font-display text-[clamp(28px,3.4vw,40px)] font-medium leading-[1.05]'
const channel =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-pill px-[22px] py-[13px] text-[15.5px] font-bold leading-none [transition:transform_.12s,background_.2s,border-color_.2s] active:translate-y-px [&_svg]:h-[19px] [&_svg]:w-[19px]'

/**
 * Todo lo editable sale del global «Jóvenes». Mientras la tabla no exista (la
 * migración se aplica aparte) o esté vacía, la página se arma con lo que ya hay.
 */
async function getYouth(payload: Awaited<ReturnType<typeof getPayload>>): Promise<Youth | null> {
  try {
    return await payload.findGlobal({ slug: 'youth', depth: 1, overrideAccess: false })
  } catch {
    return null
  }
}

export default async function JovenesPage() {
  const payload = await getPayload({ config: await config })
  const [youth, lineRes, eventsRes] = await Promise.all([
    getYouth(payload),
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

  const groups = populated<Group>(youth?.groups)
  const picked = populated<Group>(youth?.otherGroups)
  const taken = new Set(groups.map((g) => g.id))
  const others = (picked.length ? picked : lineRes.docs).filter((g) => !taken.has(g.id))

  const sectors = groups.length
    ? await payload.find({
        collection: 'sectors',
        where: { status: { equals: 'published' }, groups: { in: groups.map((g) => g.id) } },
        limit: 100,
        depth: 0,
      })
    : null
  const sectorOf = sectorLabels(sectors?.docs ?? [])

  const events = eventsRes.docs.filter(isYouthEvent).slice(0, UPCOMING).map(toAgendaItem)
  const photos = (youth?.gallery ?? []).filter(
    (i): i is Media => typeof i === 'object' && i !== null && !!i.url,
  )

  const hero = typeof youth?.heroImage === 'object' ? youth.heroImage : null
  const title = youth?.title?.trim() || DEFAULTS.title
  const emphasis = youth?.title?.trim() ? (youth.emphasis?.trim() ?? '') : DEFAULTS.emphasis
  const lead = youth?.lead?.trim() || DEFAULTS.lead
  const whatsapp = whatsappUrl(youth?.whatsapp)
  const instagram = safeLink(youth?.instagram)
  const facebook = safeLink(youth?.facebook)
  const hasChannels = Boolean(whatsapp || instagram || facebook)

  const channels = (onDark: boolean) => {
    const plain = onDark
      ? 'border-[1.5px] border-white/40 text-white hover:border-white hover:bg-white/10'
      : 'border-[1.5px] border-border bg-surface text-text hover:border-sky hover:text-link'
    return (
      <div className="flex flex-wrap gap-3">
        {whatsapp && (
          <a
            href={whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className={`${channel} bg-[#1F9E6E] text-white hover:bg-[#188459]`}
          >
            <SocialIcon platform="whatsapp" />
            Escribinos por WhatsApp
          </a>
        )}
        {instagram && (
          <a
            href={instagram}
            target="_blank"
            rel="noopener noreferrer"
            className={`${channel} ${plain}`}
          >
            <SocialIcon platform="instagram" />
            Instagram
          </a>
        )}
        {facebook && (
          <a
            href={facebook}
            target="_blank"
            rel="noopener noreferrer"
            className={`${channel} ${plain}`}
          >
            <SocialIcon platform="facebook" />
            Facebook
          </a>
        )}
      </div>
    )
  }

  return (
    <>
      {hero?.url ? (
        <section className="relative isolate overflow-hidden bg-navy-deep text-white">
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: jsonLdString(breadcrumbJsonLd(CRUMBS)) }}
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            {...responsiveImg(hero.url, { sizes: '100vw' })}
            alt={hero.alt}
            fetchPriority="high"
            decoding="async"
            className="absolute inset-0 -z-20 h-full w-full object-cover"
          />
          <div
            className="absolute inset-0 -z-10"
            aria-hidden="true"
            style={{
              background:
                'linear-gradient(180deg, rgba(5,23,51,.35) 0%, rgba(5,23,51,.55) 45%, rgba(5,23,51,.92) 100%)',
            }}
          />
          <Container>
            <div className="flex min-h-[min(78vh,620px)] flex-col justify-end pb-9 pt-28 sm:pb-14">
              {youth?.eyebrow && (
                <p className="mb-3 text-[13.5px] font-bold uppercase tracking-[.1em] text-sky-light">
                  {youth.eyebrow}
                </p>
              )}
              <h1 className="max-w-[16ch] font-display text-[clamp(42px,6.2vw,76px)] font-medium leading-[1] tracking-[-.01em]">
                {title} {emphasis && <em className="italic text-sky-light">{emphasis}</em>}
              </h1>
              <p className="mt-4 max-w-[56ch] text-[17px] leading-relaxed text-[#DCE9F7] sm:text-[19px]">
                {lead}
              </p>
              {hasChannels && <div className="mt-7">{channels(true)}</div>}
            </div>
          </Container>
        </section>
      ) : (
        <>
          <PageHero crumbs={CRUMBS} title={title} emphasis={emphasis} lead={lead} />
          {hasChannels && (
            <section className="pt-7">
              <Container>
                {youth?.eyebrow && (
                  <p className="mb-3 text-[13.5px] font-bold uppercase tracking-[.1em] text-link">
                    {youth.eyebrow}
                  </p>
                )}
                {channels(false)}
              </Container>
            </section>
          )}
        </>
      )}

      <section className={section}>
        <Container>
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
            <h2 className={h2}>Lo que viene</h2>
            <Link
              href="/eventos?tipo=jovenes"
              className="whitespace-nowrap text-[15.5px] font-bold text-link"
            >
              Ver la agenda de jóvenes →
            </Link>
          </div>

          {events.length === 0 ? (
            <p className="rounded-lg border border-border bg-surface p-6 text-muted">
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
                      className="card-hover group flex h-full items-center gap-4 rounded-lg border border-border bg-surface p-4 sm:gap-5 sm:p-5"
                    >
                      <span className="flex h-[72px] w-[72px] flex-none flex-col items-center justify-center gap-1 rounded-md bg-blue-tint text-link">
                        <span className="font-display text-[28px] font-semibold leading-none">
                          {svParts(at).day}
                        </span>
                        <span className="text-[12.5px] font-bold capitalize leading-none">
                          {svDate(at, { month: 'short' }).replace('.', '')}
                        </span>
                      </span>
                      <span className="min-w-0">
                        <span className="block font-display text-[20px] font-semibold leading-[1.15] group-hover:text-link">
                          {e.title}
                        </span>
                        <span className="mt-1 block text-[15.5px] text-muted">
                          <span className="capitalize">{svDate(at, { weekday: 'long' })}</span>
                          {' · '}
                          <strong className="font-bold text-link">{e.time}</strong>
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

      {groups.length > 0 && (
        <section className={`border-t border-line-soft bg-bg-soft ${section}`}>
          <Container>
            <h2 className={h2}>Encontrá tu grupo</h2>
            <p className="mb-6 mt-2 max-w-[60ch] text-[17px] text-muted">
              {youth?.groupsIntro?.trim() || DEFAULTS.groupsIntro}
            </p>
            <div className="grid grid-cols-3 gap-[22px] max-[980px]:grid-cols-2 max-[600px]:grid-cols-1">
              {groups.map((g) => {
                const when = [g.meeting?.day, g.meeting?.time].filter(Boolean).join(' · ')
                const sector = sectorOf.get(g.id)
                return (
                  <Reveal key={g.id}>
                    <Link
                      href={`/grupos/${g.slug}`}
                      className="card-hover group flex h-full flex-col overflow-hidden rounded-lg border border-border bg-surface"
                    >
                      <div className="relative aspect-[16/10]">
                        <MediaImage
                          cover={g.cover ?? g.groupPhoto}
                          sizes="(max-width: 600px) 100vw, (max-width: 980px) 50vw, 33vw"
                        />
                        {sector && (
                          <span className="absolute left-3 top-3 rounded-pill bg-white/95 px-3 py-[6px] text-[13px] font-bold leading-none text-link">
                            {sector}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-1 flex-col p-5 sm:p-6">
                        <h3 className="font-display text-[23px] font-semibold leading-[1.08]">
                          {g.name}
                        </h3>
                        {g.summary && (
                          <p className="mt-2 text-[15.5px] leading-[1.5] text-muted">{g.summary}</p>
                        )}
                        {(when || g.meeting?.place) && (
                          <div className="mt-3 flex flex-col gap-2 text-[15px] font-semibold text-ink-soft">
                            {when && (
                              <span className="flex items-center gap-[9px]">
                                <Icon
                                  name="clock"
                                  className="h-[15px] w-[15px] flex-none text-sky"
                                />
                                {when}
                              </span>
                            )}
                            {g.meeting?.place && (
                              <span className="flex items-center gap-[9px]">
                                <Icon name="pin" className="h-[15px] w-[15px] flex-none text-sky" />
                                {g.meeting.place}
                              </span>
                            )}
                          </div>
                        )}
                        <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-[15.5px] font-bold text-link">
                          Conocer el grupo
                          <Icon
                            name="arrow"
                            className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-[3px]"
                          />
                        </span>
                      </div>
                    </Link>
                  </Reveal>
                )
              })}
            </div>
          </Container>
        </section>
      )}

      {photos.length > 0 && (
        <section className={section}>
          <Container>
            <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
              <h2 className={h2}>Así lo vivimos</h2>
              {instagram && (
                <a
                  href={instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="whitespace-nowrap text-[15.5px] font-bold text-link"
                >
                  Ver en Instagram →
                </a>
              )}
            </div>
            <ul className="grid grid-cols-4 gap-3 max-[900px]:grid-cols-3 max-[600px]:grid-cols-2">
              {photos.map((img, i) => (
                <li
                  key={img.id}
                  className={`overflow-hidden rounded-lg ${i === 0 ? 'col-span-2 row-span-2 aspect-square' : 'aspect-square'}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    {...responsiveImg(img.url as string, {
                      sizes: '(max-width: 600px) 50vw, 25vw',
                      max: 1200,
                    })}
                    alt={img.alt}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}

      {others.length > 0 && (
        <section
          className={`border-t border-line-soft ${groups.length > 0 ? '' : 'bg-bg-soft'} ${section}`}
        >
          <Container>
            <h2 className={h2}>{groups.length > 0 ? 'Otros caminos' : 'Dónde sumarte'}</h2>
            <p className="mb-6 mt-2 max-w-[60ch] text-[17px] text-muted">
              Otros grupos de niñez, juventud y vocación de la parroquia. Entrá a cada uno para
              conocerlo.
            </p>
            <div className="grid grid-cols-3 gap-[22px] max-[980px]:grid-cols-2 max-[600px]:grid-cols-1">
              {others.map((g) => (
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

      <section className={section}>
        <Container>
          <div
            className="relative overflow-hidden rounded-xl px-6 py-12 text-center text-white sm:p-12"
            style={{ background: 'linear-gradient(160deg, var(--color-blue), var(--color-navy))' }}
          >
            <h2 className="font-display text-[clamp(28px,3.4vw,42px)] font-medium">
              ¿Querés sumarte?
            </h2>
            <p className="mx-auto mb-[26px] mt-[14px] max-w-[50ch] text-[17px] text-[#CFE2F5]">
              {whatsapp
                ? 'Escribinos y te decimos qué grupo te queda más cerca.'
                : 'Escribinos y te ponemos en contacto con el grupo que buscás.'}
            </p>
            <div className="flex flex-wrap justify-center gap-[13px]">
              {whatsapp ? (
                <a
                  href={whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${channel} bg-[#1F9E6E] text-white hover:bg-[#188459]`}
                >
                  <SocialIcon platform="whatsapp" />
                  Escribinos por WhatsApp
                </a>
              ) : (
                <Button href="/contacto" variant="amber" size="lg">
                  Contactar a la parroquia
                </Button>
              )}
              <Button href="/eventos" variant="outline-light" size="lg">
                Ver la agenda
              </Button>
            </div>
          </div>
        </Container>
      </section>
    </>
  )
}

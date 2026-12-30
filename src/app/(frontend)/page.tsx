import { Icon } from '@/components/ui/Icon'
import { ScheduleTimes } from '@/components/site/ScheduleTimes'
import type { Metadata } from 'next'
import Link from 'next/link'
import { getPayload } from 'payload'
import config from '@/payload.config'
import { Container } from '@/components/ui/Container'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { SectionHead } from '@/components/site/SectionHead'
import { MediaImage } from '@/components/news/MediaImage'
import { Reveal } from '@/components/news/Reveal'
import { HeroSlider } from '@/components/site/HeroSlider'
import { newsCategoryVariant, newsCategoryLabel, formatDate } from '@/lib/news-format'
import { eventTimeLabel } from '@/lib/event-time'
import { svDate, svParts, svStartOfToday } from '@/lib/sv-date'
import { eventTypeLabel } from '@/lib/event-types'
import { NextMass } from '@/components/site/NextMass'
import { upcomingMasses } from '@/lib/next-mass'
import { sectorSummary } from '@/lib/sector-text'
import { deriveSchedule } from '@/lib/parish-schedule'
import { GroupCard } from '@/components/community/GroupCard'
import { ClergySection } from '@/components/community/ClergySection'
import { getClergyProfiles } from '@/lib/get-clergy'
import { RadioLiveBar } from '@/components/site/radio/RadioLiveBar'
import { isValidTime, toRadioProgramView } from '@/lib/radio-schedule'
import { AppPromo } from '@/components/site/AppPromo'
import { deriveAppDownload } from '@/lib/app-download'
import { currentReflection, getReflections } from '@/lib/reflections'
import { ReflectionFeature } from '@/components/reflections/ReflectionFeature'
import { SponsorStrip } from '@/components/sponsors/SponsorStrip'
import { getActiveSponsors } from '@/lib/sponsors'
import { jsonLdString, parishJsonLd, websiteJsonLd } from '@/lib/seo'
import { MemoriasPromo } from '@/components/site/memorias/MemoriasPromo'
import { currentMoment, memoriasFiles, memoriasUploaded } from '@/lib/memorias-server'

export const metadata: Metadata = {
  // absolute: el titulo de la portada es lo que Google muestra como nombre del
  // sitio; "Inicio" solo no le dice nada a nadie.
  title: { absolute: 'Parroquia Inmaculada Concepción de María · Ciudad Arce' },
  alternates: { canonical: '/' },
}
export const revalidate = 300

// Home. Misas y sacramentos salen del global `contact` y NO tienen respaldo
// editorial: sin datos cargados la seccion no se renderiza. Un horario
// inventado manda gente al templo a una hora que no existe. Eventos, grupos,
// noticias, sector destacado y radio se leen de sus colecciones.
// Ver 2026-07-21-horarios-sin-datos-inventados-design.
//
// La radio ya NO es la excepcion a esa regla: se le quito el fallback editorial
// de shows y el "ahora" falso. Ver 2026-07-21-radio-emisora-en-vivo-design.

type Variant = 'blue' | 'sky' | 'amber'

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
const eventTypeVariant = (t?: string | null): Variant =>
  t === 'patronal' || t === 'vigilia' || t === 'novena'
    ? 'amber'
    : t === 'reunion' || t === 'jornada'
      ? 'sky'
      : 'blue'

export default async function HomePage() {
  const payload = await getPayload({ config: await config })

  const now = new Date()
  const [
    eventsRes,
    massEventsRes,
    groupsRes,
    newsRes,
    sectorsRes,
    radioRes,
    homeGlobal,
    settings,
    contactGlobal,
    clergyProfiles,
    reflectionsRes,
    sponsors,
  ] = await Promise.all([
    // "Proximas actividades": solo de hoy en adelante. El corte es la
    // medianoche de El Salvador, asi lo de esta manana sigue en la portada
    // durante el resto del dia.
    payload.find({
      collection: 'events',
      where: {
        status: { equals: 'published' },
        startsAt: { greater_than_equal: svStartOfToday().toISOString() },
      },
      sort: 'startsAt',
      limit: 4,
    }),
    // Misas de la agenda de las próximas dos semanas, para la próxima misa.
    payload.find({
      collection: 'events',
      where: {
        status: { equals: 'published' },
        eventType: { in: ['misa', 'patronal'] },
        startsAt: {
          greater_than_equal: svStartOfToday(now).toISOString(),
          less_than: new Date(svStartOfToday(now).getTime() + 15 * 86_400_000).toISOString(),
        },
      },
      sort: 'startsAt',
      limit: 100,
      depth: 0,
    }),
    payload.find({
      collection: 'groups',
      where: { status: { equals: 'published' } },
      sort: 'name',
      limit: 3,
    }),
    payload.find({
      collection: 'news',
      where: { status: { equals: 'published' } },
      sort: '-publishedAt',
      limit: 3,
    }),
    payload.find({
      collection: 'sectors',
      where: { status: { equals: 'published' }, isFeatured: { equals: true } },
      limit: 1,
    }),
    // La semana entera: la barra necesita poder resolver "ahora" y "lo que sigue".
    payload.find({
      collection: 'radio-programs',
      where: { status: { equals: 'published' } },
      sort: 'startTime',
      limit: 100,
    }),
    payload.findGlobal({ slug: 'home' }),
    payload.findGlobal({ slug: 'settings' }),
    payload.findGlobal({ slug: 'contact' }),
    getClergyProfiles(),
    // La portada no se cae si las reflexiones fallan: simplemente no hay tarjeta.
    getReflections({ limit: 5, page: 1 }).catch(() => ({ docs: [], hasNextPage: false })),
    // Igual: si los patrocinadores fallan, la franja no aparece y la portada sigue.
    getActiveSponsors().catch(() => []),
  ])

  // Hero editable desde el global `home`. Cada campo cae a su valor editorial
  // si esta vacio, para que la home nunca quede en blanco.
  const hero = homeGlobal.hero
  const heroImages: { url: string; alt: string }[] = (hero?.images ?? [])
    .map((row) =>
      row.image && typeof row.image === 'object' && row.image.url
        ? { url: row.image.url, alt: row.image.alt ?? '' }
        : null,
    )
    .filter((x): x is { url: string; alt: string } => x !== null)
  // Fallback a la imagen unica legacy si todavia no hay galeria cargada.
  if (heroImages.length === 0 && hero?.image && typeof hero.image === 'object' && hero.image.url) {
    heroImages.push({ url: hero.image.url, alt: hero.image.alt ?? '' })
  }
  const heroLocation = hero?.location || 'Parroquia Inmaculada Concepción de María · Ciudad Arce'
  const reflection = currentReflection(reflectionsRes.docs, new Date())
  const radioLive = settings.radio?.available ?? true

  // Evento destacado: el marcado en el CMS, o el proximo evento como respaldo.
  // Asi la portada nunca muestra un evento inventado. Si el elegido en el CMS ya
  // paso, tambien se cae al proximo: un destacado viejo se olvida de despublicar
  // y la portada quedaria anunciando algo que ya ocurrio.
  const destacadoDelCms =
    homeGlobal.featuredEvent && typeof homeGlobal.featuredEvent === 'object'
      ? homeGlobal.featuredEvent
      : null
  const destacadoVigente =
    destacadoDelCms && new Date(destacadoDelCms.startsAt) >= svStartOfToday()
      ? destacadoDelCms
      : null
  const featuredEvent = destacadoVigente ?? eventsRes.docs[0] ?? null
  const featuredEventCover =
    featuredEvent?.cover && typeof featuredEvent.cover === 'object' ? featuredEvent.cover : null

  // Horarios y sacramentos: solo lo cargado en el CMS. Sin respaldo editorial.
  const { misas, devociones, sacramentos, hasMisas, hasDevociones, hasSacramentos } =
    deriveSchedule(contactGlobal)
  const massSlots = upcomingMasses(misas, massEventsRes.docs, now)

  const memoriasLinks = currentMoment(now) === 'abierto' ? memoriasFiles(now) : null
  const memorias =
    memoriasLinks && (await memoriasUploaded(memoriasLinks.video)) ? memoriasLinks : null

  // Accesos rapidos. La tarjeta de misas solo entra si hay horarios cargados;
  // las columnas se derivan del conteo para no dejar un hueco cuando son 3.
  type Acceso = { href: string; title: string; desc: string; bg: string }
  const accesos: Acceso[] = [
    ...(hasMisas
      ? [
          {
            href: '/horarios',
            title: 'Misas y sacramentos',
            desc: 'Horarios, confesiones y celebraciones',
            bg: 'linear-gradient(150deg,#1a4670,var(--color-navy))',
          },
        ]
      : []),
    {
      href: '/sectores',
      title: 'Sectores y ermitas',
      desc: 'Encontrá tu comunidad más cercana',
      bg: 'linear-gradient(150deg,#155e7a,var(--color-blue))',
    },
    {
      href: '/noticias',
      title: 'Noticias',
      desc: 'Lo último de la vida parroquial',
      bg: 'linear-gradient(150deg,#1f6a8c,var(--color-blue))',
    },
    {
      href: '/radio',
      title: 'Radio parroquial',
      desc: radioLive ? 'En vivo ahora · escuchá la comunidad' : 'Escuchá la voz de la comunidad',
      bg: 'linear-gradient(150deg,#b9741f,#7a3f10)',
    },
  ]

  // La programacion va entera al cliente: la barra resuelve ahi que suena AHORA
  // segun la hora de El Salvador. Antes se tomaba el primer programa por fecha de
  // creacion y se lo rotulaba "Transmitiendo ahora", que era mentira.
  // Solo los que tienen hora usable: uno con el formato viejo no se puede ubicar.
  const radioPrograms = radioRes.docs
    .map(toRadioProgramView)
    .filter((p) => isValidTime(p.startTime))

  // Enlace a YouTube desde los canales oficiales (Contact), si está cargado.
  const youtubeUrl =
    (contactGlobal.channels ?? []).find((c) => c.platform === 'youtube' && c.url)?.url ?? null

  // El `slug` va primero solo para usarlo de key de React: la agenda real
  // repite titulos (la novena va varios dias seguidos) y keyear por titulo
  // colisiona. El slug es unique en la coleccion.
  const eventos: [string, string, string, string, string, string, Variant][] = eventsRes.docs.map(
    (e) => {
      const { month, day } = svParts(e.startsAt)
      return [
        e.slug,
        String(day).padStart(2, '0'),
        MES_CORTO[month],
        e.title,
        `${eventTimeLabel(e)} · ${e.locationName}`,
        eventTypeLabel(e.eventType),
        eventTypeVariant(e.eventType),
      ]
    },
  )

  const noticias: [Variant, string, string, string, string, string][] = newsRes.docs.map((n) => [
    // news nunca cae en la variante 'live', asi que el cast a Variant es seguro.
    newsCategoryVariant(n.category) as Variant,
    newsCategoryLabel(n.category),
    formatDate(n.publishedAt),
    n.title,
    n.excerpt ?? '',
    n.slug,
  ])

  // Sector destacado (isFeatured); si no hay, el primero.
  const featuredSector = sectorsRes.docs[0]

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdString([
            websiteJsonLd(),
            parishJsonLd(contactGlobal, heroImages[0]?.url ?? null),
          ]),
        }}
      />
      {/* HERO — full-bleed (edge to edge); el contenido se alinea al container */}
      <HeroSlider images={heroImages}>
        <Container>
          {/* En el celular la próxima misa va pegada al título; en pantallas anchas,
              a la derecha y a la altura de todo el texto. */}
          <div
            className={`grid gap-x-12 pb-7 pt-[150px] max-[960px]:pt-14 ${
              massSlots.length > 0
                ? 'min-[961px]:grid-cols-[minmax(0,680px)_minmax(320px,1fr)]'
                : 'max-w-[680px]'
            }`}
          >
            <div>
              <span className="mb-4 inline-flex items-center gap-[10px] text-[14.5px] font-semibold text-white [text-shadow:0_1px_10px_rgba(5,23,51,.7)]">
                <span className="h-[2px] w-7 flex-none bg-amber" />
                {heroLocation}
              </span>
              <h1 className="text-balance font-display text-[clamp(38px,5vw,64px)] font-medium leading-[1.03] tracking-[-.02em] text-white [text-shadow:0_2px_20px_rgba(5,23,51,.45)]">
                {hero?.title || 'Una casa abierta para vivir la fe en comunidad.'}
              </h1>
            </div>
            {massSlots.length > 0 && (
              <div className="mt-6 empty:hidden min-[961px]:col-start-2 min-[961px]:row-span-2 min-[961px]:row-start-1 min-[961px]:mt-0 min-[961px]:self-end">
                <NextMass
                  slots={massSlots}
                  renderedAt={now.toISOString()}
                  mapUrl={contactGlobal.mapUrl}
                />
              </div>
            )}
            <div>
              <p className="mt-[18px] max-w-[52ch] text-[clamp(16px,1.4vw,18.5px)] leading-[1.6] text-[#e9f1fb]/90">
                {hero?.subtitle ||
                  'Somos la Parroquia Inmaculada Concepción de María en Ciudad Arce: una comunidad católica que sigue a Jesucristo, celebra los sacramentos y comparte el Evangelio con amor y servicio.'}
              </p>
              {/* Sin horarios cargados el CTA de misas desaparece; para que el hero
                  no quede con un solo boton debil, el secundario promueve a ambar. */}
              <div className="mt-[26px] flex flex-wrap gap-3">
                {hasMisas && (
                  <Button href="/horarios" variant="amber" size="lg">
                    Horarios de misa
                  </Button>
                )}
                <Button href="/contacto" variant={hasMisas ? 'outline-light' : 'amber'} size="lg">
                  Contactá con la parroquia
                </Button>
              </div>
            </div>
          </div>
        </Container>

        {/* Barra de horarios de misa: solo si hay horarios cargados en el CMS. */}
        {hasMisas && (
          <div className="border-t border-white/10 bg-[rgba(5,23,51,.75)]">
            <Container>
              <div className="flex flex-wrap items-center gap-x-[26px] gap-y-2 py-[15px]">
                <span className="inline-flex items-center gap-[9px] text-[15px] font-bold text-white">
                  <span className="grid h-[15px] w-[15px] place-items-center rounded-full border-[1.6px] border-amber">
                    <span className="h-[5px] w-px bg-amber" />
                  </span>
                  Misas
                </span>
                {misas.map((m) => (
                  <span key={m.id} className="text-[15px] text-[#c9d8ec]">
                    <b className="font-semibold text-white">{m.label}</b>{' '}
                    <ScheduleTimes value={m.time} />
                  </span>
                ))}
              </div>
            </Container>
          </div>
        )}
      </HeroSlider>

      {/* Memorias Parroquiales 2026: solo del 31 de diciembre, 9 p. m., al 6 de enero. */}
      {memorias && <MemoriasPromo poster={memorias.poster} />}

      {/* Accesos rápidos con imagen */}
      <section className="py-[clamp(28px,4vw,44px)]">
        <Container>
          <div
            className={`grid gap-4 max-[980px]:grid-cols-2 max-[560px]:grid-cols-1 ${
              accesos.length === 4 ? 'grid-cols-4' : 'grid-cols-3'
            }`}
          >
            {accesos.map(({ href, title, desc, bg }) => (
              <Reveal key={title} className="h-full">
                <Link
                  href={href}
                  className="card-hover group flex h-full items-start gap-4 rounded-lg border border-border bg-surface p-5"
                >
                  <div
                    className="grid h-12 w-12 shrink-0 place-items-center rounded-md text-white"
                    style={{ background: bg }}
                  >
                    <Icon
                      name={
                        href === '/horarios'
                          ? 'clock'
                          : href === '/sectores'
                            ? 'pin'
                            : href === '/noticias'
                              ? 'calendar'
                              : 'radio'
                      }
                      className="h-6 w-6"
                    />
                  </div>
                  <div className="min-w-0">
                    <b className="block font-display text-[18.5px] font-medium text-heading-2">
                      {title}
                    </b>
                    <span className="mt-[3px] block text-[14px] text-muted">{desc}</span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* EVENTOS */}
      <section className="bg-bg-soft py-[clamp(36px,6vw,72px)]">
        <Container>
          <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-display text-[clamp(32px,4.2vw,52px)] font-medium leading-[1.04] tracking-[-.01em]">
              Próximas <em className="italic text-link">actividades</em>
            </h2>
            <Link href="/eventos" className="whitespace-nowrap text-[15.5px] font-bold text-link">
              Ver toda la agenda →
            </Link>
          </Reveal>
          <div className="grid grid-cols-[1.5fr_1fr] items-stretch gap-6 max-[1040px]:grid-cols-1">
            <Reveal>
              <div className="rounded-lg border border-border bg-surface p-3">
                {/* Sin eventos cargados la caja quedaba en blanco. */}
                {eventos.length === 0 && (
                  <div className="p-5">
                    <h4 className="font-display text-[19px] font-semibold">
                      Estamos preparando la agenda
                    </h4>
                    <p className="mt-1 text-[15px] text-muted">
                      Pronto compartiremos las próximas actividades.
                      {hasMisas && ' Las misas de la semana siguen en su horario.'}
                    </p>
                    <Link
                      href={hasMisas ? '/horarios' : '/actividad'}
                      className="mt-3 inline-flex min-h-11 items-center font-bold text-link"
                    >
                      {hasMisas ? 'Ver horarios de misa →' : 'Ver la actividad reciente →'}
                    </Link>
                  </div>
                )}
                {eventos.map(([eslug, d, m, title, loc, cat, variant], i) => (
                  <Link
                    key={eslug}
                    href={`/eventos/${eslug}`}
                    className={`group grid grid-cols-[auto_1fr_auto] items-center gap-5 rounded-md p-5 hover:bg-bg-soft max-[600px]:gap-4 max-[600px]:p-4 ${
                      i > 0 ? 'border-t border-line-soft' : ''
                    }`}
                  >
                    <span className="grid h-16 w-16 flex-none place-items-center rounded-md bg-blue-tint text-center text-link">
                      <span className="block font-display text-[26px] font-semibold leading-none">
                        {d}
                      </span>
                      <span className="mt-[2px] text-[12px] font-bold uppercase tracking-[.08em]">
                        {m}
                      </span>
                    </span>
                    <div>
                      <h4 className="font-display text-[19px] font-semibold group-hover:text-link">
                        {title}
                      </h4>
                      <p className="text-[15px] text-muted">{loc}</p>
                    </div>
                    {/* Sin tipo no hay etiqueta: antes quedaba una pastilla vacía. */}
                    {cat ? (
                      <Badge variant={variant} className="max-[600px]:hidden">
                        {cat}
                      </Badge>
                    ) : null}
                  </Link>
                ))}
              </div>
            </Reveal>
            <Reveal>
              <div className="relative flex h-full min-h-[300px] flex-col justify-end overflow-hidden rounded-xl text-white">
                {featuredEventCover ? (
                  <>
                    <div className="absolute inset-0">
                      <MediaImage cover={featuredEventCover} />
                    </div>
                    <div
                      className="absolute inset-0"
                      aria-hidden="true"
                      style={{
                        background: 'linear-gradient(180deg, rgba(5,23,51,.25), rgba(5,23,51,.85))',
                      }}
                    />
                  </>
                ) : (
                  <div
                    className="absolute inset-0"
                    aria-hidden="true"
                    style={{
                      background: 'linear-gradient(160deg, var(--color-blue), var(--color-navy))',
                    }}
                  />
                )}
                <div className="relative p-6 sm:p-8">
                  <span className="text-[13.5px] font-bold uppercase tracking-[.15em] text-sky-light">
                    Evento destacado
                  </span>
                  <h3 className="my-3 font-display text-[26px] font-medium leading-[1.08]">
                    {featuredEvent ? featuredEvent.title : 'Próximos encuentros de la comunidad'}
                  </h3>
                  <p className="mb-5 text-[15px] text-[#D2E2F4]">
                    {featuredEvent
                      ? `${svDate(featuredEvent.startsAt, { weekday: 'long', day: 'numeric', month: 'long' })} · ${eventTimeLabel(featuredEvent)} · ${featuredEvent.locationName}`
                      : 'Mirá la agenda de misas, vigilias y encuentros de la comunidad.'}
                  </p>
                  <Button href="/eventos" variant="white">
                    Ver la agenda
                  </Button>
                </div>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* SUMATE — sectores + grupos */}
      <section className="py-[clamp(36px,6vw,72px)]">
        <Container>
          <Reveal className="mb-10 max-w-[640px]">
            <h2 className="font-display text-[clamp(32px,4.2vw,52px)] font-medium leading-[1.04] tracking-[-.01em]">
              Sumate a la <em className="italic text-link">vida parroquial</em>
            </h2>
            <p className="mt-3 text-[18px] text-muted">
              Encontrá tu sector, participá en un grupo y crecé en la fe siguiendo a Jesús en
              comunidad.
            </p>
          </Reveal>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
            <h3 className="font-display text-[24px] font-medium">Sectores y ermitas</h3>
            <Link href="/sectores" className="whitespace-nowrap text-[15.5px] font-bold text-link">
              Ver todos los sectores →
            </Link>
          </div>
          {featuredSector && (
            <Reveal>
              <div className="grid grid-cols-2 items-stretch gap-8 overflow-hidden rounded-xl border border-border bg-surface max-[1040px]:grid-cols-1">
                <div className="relative min-h-[280px]">
                  <MediaImage cover={featuredSector.cover} />
                </div>
                <div className="flex flex-col p-9">
                  <span className="text-[13.5px] font-bold uppercase tracking-[.15em] text-link">
                    Sector destacado
                  </span>
                  <h3 className="my-3 font-display text-[28px] font-medium">
                    {featuredSector.name}
                  </h3>
                  {sectorSummary(featuredSector.name, featuredSector.summary) && (
                    <p className="text-[15px] leading-[1.55] text-muted">
                      {sectorSummary(featuredSector.name, featuredSector.summary)}
                    </p>
                  )}
                  <div className="my-5 flex flex-wrap gap-2">
                    {featuredSector.chapelName && (
                      <Badge variant="blue">{featuredSector.chapelName}</Badge>
                    )}
                    {/* Un badge con una URL adentro es el mismo bug que en el
                        detalle. `sector-8` ES el destacado, asi que esto se veia
                        en la portada del sitio. */}
                    {featuredSector.location?.address &&
                      !/^https?:\/\//i.test(featuredSector.location.address) && (
                        <Badge variant="sky">{featuredSector.location.address}</Badge>
                      )}
                  </div>
                  <div className="mt-auto">
                    <Button href={`/sectores/${featuredSector.slug}`}>Conocé este sector</Button>
                  </div>
                </div>
              </div>
            </Reveal>
          )}

          <div className="mb-4 mt-12 flex flex-wrap items-center justify-between gap-4">
            <h3 className="font-display text-[24px] font-medium">Grupos y ministerios</h3>
            <Link href="/grupos" className="whitespace-nowrap text-[15.5px] font-bold text-link">
              Ver todos los grupos →
            </Link>
          </div>
          <div className="grid grid-cols-3 gap-[22px] max-[980px]:grid-cols-1">
            {groupsRes.docs.map((g) => (
              <Reveal key={g.id}>
                <GroupCard group={g} as="h4" />
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <AppPromo download={deriveAppDownload(settings)} />

      {/* RADIO */}
      <section
        className="py-[clamp(36px,6vw,72px)] text-white"
        style={{ background: 'var(--color-navy)' }}
      >
        <Container>
          <Reveal className="mb-10">
            <h2 className="font-display text-[clamp(32px,4.2vw,52px)] font-medium leading-[1.04] tracking-[-.01em]">
              Radio <em className="italic text-sky-light">parroquial</em>
            </h2>
            <p className="mt-3 max-w-[46ch] text-[18px] text-[#B6C6DD]">
              Una compañía para vivir la fe cada día, con música católica y la programación de
              nuestra parroquia.
            </p>
          </Reveal>
          <Reveal>
            <RadioLiveBar programs={radioPrograms} />
          </Reveal>
        </Container>
      </section>

      {/* REFLEXION DE LA SEMANA */}
      <ReflectionFeature reflection={reflection} />

      {/* NOTICIAS + MULTIMEDIA */}
      <section className="bg-bg-soft py-[clamp(36px,6vw,72px)]">
        <Container>
          <div className="grid grid-cols-2 gap-8 max-[1040px]:grid-cols-1">
            <Reveal>
              <h2 className="mb-[26px] font-display text-[clamp(32px,4.2vw,52px)] font-medium leading-[1.04] tracking-[-.01em]">
                Noticias y <em className="italic text-link">formación</em>
              </h2>
              <div className="flex flex-col gap-[14px]">
                {noticias.map(([variant, cat, dt, title, desc, slug]) => (
                  <Link
                    key={title}
                    href={`/noticias/${slug}`}
                    className="grid grid-cols-[auto_1fr] items-center gap-4 rounded-lg border border-border bg-surface p-[18px_20px] [transition:transform_.16s,box-shadow_.2s,border-color_.2s] hover:-translate-y-1 hover:border-line-soft hover:shadow-md"
                  >
                    <Badge variant={variant} className="self-start">
                      {cat}
                    </Badge>
                    <div>
                      <div className="text-[13.5px] font-semibold text-muted">{dt}</div>
                      <h4 className="font-display text-[17px] font-semibold leading-[1.1]">
                        {title}
                      </h4>
                      <p className="mt-1 text-[14.5px] text-muted">{desc}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </Reveal>
            <Reveal>
              <h2 className="mb-[26px] font-display text-[clamp(32px,4.2vw,52px)] font-medium leading-[1.04] tracking-[-.01em]">
                Transmisiones y <em className="italic text-link">multimedia</em>
              </h2>
              <Link
                href={youtubeUrl ?? '/radio'}
                target={youtubeUrl ? '_blank' : undefined}
                rel={youtubeUrl ? 'noopener noreferrer' : undefined}
                className="relative flex min-h-[280px] flex-col justify-end overflow-hidden rounded-xl p-8 text-white transition-transform duration-200 hover:-translate-y-0.5"
                style={{
                  background:
                    'linear-gradient(160deg, #16406c, var(--color-navy) 55%, var(--color-navy-deep))',
                }}
              >
                <div
                  className="absolute inset-0"
                  aria-hidden="true"
                  style={{
                    background:
                      'radial-gradient(90% 70% at 82% 0%, rgba(97,194,230,.22), transparent 55%)',
                  }}
                />
                <span className="relative text-[13.5px] font-bold uppercase tracking-[.15em] text-sky-light">
                  YouTube · En vivo los domingos
                </span>
                <h3 className="relative mt-2 font-display text-[24px] font-medium leading-[1.1]">
                  Celebraciones, homilías y momentos especiales de la parroquia
                </h3>
                <span className="relative mt-4 text-[15.5px] font-bold text-white">
                  Ver transmisiones →
                </span>
              </Link>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* MISA + DEVOCIONES + SACRAMENTOS — solo si hay algo cargado en el CMS.
          Sin datos no se renderiza: nada de horarios editoriales.
          La columna derecha muestra devociones y, si no hay, sacramentos. Si no
          hay ninguna de las dos la seccion COLAPSA a una columna: antes quedaba
          un grid de dos con la derecha vacia, que es como estaba en produccion
          porque `sacraments` nunca se cargo. */}
      {(hasMisas || hasDevociones || hasSacramentos) && (
        <section id="misas" className="scroll-mt-24 py-[clamp(36px,6vw,72px)]">
          <Container>
            <Reveal>
              <SectionHead
                title="Celebrar juntos"
                emphasis="durante la semana"
                lead="La Eucaristía y los sacramentos alimentan nuestra vida cristiana. Consultá los horarios de las celebraciones y la información para prepararte."
              />
            </Reveal>
            <div
              className={`grid items-start gap-[30px] max-[1040px]:grid-cols-1 ${
                hasMisas && (hasDevociones || hasSacramentos)
                  ? 'grid-cols-[1.05fr_1.25fr]'
                  : 'grid-cols-1'
              }`}
            >
              {hasMisas && (
                <Reveal>
                  <div className="rounded-xl border border-border bg-blue-soft p-[30px]">
                    <span className="text-[13.5px] font-bold uppercase tracking-[.15em] text-link">
                      Horarios de misa
                    </span>
                    <h3 className="mb-5 mt-3 font-display text-[30px] font-medium leading-[1.05]">
                      Misas de la semana
                    </h3>
                    <div className="flex flex-col gap-[11px]">
                      {misas.map((m) => (
                        <div
                          key={m.id}
                          className="flex flex-wrap items-baseline justify-between gap-3 rounded-md bg-surface p-[16px_20px]"
                        >
                          <span className="font-semibold">{m.label}</span>
                          <span className="text-right font-extrabold text-link">
                            <ScheduleTimes value={m.time} />
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </Reveal>
              )}

              {hasDevociones ? (
                <Reveal>
                  <div className="rounded-xl border border-border bg-surface p-[30px]">
                    <span className="text-[13.5px] font-bold uppercase tracking-[.15em] text-link">
                      Durante la semana
                    </span>
                    <h3 className="mb-5 mt-3 font-display text-[30px] font-medium leading-[1.05]">
                      Devociones y confesiones
                    </h3>
                    <div className="flex flex-col gap-[11px]">
                      {devociones.map((d) => (
                        <div key={d.id} className="rounded-md bg-bg-soft p-[16px_20px]">
                          {d.detail && <b className="block font-display text-[17px]">{d.detail}</b>}
                          <span className="text-[15.5px] text-muted">
                            {d.kind === 'confesion' && !d.detail ? 'Confesiones · ' : ''}
                            {d.label} ·{' '}
                            <b className="font-extrabold text-link">
                              <ScheduleTimes value={d.time} />
                            </b>
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </Reveal>
              ) : hasSacramentos ? (
                <Reveal>
                  <div className="grid grid-cols-2 gap-[18px] max-[600px]:grid-cols-1">
                    {sacramentos.map((s) => (
                      <div
                        key={s.title}
                        className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-6"
                      >
                        <span
                          className="grid h-12 w-12 place-items-center rounded-[13px] bg-blue font-display text-[20px] font-semibold text-white"
                          aria-hidden="true"
                        >
                          {s.title.charAt(0).toUpperCase()}
                        </span>
                        <h4 className="font-display text-[20px] font-semibold">{s.title}</h4>
                        <p className="text-[15px] leading-[1.45] text-muted">{s.detail}</p>
                      </div>
                    ))}
                  </div>
                </Reveal>
              ) : null}
            </div>

            {/* Este boton existio y se borro cuando /horarios dejo de existir,
                por quedar sin destino. Ahora tiene destino y vuelve. */}
            <Reveal className="mt-8 flex justify-center">
              <Button href="/horarios" variant="ghost">
                Ver todos los horarios →
              </Button>
            </Reveal>
          </Container>
        </section>
      )}
      <ClergySection profiles={clergyProfiles} />
      <SponsorStrip sponsors={sponsors} />
    </>
  )
}

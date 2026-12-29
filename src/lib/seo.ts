import type { Metadata } from 'next'
import { LOGO_URL, PARISH_PHONE_INTL, SITE_URL } from '@/lib/site-url'
import { FACEBOOK_PAGE, YOUTUBE_CHANNEL } from '@/lib/social-live'
import { optimizedUrl } from '@/lib/image'
import { hasRichText } from '@/lib/rich-text'
import { eventTimeLabel, hasExactTime, svDay } from '@/lib/event-time'
import { svDate, svIso, svTime } from '@/lib/sv-date'

/**
 * Metadatos de cada pagina para Google y para la vista previa al compartir.
 *
 * Next.js reemplaza el objeto `openGraph` entero cuando una pagina define el
 * suyo, y si no lo define hereda el del layout. Por eso antes todas las paginas
 * se compartian por WhatsApp con el titulo y la descripcion de la portada, y
 * ninguna salvo la portada tenia direccion canonica. `pageMetadata` arma las
 * tres cosas juntas para que no se desalineen.
 */

export const PARISH_NAME = 'Parroquia Inmaculada Concepción de María'
/** Como la llama la gente (y como se llama su pagina de Facebook). */
export const PARISH_SHORT_NAME = 'Parroquia de Ciudad Arce'
const SITE_NAME = `${PARISH_NAME} · Ciudad Arce`

type ImageLike = { url?: string | null; alt?: string | null } | number | null | undefined

/** Recorta a ~160 caracteres sin cortar una palabra a la mitad. */
export function clampDescription(text: string, max = 160): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean
  const cut = clean.slice(0, max - 1)
  const lastSpace = cut.lastIndexOf(' ')
  return `${(lastSpace > 80 ? cut.slice(0, lastSpace) : cut).replace(/[\s,.;:·-]+$/, '')}…`
}

export function pageMetadata({
  title,
  description,
  path,
  image,
  noindex = false,
  ogType = 'website',
}: {
  /** Titulo corto: el layout le agrega " · Parroquia de Ciudad Arce". */
  title: string
  description: string
  /** Ruta desde la raiz, ej. "/horarios". */
  path: string
  /** Foto propia de la pagina (portada del sector, del evento...). */
  image?: ImageLike
  /** Paginas casi vacias: que Google no las muestre, pero que siga los enlaces. */
  noindex?: boolean
  ogType?: 'website' | 'article'
}): Metadata {
  const desc = clampDescription(description)
  const url = path === '/' ? SITE_URL : `${SITE_URL}${path}`
  const img = image && typeof image === 'object' && image.url ? image : null
  return {
    title,
    description: desc,
    alternates: { canonical: path },
    openGraph: {
      type: ogType,
      locale: 'es_SV',
      siteName: SITE_NAME,
      title: `${title} · ${SITE_NAME}`,
      description: desc,
      url,
      // Sin foto propia se usa la imagen general (/imagen-compartir). Hay que
      // nombrarla: al definir openGraph aqui, Next ya no hereda la del padre.
      images: img
        ? [{ url: optimizedUrl(img.url as string, 1200), width: 1200, alt: img.alt ?? title }]
        : [{ url: '/imagen-compartir', width: 1200, height: 630, alt: SITE_NAME }],
    },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  }
}

/**
 * Un sector o grupo sin descripcion ni historia publica solo "Pronto habrá más
 * información". Esas paginas no se ofrecen a Google (noindex y fuera del mapa
 * del sitio) hasta que tengan texto; en cuanto se carga, vuelven solas.
 */
export function hasBodyText(doc: { description?: unknown; history?: unknown }): boolean {
  return hasRichText(doc.description) || hasRichText(doc.history)
}

/**
 * Descripcion de un sector para Google. Muchos resumenes solo dicen "Sector 22,
 * Ciudad Obrera. Patrono: San José Obrero.": se completa con la ermita y con la
 * parroquia y el municipio, que es lo que la gente escribe al buscar.
 */
export function sectorDescription(sector: {
  name: string
  summary?: string | null
  chapelName?: string | null
}): string {
  const base = (sector.summary?.trim() || sector.name).replace(/[.\s]+$/, '')
  const chapel = sector.chapelName?.trim()
  const parts = [base]
  if (chapel && !`${sector.name} ${base}`.includes(chapel)) {
    parts.push(/^(ermita|casa|capilla)\b/i.test(chapel) ? chapel : `Ermita ${chapel}`)
  }
  if (!base.includes('Ciudad Arce')) parts.push(PARISH_SHORT_NAME)
  return `${parts.join('. ')}.`
}

type EventLike = {
  title: string
  slug?: string | null
  startsAt: string
  endsAt?: string | null
  locationName?: string | null
  cover?: ImageLike
  description?: unknown
}

/**
 * Un evento ya paso cuando termino (o empezo, si no tiene fin) antes de hoy.
 * Las paginas de eventos pasados siguen abiertas para quien tenga el enlace,
 * pero salen del mapa del sitio y de Google: son 2 lineas y ya no le sirven a
 * nadie que busque.
 */
export function isPastEvent(event: Pick<EventLike, 'startsAt' | 'endsAt'>, now = new Date()) {
  const end = new Date(event.endsAt || event.startsAt)
  // Un dia de gracia: el evento de anoche sigue valiendo hoy.
  return end.getTime() < now.getTime() - 24 * 60 * 60 * 1000
}

/** "Santa Misa de Nochebuena: jueves 24 de diciembre de 2026, 8:00 p. m., en Templo parroquial." */
export function eventDescription(event: EventLike): string {
  const fecha = svDate(event.startsAt, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
  const hora = !hasExactTime(event)
    ? eventTimeLabel(event).toLowerCase()
    : event.endsAt
      ? `de ${svTime(event.startsAt)} a ${svTime(event.endsAt)}`
      : svTime(event.startsAt)
  const lugar = event.locationName ? `, en ${event.locationName}` : ''
  return `${event.title}: ${fecha}, ${hora}${lugar}. ${PARISH_NAME}, Ciudad Arce.`
}

/**
 * Datos estructurados de un evento proximo, para que Google lo muestre con fecha
 * y lugar. `endDate` va solo si la parroquia cargo la hora de fin: Google pide no
 * adivinar horas. `offers` y `performer` son para eventos con entradas y
 * artistas; en una misa no aplican, aunque Search Console los sugiera.
 */
export function eventJsonLd(event: EventLike) {
  const img = event.cover && typeof event.cover === 'object' && event.cover.url ? event.cover : null
  return {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: event.title,
    description: eventDescription(event),
    // Sin hora confirmada va solo la fecha: la guardada es de relleno.
    startDate: hasExactTime(event) ? svIso(event.startsAt) : svDay(event.startsAt),
    ...(event.endsAt && hasExactTime(event) ? { endDate: svIso(event.endsAt) } : {}),
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    url: `${SITE_URL}/eventos/${event.slug}`,
    location: {
      '@type': 'Place',
      name: event.locationName || PARISH_NAME,
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Ciudad Arce',
        addressRegion: 'La Libertad',
        addressCountry: 'SV',
      },
    },
    organizer: { '@type': 'Organization', name: PARISH_NAME, url: SITE_URL },
    // Sin foto propia, la imagen general con el logo (la misma que al compartir).
    image: [absoluteUrl(img ? optimizedUrl(img.url as string, 1200) : '/imagen-compartir')],
  }
}

/**
 * Datos estructurados de la parroquia: solo lo que la web ya publica. Las redes
 * y el mapa salen del global `contact`. La calle se agrega cuando la parroquia
 * la confirme; no se inventa.
 */
export function parishJsonLd(
  contact: { mapUrl?: string | null; channels?: { url?: string | null }[] | null },
  heroImage?: string | null,
) {
  const sameAs = Array.from(
    new Set([
      FACEBOOK_PAGE,
      YOUTUBE_CHANNEL,
      ...(contact.channels ?? []).map((c) => c.url).filter((u): u is string => !!u),
    ]),
  )
  return {
    '@context': 'https://schema.org',
    '@type': 'CatholicChurch',
    '@id': `${SITE_URL}/#parroquia`,
    name: PARISH_NAME,
    alternateName: PARISH_SHORT_NAME,
    url: SITE_URL,
    logo: LOGO_URL,
    telephone: PARISH_PHONE_INTL,
    ...(heroImage ? { image: absoluteUrl(optimizedUrl(heroImage, 1200)) } : {}),
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Ciudad Arce',
      addressRegion: 'La Libertad',
      addressCountry: 'SV',
    },
    // El templo, segun el enlace de Google Maps que la parroquia tiene en /admin.
    geo: { '@type': 'GeoCoordinates', latitude: 13.8421636, longitude: -89.446543 },
    ...(contact.mapUrl ? { hasMap: contact.mapUrl } : {}),
    sameAs,
  }
}

/** Nombre del sitio en los resultados de Google (hoy muestra solo "Ciudad Arce"). */
export function websiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: PARISH_SHORT_NAME,
    alternateName: [PARISH_NAME, 'parroquiaciudadarce.org'],
    url: `${SITE_URL}/`,
    inLanguage: 'es',
    publisher: { '@id': `${SITE_URL}/#parroquia` },
  }
}

/** Ruta "Inicio > Sectores > ..." para que Google la muestre bajo el titulo. */
export function breadcrumbJsonLd(crumbs: { label: string; href?: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.label,
      ...(c.href ? { item: `${SITE_URL}${c.href}` } : {}),
    })),
  }
}

/** Datos estructurados de la app, para que Google entienda que es gratis y para Android. */
export function appJsonLd(version: string | null) {
  return {
    '@context': 'https://schema.org',
    '@type': 'MobileApplication',
    name: 'Parroquia Ciudad Arce',
    operatingSystem: 'ANDROID',
    applicationCategory: 'LifestyleApplication',
    inLanguage: 'es',
    url: `${SITE_URL}/app`,
    image: `${SITE_URL}/img/app/inicio.jpg`,
    ...(version ? { softwareVersion: version } : {}),
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    publisher: { '@type': 'Organization', name: PARISH_NAME, url: SITE_URL },
  }
}

export function absoluteUrl(url: string): string {
  return url.startsWith('/') ? `${SITE_URL}${url}` : url
}

/** JSON-LD listo para <script type="application/ld+json">, sin romper el HTML. */
export function jsonLdString(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}

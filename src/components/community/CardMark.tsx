import type { Media } from '@/payload-types'
import type { Variant } from '@/components/ui/Badge'
import { Icon, type IconName } from '@/components/ui/Icon'
import { fixedImg } from '@/lib/image'

/**
 * Solo el FONDO sale de los tintes de `Badge` (ds.css:132-135). La letra va
 * siempre en `navy`, y no en el color de acento que usa `Badge`.
 *
 * Por que: los pares de `Badge` no llegan a WCAG AA para este tamano.
 * Verificado — `sky-tint`/`sky` da 3.11:1 y `amber-soft`/`#B96E12` da 3.26:1,
 * cuando el monograma (21px, peso 600) exige 4.5:1; el piso de "texto grande"
 * (3:1) pide 24px, o 18.66px en peso 700, y este no califica. Con `navy` los
 * tres tintes quedan entre 13:1 y 15:1.
 *
 * `Badge` sigue con sus pares originales a 12.5px: arreglarlo es otra obra, y
 * esta no lo toca. Lo que no se hace es propagar el problema a un elemento mas
 * grande.
 */
const tints: Record<Variant, string> = {
  blue: 'bg-blue-tint text-heading-2',
  sky: 'bg-sky-tint text-heading-2',
  amber: 'bg-amber-soft text-heading-2',
  live: 'bg-amber text-white',
}

/**
 * El emblema de la tarjeta: el logo del grupo si esta cargado, o un monograma con
 * la inicial sobre el tinte de su tipo.
 *
 * El logo va con `object-contain`, no `cover`: es un isotipo, recortarlo lo
 * arruina.
 *
 * Tanto el monograma (`aria-hidden`) como el logo (`alt=""`) son DECORATIVOS
 * aca: el nombre del grupo viene inmediatamente despues, dentro del mismo link,
 * asi que anunciarlo dos veces es ruido. No es que el `alt` sobre — la
 * coleccion `media` lo sigue exigiendo y se usa donde la imagen SI carga
 * significado (`PhotoGallery`, `MediaImage`, la foto de grupo). Aca no lo carga.
 *
 * Efecto lateral util: hoy varios logos tienen el nombre del archivo como `alt`
 * ("asdasdad.jpeg"), y un lector de pantalla los anunciaba antes del nombre real
 * del grupo. Corregir esos textos en /admin sigue haciendo falta igual.
 *
 * Se usa <img> normal y no next/image, igual que `MediaImage`; la imagen pasa
 * achicada por el optimizador (src/lib/image.ts).
 */
export function CardMark({
  logo,
  name,
  variant = 'blue',
  icon,
}: {
  logo?: number | Media | null
  name: string
  variant?: Variant
  /** Dibujo del grupo; sin él, queda la inicial. */
  icon?: IconName
}) {
  const img = typeof logo === 'object' && logo !== null && logo.url ? logo : null

  if (img) {
    return (
      <div className="flex h-[46px] w-[46px] flex-none items-center justify-center overflow-hidden rounded-md">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          {...fixedImg(img.url as string, 96)}
          alt=""
          loading="lazy"
          className="h-full w-full object-contain"
        />
      </div>
    )
  }

  return (
    <div
      className={`flex h-[46px] w-[46px] flex-none items-center justify-center rounded-md font-display text-[21px] font-semibold ${tints[variant]}`}
      aria-hidden="true"
    >
      {icon ? <Icon name={icon} className="h-6 w-6" /> : name.trim().charAt(0).toUpperCase()}
    </div>
  )
}

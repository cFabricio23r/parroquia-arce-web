import type { Group } from '@/payload-types'
import { formatFeastDate } from '@/lib/months'
import { SidebarCard } from './SidebarCard'
import { responsiveImg } from '@/lib/image'

/** Los créditos copiados de Wikimedia llegan en inglés y con el autor repetido. */
const readableCredit = (credit?: string) =>
  credit
    ?.replace(/(unknown author)+/gi, 'Autor desconocido')
    .replace(/public domain/gi, 'Dominio público')

type Feast = { name: string; day?: number | null; month?: string | null; id?: string | null }

/**
 * El patrono de un grupo en el aside del detalle.
 *
 * Las tres partes (nombre, imagen, fiestas) son independientes porque los datos
 * reales lo son: la Comision de Liturgia manda nombre e imagen sin fecha, la IAM
 * manda dos patronos con fecha y ninguno en `name`, y la Escuela manda solo la
 * imagen porque dice que no tiene patrono asignado. Si no hay ninguna de las tres,
 * no se dibuja nada — igual que PerseveranceStat y TeamList.
 *
 * Una fiesta sin `name` no cuenta: es la misma guarda que usa ChapelCard.
 */
export function PatronCard({
  patron,
  feasts,
}: {
  patron?: Group['patron'] | null
  feasts?: Feast[] | null
}) {
  const image = typeof patron?.image === 'object' && patron.image?.url ? patron.image : null
  const named = (feasts ?? []).filter((f) => f?.name)
  const imageSource = image?.caption?.match(/https:\/\/commons\.wikimedia\.org\/\S+/)?.[0]
  const imageCredit = readableCredit(image?.credit?.split(' · https')[0])
  if (!patron?.name && !image && named.length === 0) return null

  return (
    <SidebarCard
      icon="calendar"
      title={!patron?.name && named.length === 0 ? 'Imagen de referencia' : 'Patrono'}
      className="mt-6"
    >
      {image && (
        <div className="mb-4 overflow-hidden rounded-md">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            {...responsiveImg(image.url as string, { sizes: '360px', max: 640 })}
            alt={image.alt}
            loading="lazy"
            decoding="async"
            className="max-h-[180px] w-full object-contain"
          />
          {imageCredit && <p className="mt-2 break-words text-[13px] text-muted">{imageCredit}</p>}
          {imageSource && (
            <a
              href={imageSource}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-block text-[13px] text-blue underline"
            >
              Fuente y licencia de la imagen
            </a>
          )}
        </div>
      )}
      {patron?.name && <p className="text-[15.5px] font-bold">{patron.name}</p>}
      {named.length > 0 && (
        <ul className={`flex flex-col gap-1 text-[15.5px] ${patron?.name ? 'mt-3' : ''}`}>
          {named.map((f, i) => {
            const when = formatFeastDate(f.day, f.month)
            return (
              <li key={f.id ?? i}>
                <span className="font-bold">{f.name}</span>
                {when && <span className="text-muted"> · {when}</span>}
              </li>
            )
          })}
        </ul>
      )}
    </SidebarCard>
  )
}

import type { Media } from '@/payload-types'
import { responsiveImg } from '@/lib/image'

/**
 * Renderiza el cover de Supabase, o el gradiente placeholder (ds.css:185-187)
 * cuando no hay imagen. Con depth default, `cover` viene como objeto Media
 * poblado; si es un number (id sin poblar) o null, cae al placeholder.
 *
 * Se usa <img> normal, no next/image, pero `src`/`srcSet` pasan por el
 * optimizador (src/lib/image.ts): las fotos originales llegan a 10 MB.
 */
export function MediaImage({
  cover,
  className = '',
  eager = false,
  sizes = '(max-width: 768px) 100vw, 50vw',
}: {
  cover?: number | Media | null
  className?: string
  /** Portada arriba de la página: carga enseguida. El resto, diferido. */
  eager?: boolean
  /** Ancho que ocupa en pantalla; el navegador baja la versión justa. */
  sizes?: string
}) {
  const isPopulated = typeof cover === 'object' && cover !== null && !!cover.url

  if (isPopulated) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        {...responsiveImg(cover.url as string, { sizes })}
        alt={cover.alt}
        loading={eager ? 'eager' : 'lazy'}
        fetchPriority={eager ? 'high' : undefined}
        decoding="async"
        className={`h-full w-full object-cover ${className}`}
      />
    )
  }

  // Placeholder — gradiente de ds.css:185-187.
  return (
    <div
      className={`h-full w-full ${className}`}
      aria-hidden="true"
      style={{
        background:
          'radial-gradient(120% 90% at 70% 8%, var(--color-sky-light), transparent 55%), linear-gradient(155deg, var(--color-sky) 0%, var(--color-blue) 55%, var(--color-navy) 100%)',
      }}
    />
  )
}

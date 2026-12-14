/**
 * Fotos livianas sin cambiar como se suben.
 *
 * Las imagenes viven en el bucket publico `media` de Supabase tal como se
 * subieron: hay fotos de camara de 10 MB (4000 x 6000 px) que el celular bajaba
 * enteras para mostrarlas a 300 px. En vez de pasar todo a next/image (que pide
 * otro marcado y cajas con tamano fijo), seguimos usando <img> pero apuntando
 * `src`/`srcSet` al optimizador de Next (`/_next/image`), que las achica, las
 * pasa a WebP/AVIF y las guarda en cache. El dominio esta autorizado en
 * `images.remotePatterns` de next.config.ts.
 *
 * Solo se optimizan las fotos del bucket (y las de /api/media/file). Lo demas
 * (SVG, GIF animados, imagenes firmadas de Meta, archivos de /public) se deja
 * tal cual.
 */

export const SUPABASE_MEDIA_PREFIX =
  'https://wdpzcgpkuefpcdxgihmn.supabase.co/storage/v1/object/public/media/'

/**
 * Anchos que el optimizador acepta. Tienen que coincidir con
 * `images.deviceSizes` + `images.imageSizes` de next.config.ts: un ancho que no
 * este en esas listas devuelve 400.
 */
export const IMAGE_WIDTHS = [64, 96, 128, 256, 384, 640, 828, 1200, 1920] as const
export type ImageWidth = (typeof IMAGE_WIDTHS)[number]

const QUALITY = 75

export function isOptimizable(url: string | null | undefined): url is string {
  if (!url) return false
  if (/\.(svg|gif)(\?|$)/i.test(url)) return false
  return url.startsWith(SUPABASE_MEDIA_PREFIX) || url.startsWith('/api/media/file/')
}

/** URL de la foto achicada a `width` px de ancho (o la original si no aplica). */
export function optimizedUrl(url: string, width: ImageWidth): string {
  if (!isOptimizable(url)) return url
  return `/_next/image?url=${encodeURIComponent(url)}&w=${width}&q=${QUALITY}`
}

/**
 * Atributos `src`, `srcSet` y `sizes` para un <img>. `sizes` dice que ancho
 * ocupa la foto en pantalla; con eso el navegador baja la version justa.
 * `max` corta la lista: un avatar de 40 px nunca necesita 1920.
 */
export function responsiveImg(
  url: string,
  { sizes, max = 1920 }: { sizes: string; max?: ImageWidth },
): { src: string; srcSet?: string; sizes?: string } {
  if (!isOptimizable(url)) return { src: url }
  const widths = IMAGE_WIDTHS.filter((w) => w >= 256 && w <= max)
  const list = widths.length ? widths : [max]
  return {
    src: optimizedUrl(url, list[list.length - 1]),
    srcSet: list.map((w) => `${optimizedUrl(url, w)} ${w}w`).join(', '),
    sizes,
  }
}

/** Para iconos y logos de tamano fijo: una version al doble de su tamano. */
export function fixedImg(url: string, width: ImageWidth): { src: string } {
  return { src: optimizedUrl(url, width) }
}

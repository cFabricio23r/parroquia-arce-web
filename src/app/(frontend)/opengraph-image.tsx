import { OG_ALT, OG_SIZE, parishShareImage } from '@/lib/og-image'

// Imagen al compartir para las paginas que no definen su propio openGraph.
export const alt = OG_ALT
export const size = OG_SIZE
export const contentType = 'image/png'
export const revalidate = 86400

export default function OpenGraphImage() {
  return parishShareImage()
}

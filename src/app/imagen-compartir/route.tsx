import { parishShareImage } from '@/lib/og-image'

// Misma imagen que opengraph-image.tsx, pero en una direccion fija. Las paginas
// que definen su propio openGraph la nombran (ver pageMetadata en lib/seo.ts),
// porque la de opengraph-image lleva un sufijo que cambia en cada version.
export const revalidate = 86400

export function GET() {
  return parishShareImage()
}

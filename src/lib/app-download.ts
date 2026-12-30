import type { Setting } from '@/payload-types'

export type AppDownload =
  | {
      ready: true
      url: string
      version: string | null
      sizeMb: number | null
      /** El enlace es la ficha de Google Play: se instala desde la tienda, sin pasos. */
      store?: true
    }
  | { ready: false }

/**
 * Los botones de descarga pasan por esta pagina y no van directo al APK: asi
 * cada descarga cuenta como una visita (el plan gratis de Vercel no mide clics
 * sueltos) y la persona ve los pasos de instalacion justo cuando los necesita.
 */
export const DOWNLOAD_PAGE = '/app/descargar'

/** `https://` con dominio de verdad: un prefijo solo dejaria un boton que no lleva a nada. */
export function isDownloadUrl(value: string): boolean {
  if (!value.startsWith('https://') || /\s/.test(value)) return false
  try {
    return new URL(value).hostname.length > 0
  } catch {
    return false
  }
}

/**
 * Unica fuente de verdad de "la descarga de la app esta lista". La pagina /app,
 * el pie y la portada leen esto, nunca `settings.app.*` suelto: asi un enlace
 * vacio o `http://` no se convierte en un boton roto en ningun lado.
 */
/** El enlace lleva a Google Play y no a un archivo APK. */
export function isPlayStoreUrl(value: string): boolean {
  try {
    return new URL(value).hostname === 'play.google.com'
  } catch {
    return false
  }
}

export function deriveAppDownload(settings: Pick<Setting, 'app'> | null | undefined): AppDownload {
  const app = settings?.app
  const url = app?.androidUrl?.trim() ?? ''
  if (app?.available !== true || !isDownloadUrl(url)) return { ready: false }

  const version = app.version?.trim() || null
  const size = typeof app.sizeMb === 'number' ? Math.round(app.sizeMb) : NaN
  const download = { ready: true as const, url, version, sizeMb: size >= 1 ? size : null }
  return isPlayStoreUrl(url) ? { ...download, store: true } : download
}

/** La linea bajo el boton: "Versión 0.1.0 · 135 MB", o lo que haya cargado. */
export function formatAppMeta(d: { version: string | null; sizeMb: number | null }): string | null {
  const parts = [d.version && `Versión ${d.version}`, d.sizeMb && `${d.sizeMb} MB`].filter(Boolean)
  return parts.length ? parts.join(' · ') : null
}

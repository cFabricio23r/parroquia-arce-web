import { SITE_URL } from '@/lib/site-url'

/** La dirección pública de una página, que es lo que se comparte. */
export function shareUrl(path: string): string {
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`
}

/** El mensaje que viaja: el título y, debajo, el enlace. */
export function shareText(title: string, path: string): string {
  return `${title.trim()}\n${shareUrl(path)}`
}

/** WhatsApp con el mensaje ya escrito, para donde no hay menú de compartir. */
export function whatsappShareUrl(title: string, path: string): string {
  return `https://wa.me/?text=${encodeURIComponent(shareText(title, path))}`
}

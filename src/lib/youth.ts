import type { Event } from '@/payload-types'

/** La línea del plan pastoral que reúne a los grupos de niños, jóvenes y vocaciones. */
export const YOUTH_LINE = 'ninez-juventud-vocacion'

/**
 * Las actividades no están enlazadas a un grupo en el CMS, así que se reconocen
 * por lo que dicen: el título o la descripción ("Dirigido a: Jóvenes de PJ",
 * "Responsable: Pastoral Juvenil") nombran a los jóvenes o a sus grupos.
 */
const YOUTH_WORDS = /\bj[oó]ven(es)?\b|juvenil|juventud|\bP\.?\s?J\b|\bJUMI\b|vocacional/i

function plainText(node: unknown): string {
  if (!node || typeof node !== 'object') return ''
  const n = node as { text?: unknown; children?: unknown; root?: unknown }
  if (typeof n.text === 'string') return n.text
  if (n.root) return plainText(n.root)
  return Array.isArray(n.children) ? n.children.map(plainText).join(' ') : ''
}

export function isYouthEvent(e: Pick<Event, 'title' | 'description'>): boolean {
  return YOUTH_WORDS.test(e.title) || YOUTH_WORDS.test(plainText(e.description))
}

/** El número de WhatsApp como lo quiere `wa.me`: solo dígitos, con el 503. */
export function whatsappUrl(number?: string | null): string | null {
  const digits = (number ?? '').replace(/\D/g, '')
  if (digits.length < 8) return null
  return `https://wa.me/${digits.length === 8 ? `503${digits}` : digits}`
}

/** Un enlace cargado a mano solo se usa si es https. */
export function safeLink(url?: string | null): string | null {
  const text = (url ?? '').trim()
  return /^https:\/\/\S+$/i.test(text) ? text : null
}

/** De una relación de Payload, solo los documentos poblados y publicados. */
export function populated<T extends { id: number; status?: string | null }>(
  list?: (number | T)[] | null,
): T[] {
  return (list ?? []).filter(
    (d): d is T => typeof d === 'object' && d !== null && (d.status ?? 'published') === 'published',
  )
}

type SectorRef = {
  name: string
  number?: number | null
  groups?: (number | { id: number })[] | null
}

/** «Sector 22», o el nombre si no tiene número. El sector sale de «Sectores → Grupos». */
export function sectorLabels(sectors: SectorRef[]): Map<number, string> {
  const map = new Map<number, string>()
  for (const s of sectors) {
    const label = s.number != null ? `Sector ${s.number}` : s.name
    for (const g of s.groups ?? []) {
      const id = typeof g === 'object' ? g.id : g
      if (!map.has(id)) map.set(id, label)
    }
  }
  return map
}

/** Lo que es de la Pastoral Juvenil en sentido estricto (no JUMI ni vocaciones). */
const PJ_WORDS = /pastoral juvenil|grupos? juvenil(es)?|\bP\.?\s?J\b/i

/** Una actividad de la Pastoral Juvenil: la única a la que responde su WhatsApp. */
export function isPastoralJuvenilEvent(e: Pick<Event, 'title' | 'description'>): boolean {
  return PJ_WORDS.test(e.title) || PJ_WORDS.test(plainText(e.description))
}

/** Enlace de WhatsApp con el mensaje ya escrito, o null si no hay número. */
export function whatsappMessageUrl(number: string | null | undefined, message: string) {
  const base = whatsappUrl(number)
  return base ? `${base}?text=${encodeURIComponent(message)}` : null
}

export const wantToGoMessage = (title: string) =>
  `Hola, vi «${title}» en la web de la parroquia y quiero ir.`
export const wantToJoinMessage = (name: string) =>
  `Hola, vi «${name}» en la web de la parroquia y quiero sumarme.`

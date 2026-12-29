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

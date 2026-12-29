import { svParts, svTime } from '@/lib/sv-date'

/**
 * Hora visible de una actividad.
 *
 * `startsAt` siempre lleva hora, así que las actividades sin hora en la
 * calendarización se guardan de 8:00 a. m. a 5:00 p. m. con una nota como primer
 * párrafo ("Todo el día.", "Hora por confirmar."...). Mostrar "8:00 a. m." en esos
 * casos sería inventar una hora: se muestra la nota.
 *
 * Si alguien corrige la hora en /admin y se olvida de borrar la nota, manda la hora.
 */
const LABELS: Record<string, string> = {
  'todo el día': 'Todo el día',
  'medio día': 'Medio día',
  'hora pendiente': 'Hora por confirmar',
  'hora por confirmar': 'Hora por confirmar',
  'hora según cada sector': 'Hora según cada sector',
  'hora establecida por el apóstol de cada sector': 'Hora según cada sector',
  'se celebra en las misas del día': 'En las misas del día',
  'se realiza en el convivio parroquial': 'En el convivio parroquial',
}

type TimedEvent = { startsAt: string; endsAt?: string | null; description?: unknown }

function firstParagraph(description: unknown): string {
  const node = (
    description as { root?: { children?: { children?: { text?: unknown }[] }[] } } | null
  )?.root?.children?.[0]
  return (node?.children ?? []).map((c) => (typeof c.text === 'string' ? c.text : '')).join('')
}

const svClock = (value: string) =>
  new Date(value).toLocaleTimeString('en-GB', {
    timeZone: 'America/El_Salvador',
    hour: '2-digit',
    minute: '2-digit',
  })

function noteLabel(event: TimedEvent): string | null {
  const isPlaceholder =
    svClock(event.startsAt) === '08:00' && !!event.endsAt && svClock(event.endsAt) === '17:00'
  if (!isPlaceholder) return null
  return LABELS[firstParagraph(event.description).trim().replace(/\.$/, '').toLowerCase()] ?? null
}

/** `false` cuando la hora guardada es solo de relleno. */
export const hasExactTime = (event: TimedEvent) => noteLabel(event) === null

export function eventTimeLabel(event: TimedEvent, { range = false } = {}): string {
  const note = noteLabel(event)
  if (note) return note
  const start = svTime(event.startsAt)
  return range && event.endsAt ? `${start} a ${svTime(event.endsAt)}` : start
}

/** "2027-01-10": la fecha sola, para Google cuando no hay hora. */
export function svDay(value: string): string {
  const { year, month, day } = svParts(value)
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

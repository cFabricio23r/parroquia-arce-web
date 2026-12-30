import type { Event } from '@/payload-types'
import { eventTimeLabel, svDay } from '@/lib/event-time'
import { EVENT_TYPE_LABELS, eventTypeLabel } from '@/lib/event-types'
import { MONTHS } from '@/lib/months'
import { svDate, svParts } from '@/lib/sv-date'
import { isYouthEvent } from '@/lib/youth'

/** Lo único que la agenda necesita de una actividad: viaja al navegador el año entero. */
export type AgendaItem = {
  id: string
  slug: string
  title: string
  /** "2027-01-10", en hora de El Salvador. */
  day: string
  time: string
  place: string
  /** Clave del tipo; '' si no tiene. */
  type: string
  /** Es de jóvenes (lo dice su título o su descripción). */
  youth: boolean
}

/** Filtro «Jóvenes»: no es un tipo del CMS, cruza todos los tipos. */
export const YOUTH_FILTER = 'jovenes'

/** Filtro para las actividades sin tipo cargado: que no desaparezcan al filtrar. */
export const OTHER_TYPE = 'otras'

export function toAgendaItem(
  e: Pick<
    Event,
    'id' | 'slug' | 'title' | 'startsAt' | 'endsAt' | 'description' | 'locationName' | 'eventType'
  >,
): AgendaItem {
  return {
    id: String(e.id),
    slug: e.slug ?? '',
    title: e.title,
    day: svDay(e.startsAt),
    time: eventTimeLabel(e),
    place: e.locationName ?? '',
    type: eventTypeLabel(e.eventType) ? (e.eventType as string) : '',
    youth: isYouthEvent(e),
  }
}

/** "2027-01" -> "Enero 2027" */
export function monthLabel(key: string): string {
  const [year, month] = key.split('-')
  const name = MONTHS[Number(month) - 1]?.label ?? ''
  return `${name.charAt(0).toUpperCase()}${name.slice(1)} ${year}`
}

/** Meses con actividades, en orden. */
export function monthsOf(items: AgendaItem[]): string[] {
  return [...new Set(items.map((i) => i.day.slice(0, 7)))].sort()
}

/** El primer mes que tiene algo de ese filtro, para no abrir un mes vacío. */
export function firstMonthOf(items: AgendaItem[], filter: string): string | undefined {
  return items.find((i) => matches(i, filter))?.day.slice(0, 7)
}

const filterKey = (item: AgendaItem) => item.type || OTHER_TYPE
const matches = (item: AgendaItem, filter: string) =>
  !filter || (filter === YOUTH_FILTER ? item.youth : filterKey(item) === filter)

/** Filtros presentes: «Jóvenes» primero, los tipos en el orden del CMS y "Otras" al final. */
export function typesOf(items: AgendaItem[]): { value: string; label: string }[] {
  const present = new Set(items.map(filterKey))
  const types = Object.entries(EVENT_TYPE_LABELS)
    .filter(([value]) => present.has(value))
    .map(([value, label]) => ({ value: value as string, label: label as string }))
  // Con un solo tipo (o ninguno) "Otras" no distingue nada.
  if (types.length > 0 && present.has(OTHER_TYPE)) types.push({ value: OTHER_TYPE, label: 'Otras' })
  if (items.some((i) => i.youth)) types.unshift({ value: YOUTH_FILTER, label: 'Jóvenes' })
  return types
}

export type AgendaDay = { day: string; number: string; weekday: string; items: AgendaItem[] }

/** Las actividades de un mes (y un tipo), agrupadas por día. */
export function daysOf(items: AgendaItem[], month: string, type: string): AgendaDay[] {
  const days = new Map<string, AgendaDay>()
  for (const item of items) {
    if (!item.day.startsWith(month) || !matches(item, type)) continue
    let group = days.get(item.day)
    if (!group) {
      // Mediodía UTC: el mismo día en El Salvador.
      const at = `${item.day}T12:00:00Z`
      group = {
        day: item.day,
        number: String(svParts(at).day),
        weekday: svDate(at, { weekday: 'long' }),
        items: [],
      }
      days.set(item.day, group)
    }
    group.items.push(item)
  }
  return [...days.values()]
}

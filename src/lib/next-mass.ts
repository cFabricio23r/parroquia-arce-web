import type { MassRow } from '@/lib/parish-schedule'
import { hasExactTime } from '@/lib/event-time'
import { svDate, svParts, svStartOfToday, svTime } from '@/lib/sv-date'

/**
 * La próxima misa en el templo, para la portada.
 *
 * Sale de dos fuentes que ya existen: el horario fijo de la semana (global
 * `contact`) y las misas cargadas en la agenda. La regla es la de siempre: antes
 * que mandar a alguien a una misa que no existe, no se dice nada. Por eso:
 *
 * - De lunes a sábado, una misa de la agenda en el templo REEMPLAZA al horario
 *   fijo de ese día (el 31 de diciembre es a las 8, no a las 6:30). El domingo se
 *   suma, porque las misas de siempre no se quitan.
 * - En días en que el horario fijo no vale (Año Nuevo, Navidad, Triduo) y la
 *   agenda no dice nada, la lista se corta ahí: ni ese día ni los siguientes.
 * - Si una fila del horario no se entiende, no hay lista.
 */
export type MassSlot = { at: string; title?: string }
export type MassEvent = {
  title: string
  startsAt: string
  eventType?: string | null
  locationName?: string | null
  endsAt?: string | null
  description?: unknown
}

const DAY_MS = 24 * 60 * 60 * 1000
const DAY_NAMES = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado']

const fold = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()

/** Días de una etiqueta libre (0 = domingo); null si no se entiende. */
export function parseDays(label: string): number[] | null {
  const norm = fold(label)
  if (norm === 'diario' || norm === 'todos los dias') return [0, 1, 2, 3, 4, 5, 6]
  const days = new Set<number>()
  for (const token of norm.split(/\s*,\s*|\s+y\s+/)) {
    const [from, to, ...rest] = token.split(/\s+a\s+/).map((name) => DAY_NAMES.indexOf(name))
    if (from === -1 || to === -1 || rest.length > 0) return null
    days.add(from)
    if (to !== undefined) for (let d = from; d !== to;) days.add((d = (d + 1) % 7))
  }
  return [...days]
}

const TIME_RE = /^(\d{1,2}):(\d{2})\s*(a\.?\s*m\.?|p\.?\s*m\.?|m\.?\s*d\.?)$/i

/** Minutos desde las 00:00 de "6:30 PM", "05:00 PM" o "12:00 MD"; null si no se entiende. */
export function parseTime(piece: string): number | null {
  const m = TIME_RE.exec(piece.trim())
  if (!m) return null
  const hour = Number(m[1])
  const minute = Number(m[2])
  if (hour < 1 || hour > 12 || minute > 59) return null
  const marker = m[3].toLowerCase().replace(/[.\s]/g, '')
  if (marker === 'md') return hour === 12 && minute === 0 ? 720 : null
  return ((hour % 12) + (marker === 'pm' ? 12 : 0)) * 60 + minute
}

/** "05:00 PM" -> "5:00 p. m."; "12:00 MD" -> "12:00 m."; lo que no se entiende queda igual. */
export function formatScheduleTime(value: string): string {
  const pieces = value.trim().split(/\s+-\s+/)
  const minutes = pieces.map(parseTime)
  if (minutes.some((v) => v === null)) return value.trim()
  return (minutes as number[])
    .map((total) => {
      const hour = Math.floor(total / 60)
      const clock = `${hour % 12 || 12}:${String(total % 60).padStart(2, '0')}`
      return `${clock} ${total === 720 ? 'm.' : hour < 12 ? 'a. m.' : 'p. m.'}`
    })
    .join(' a ')
}

/** Hora de una misa: el mediodía exacto se dice "12:00 m.". */
export const massTime = (at: string) =>
  svTime(at)
    .replace(/^12:00\s*p\.\s*m\./, '12:00 m.')
    .replace(/\s/g, '\u00a0') // que "5:00 p. m." no se parta en dos renglones

/** Domingo de Pascua (cómputo gregoriano), como [mes 0-11, día]. */
function easter(year: number): [number, number] {
  const a = year % 19
  const b = Math.floor(year / 100)
  const c = year % 100
  const h =
    (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7
  const m = Math.floor((a + 11 * h + 22 * l) / 451)
  const n = h + l - 7 * m + 114
  return [Math.floor(n / 31) - 1, (n % 31) + 1]
}

/** Días en que el horario de siempre no se puede dar por bueno. */
function weeklyScheduleIsUncertain(year: number, month: number, day: number): boolean {
  if (month === 0 && day === 1) return true
  if (month === 11 && (day === 24 || day === 25 || day === 31)) return true
  const daysToEaster = (Date.UTC(year, ...easter(year)) - Date.UTC(year, month, day)) / DAY_MS
  return daysToEaster >= 1 && daysToEaster <= 3 // Jueves, Viernes y Sábado Santo
}

const isTempleMass = (e: MassEvent) =>
  hasExactTime(e) &&
  /^templo/i.test(e.locationName?.trim() ?? '') &&
  (e.eventType === 'misa' || (e.eventType === 'patronal' && /^misa/i.test(e.title.trim())))

/** Misas en el templo desde hoy, en orden, hasta `days` días o hasta el primer día dudoso. */
export function upcomingMasses(
  misas: MassRow[],
  events: MassEvent[],
  now: Date,
  days = 14,
): MassSlot[] {
  const weekly = misas.map((row) => ({
    days: parseDays(row.label),
    minutes: row.time.split('|').map(parseTime),
  }))
  if (weekly.length === 0 || weekly.some((r) => !r.days || r.minutes.includes(null))) return []

  const temple = events.filter(isTempleMass)
  const start = svStartOfToday(now).getTime()
  const slots: MassSlot[] = []

  for (let offset = 0; offset < days; offset++) {
    const dayStart = start + offset * DAY_MS
    const { year, month, day } = svParts(new Date(dayStart))
    const weekday = new Date(Date.UTC(year, month, day)).getUTCDay()
    const special = temple.filter((e) => {
      const at = new Date(e.startsAt).getTime()
      return at >= dayStart && at < dayStart + DAY_MS
    })
    const uncertain = weeklyScheduleIsUncertain(year, month, day)
    if (uncertain && special.length === 0) break

    const today = new Map<number, MassSlot>()
    if (!uncertain && (special.length === 0 || weekday === 0)) {
      for (const row of weekly) {
        if (!row.days!.includes(weekday)) continue
        for (const minute of row.minutes as number[]) {
          const at = dayStart + minute * 60_000
          today.set(at, { at: new Date(at).toISOString() })
        }
      }
    }
    for (const e of special) {
      const at = new Date(e.startsAt).getTime()
      today.set(at, { at: new Date(at).toISOString(), title: e.title })
    }
    slots.push(...[...today.keys()].sort((a, b) => a - b).map((at) => today.get(at)!))
  }
  return slots
}

export type NextMassView = { time: string; day: string; title?: string; later: string[] }

/** Lo que muestra la portada a la hora `now`; null si ya no queda ninguna misa segura. */
export function nextMassView(slots: MassSlot[], now: Date): NextMassView | null {
  const next = slots.find((s) => new Date(s.at) > now)
  if (!next) return null
  const dayStart = svStartOfToday(new Date(next.at)).getTime()
  const offset = Math.round((dayStart - svStartOfToday(now).getTime()) / DAY_MS)
  const date = svDate(next.at, { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '')
  return {
    time: massTime(next.at),
    day:
      offset === 0
        ? `Hoy, ${date}`
        : offset === 1
          ? `Mañana, ${date}`
          : date.charAt(0).toUpperCase() + date.slice(1),
    title: next.title,
    later: slots
      .filter((s) => s.at > next.at && new Date(s.at).getTime() < dayStart + DAY_MS)
      .map((s) => massTime(s.at)),
  }
}

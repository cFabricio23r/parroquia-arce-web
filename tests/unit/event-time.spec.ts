import { describe, expect, it } from 'vitest'
import { eventTimeLabel, hasExactTime } from '@/lib/event-time'
import { eventDescription, eventJsonLd } from '@/lib/seo'
import { upcomingMasses } from '@/lib/next-mass'
import { richText } from '@/lib/calendarization-2026-events'

const base = {
  title: 'Turno',
  slug: 'turno',
  startsAt: '2027-01-10T14:00:00.000Z', // 8:00 a. m.
  endsAt: '2027-01-10T23:00:00.000Z', // 5:00 p. m.
  locationName: 'Templo parroquial',
}
const withNote = (note: string) => ({
  ...base,
  description: richText([note, 'Dirigido a: Parroquia']),
})
const plain = (text: string) => text.replace(/\s/g, ' ')

describe('hora de una actividad', () => {
  it('sin nota muestra las horas cargadas', () => {
    const event = { ...base, description: richText(['Dirigido a: Parroquia']) }
    expect(hasExactTime(event)).toBe(true)
    expect(plain(eventTimeLabel(event))).toBe('8:00 a. m.')
    expect(plain(eventTimeLabel(event, { range: true }))).toBe('8:00 a. m. a 5:00 p. m.')
  })

  it.each([
    ['Todo el día.', 'Todo el día'],
    ['Hora por confirmar.', 'Hora por confirmar'],
    ['Hora pendiente.', 'Hora por confirmar'],
    ['Se celebra en las misas del día.', 'En las misas del día'],
    ['Medio día.', 'Medio día'],
  ])('con la nota "%s" no inventa las 8:00', (note, label) => {
    expect(hasExactTime(withNote(note))).toBe(false)
    expect(eventTimeLabel(withNote(note), { range: true })).toBe(label)
  })

  it('una hora real manda aunque quede la nota vieja', () => {
    const event = {
      ...withNote('Hora por confirmar.'),
      startsAt: '2027-01-11T01:00:00.000Z',
      endsAt: null,
    }
    expect(plain(eventTimeLabel(event))).toBe('7:00 p. m.')
  })

  it('Google recibe solo la fecha cuando no hay hora', () => {
    const event = withNote('Todo el día.')
    const ld = eventJsonLd(event)
    expect(ld.startDate).toBe('2027-01-10')
    expect(ld).not.toHaveProperty('endDate')
    expect(eventDescription(event)).toContain('2027, todo el día, en Templo parroquial')
    expect(eventDescription(event)).not.toContain('8:00')
  })

  it('una misa sin hora no se anuncia como próxima misa', () => {
    const event = { ...withNote('Hora por confirmar.'), eventType: 'misa' }
    const slots = upcomingMasses(
      [{ label: 'Domingo', time: '9:00 AM' }] as never,
      [event],
      new Date('2027-01-10T12:00:00.000Z'),
      1,
    )
    expect(slots.map((s) => s.at)).toEqual(['2027-01-10T15:00:00.000Z'])
  })
})

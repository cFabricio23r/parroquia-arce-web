import { describe, expect, it } from 'vitest'
import { richText } from '@/lib/calendarization-2026-events'
import { isYouthEvent } from '@/lib/youth'

const event = (title: string, paragraphs: string[] = []) =>
  ({ title, description: paragraphs.length ? richText(paragraphs) : null }) as never

describe('actividades de jóvenes', () => {
  it('las reconoce por el título', () => {
    for (const title of [
      'Retiro de inicio de PJ',
      'Catequesis de Pastoral Juvenil',
      'Día del Joven a nivel vicarial',
      'Excursión juvenil',
      'Turno JUMI',
      'Jornada vocacional',
    ]) {
      expect(isYouthEvent(event(title)), title).toBe(true)
    }
  })

  it('las reconoce por a quién van dirigidas o quién responde', () => {
    expect(isYouthEvent(event('Vigilia', ['Todo el día.', 'Dirigido a: Jóvenes de PJ']))).toBe(true)
    expect(isYouthEvent(event('Convivio', ['Responsable: Pastoral Juvenil']))).toBe(true)
  })

  it('no toma lo que no es de jóvenes', () => {
    expect(isYouthEvent(event('Reunión de apóstoles', ['Dirigido a: Apóstoles']))).toBe(false)
    expect(isYouthEvent(event('Misa de la Pastoral Familiar'))).toBe(false)
    expect(isYouthEvent(event('Reunión del CPJR'))).toBe(false)
  })
})

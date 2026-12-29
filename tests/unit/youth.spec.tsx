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

describe('datos del panel «Jóvenes»', () => {
  it('arma el enlace de WhatsApp con el 503', async () => {
    const { whatsappUrl } = await import('@/lib/youth')
    expect(whatsappUrl('7000 0000')).toBe('https://wa.me/50370000000')
    expect(whatsappUrl('+503 7000-0000')).toBe('https://wa.me/50370000000')
    expect(whatsappUrl('')).toBeNull()
    expect(whatsappUrl('123')).toBeNull()
  })

  it('solo acepta enlaces https', async () => {
    const { safeLink } = await import('@/lib/youth')
    expect(safeLink(' https://www.instagram.com/x/ ')).toBe('https://www.instagram.com/x/')
    expect(safeLink('javascript:alert(1)')).toBeNull()
    expect(safeLink('http://x.com')).toBeNull()
    expect(safeLink(null)).toBeNull()
  })

  it('descarta relaciones sin poblar y borradores', async () => {
    const { populated } = await import('@/lib/youth')
    const list = [3, { id: 1, status: 'published' }, { id: 2, status: 'draft' }]
    expect(populated(list).map((g) => g.id)).toEqual([1])
  })

  it('saca el sector de cada grupo', async () => {
    const { sectorLabels } = await import('@/lib/youth')
    const map = sectorLabels([
      { name: 'Santa Rosa', number: 22, groups: [7] },
      { name: 'Flor Amarilla', number: null, groups: [{ id: 8 }] },
    ])
    expect(map.get(7)).toBe('Sector 22')
    expect(map.get(8)).toBe('Flor Amarilla')
  })
})

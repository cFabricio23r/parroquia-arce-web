import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { AgendaBrowser } from '@/components/agenda/AgendaBrowser'
import { daysOf, monthsOf, toAgendaItem, typesOf } from '@/lib/agenda'
import { richText } from '@/lib/calendarization-2026-events'

const event = (id: number, title: string, startsAt: string, extra: object = {}) =>
  toAgendaItem({ id, slug: `e-${id}`, title, startsAt, locationName: 'Templo', ...extra } as never)

const items = [
  // 31 de diciembre a las 8 p. m. en El Salvador, ya enero en UTC.
  event(1, 'Misa de fin de año', '2027-01-01T02:00:00.000Z', { eventType: 'misa' }),
  event(2, 'Turno', '2027-01-10T14:00:00.000Z', {
    endsAt: '2027-01-10T23:00:00.000Z',
    description: richText(['Todo el día.']),
  }),
  event(3, 'Reunión de zona', '2027-01-11T01:00:00.000Z', { eventType: 'reunion' }),
]

afterEach(cleanup)
beforeEach(() => window.history.replaceState(null, '', '/eventos'))

describe('agenda por mes', () => {
  it('usa el día de El Salvador y no inventa horas', () => {
    expect(monthsOf(items)).toEqual(['2026-12', '2027-01'])
    const [day] = daysOf(items, '2027-01', '')
    expect([day.number, day.weekday, day.items.length]).toEqual(['10', 'domingo', 2])
    expect(day.items[0].time).toBe('Todo el día')
  })

  it('las actividades sin tipo quedan en "Otras"', () => {
    expect(typesOf(items).map((t) => t.label)).toEqual(['Misa', 'Reunión', 'Otras'])
    expect(daysOf(items, '2027-01', 'otras')[0].items.map((i) => i.title)).toEqual(['Turno'])
  })

  it('muestra solo el mes elegido y lo deja en la dirección', () => {
    render(<AgendaBrowser items={items} />)
    expect(screen.getByText('Misa de fin de año')).toBeTruthy()
    expect(screen.queryByText('Turno')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Mes siguiente: Enero 2027' }))
    expect(screen.getByText('Turno')).toBeTruthy()
    expect(screen.queryByText('Misa de fin de año')).toBeNull()
    expect(window.location.search).toBe('?mes=2027-01')
    fireEvent.click(screen.getByRole('button', { name: 'Misa' }))
    expect(screen.getByText(/No hay actividades de este tipo en enero 2027/)).toBeTruthy()
  })

  it('abre el mes y el tipo de un enlace compartido, e ignora los inválidos', () => {
    window.history.replaceState(null, '', '/eventos?mes=2027-01&tipo=reunion')
    render(<AgendaBrowser items={items} />)
    expect(screen.getByText('Reunión de zona')).toBeTruthy()
    expect(screen.queryByText('Turno')).toBeNull()
    cleanup()
    window.history.replaceState(null, '', '/eventos?mes=2030-01&tipo=nada')
    render(<AgendaBrowser items={items} />)
    expect(screen.getByText('Misa de fin de año')).toBeTruthy()
  })
})

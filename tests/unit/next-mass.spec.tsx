import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { NextMass } from '@/components/site/NextMass'
import { liveStore } from '@/lib/live-store'
import {
  formatScheduleTime,
  nextMassView,
  parseDays,
  upcomingMasses,
  type MassEvent,
} from '@/lib/next-mass'
import { deriveSchedule } from '@/lib/parish-schedule'
import { sectorPlace, sectorSummary } from '@/lib/sector-text'

const misas = deriveSchedule({
  massSchedule: [
    { label: 'Martes a Viernes', time: '6:30 PM', kind: 'misa' },
    { label: 'Domingo', time: '6:00 AM | 9:00 AM | 12:00 MD | 05:00 PM', kind: 'misa' },
    { label: 'Jueves', time: '7:15 PM', kind: 'devocion' },
  ],
}).misas
const sv = (local: string) => new Date(`${local}:00-06:00`)
const event = (title: string, local: string, extra: Partial<MassEvent> = {}): MassEvent => ({
  title,
  startsAt: sv(local).toISOString(),
  eventType: 'misa',
  locationName: 'Templo parroquial',
  ...extra,
})
const navidad = [
  event('Solemnidad de la Natividad', '2026-12-25T08:00', {
    locationName: 'Templo parroquial y ermitas',
  }),
  event('Misa patronal Sector 13', '2026-12-26T19:00', {
    eventType: 'patronal',
    locationName: 'Ermita del sector',
  }),
  event('Misa de fin de año', '2026-12-31T20:00'),
]
const view = (local: string, events: MassEvent[] = []) => {
  const now = sv(local)
  const next = nextMassView(upcomingMasses(misas, events, now), now)
  return next && { ...next, time: next.time.replace(/\s/g, ' ') }
}

describe('próxima misa', () => {
  it('sigue el horario de la semana', () => {
    expect(view('2026-10-24T16:00')).toMatchObject({
      time: '6:00 a. m.',
      day: 'Mañana, domingo 25 de octubre',
    })
    expect(view('2026-10-25T10:00')).toMatchObject({
      time: '12:00 m.',
      day: 'Hoy, domingo 25 de octubre',
    })
    expect(view('2026-10-25T17:00')).toMatchObject({
      time: '6:30 p. m.',
      day: 'Martes 27 de octubre',
      later: [],
    })
  })

  it('el 25 no anuncia la misa de las 6:30, porque ese día manda la agenda', () => {
    expect(view('2026-12-25T10:00', navidad)).toMatchObject({
      time: '6:00 a. m.',
      day: 'Domingo 27 de diciembre',
    })
  })

  it('no confunde la misa de una ermita con la del templo', () => {
    expect(view('2026-12-26T12:00', navidad)?.day).toBe('Mañana, domingo 27 de diciembre')
  })

  it('el 31 anuncia la de fin de año a su hora', () => {
    expect(view('2026-12-31T07:00', navidad)).toMatchObject({
      time: '8:00 p. m.',
      title: 'Misa de fin de año',
      later: [],
    })
  })

  it('calla en Año Nuevo si nadie cargó la misa, y habla si está cargada', () => {
    expect(view('2026-12-31T21:00', navidad)).toBeNull()
    expect(view('2027-01-01T06:00', navidad)).toBeNull()
    expect(
      view('2026-12-31T21:00', [...navidad, event('Santa María', '2027-01-01T09:00')]),
    ).toMatchObject({ time: '9:00 a. m.', title: 'Santa María' })
    expect(view('2027-01-02T09:00', navidad)?.day).toBe('Mañana, domingo 3 de enero')
  })

  it('no inventa misa de Viernes Santo (26 de marzo de 2027)', () => {
    expect(view('2027-03-25T20:00')).toBeNull()
    expect(view('2027-03-24T12:00')?.day).toBe('Hoy, miércoles 24 de marzo')
  })

  it('el domingo suma las misas de la agenda a las de siempre', () => {
    const next = view('2026-11-22T05:00', [event('Cristo Rey', '2026-11-22T08:00')])
    expect(next?.time).toBe('6:00 a. m.')
    expect(next?.later).toHaveLength(4)
  })

  it('con una fila que no se entiende no dice nada', () => {
    const rara = deriveSchedule({ massSchedule: [{ label: 'Primer viernes', time: '6:00 PM' }] })
    expect(upcomingMasses([...misas, ...rara.misas], [], sv('2026-10-24T16:00'))).toEqual([])
    expect(upcomingMasses([], [], sv('2026-10-24T16:00'))).toEqual([])
  })

  it('entiende listas, rangos que dan la vuelta y "todos los días"', () => {
    expect(parseDays('lunes, MIÉRCOLES y viernes')).toEqual([1, 3, 5])
    expect(parseDays('viernes a lunes')).toEqual([5, 6, 0, 1])
    expect(parseDays('Todos los días')).toHaveLength(7)
    expect(parseDays('constructor a lunes')).toBeNull()
  })

  it('escribe todas las horas igual', () => {
    expect(formatScheduleTime('05:00 PM')).toBe('5:00 p. m.')
    expect(formatScheduleTime('2:00 PM - 4:00 PM')).toBe('2:00 p. m. a 4:00 p. m.')
    expect(formatScheduleTime('Al terminar la misa')).toBe('Al terminar la misa')
  })
})

describe('NextMass', () => {
  afterEach(() => {
    vi.useRealTimers()
    act(() => liveStore.set(false))
  })
  const slots = upcomingMasses(misas, [], sv('2026-10-25T05:00'))

  it('usa la hora real aunque la portada guardada sea vieja, y avanza sola', () => {
    vi.useFakeTimers()
    vi.setSystemTime(sv('2026-10-25T08:59'))
    render(<NextMass slots={slots} renderedAt={sv('2026-10-25T05:00').toISOString()} />)
    expect(screen.getByText(/^9:00/)).toBeTruthy()
    act(() => void vi.advanceTimersByTime(90_000))
    expect(screen.getByText(/^12:00/)).toBeTruthy()
  })

  it('ofrece la transmisión solo cuando hay una', () => {
    vi.useFakeTimers()
    vi.setSystemTime(sv('2026-10-25T05:00'))
    render(<NextMass slots={slots} renderedAt={sv('2026-10-25T05:00').toISOString()} />)
    expect(screen.queryByRole('button')).toBeNull()
    const open = vi.fn()
    const off = liveStore.onOpen(open)
    act(() => liveStore.set(true))
    fireEvent.click(screen.getByRole('button', { name: /en vivo/ }))
    expect(open).toHaveBeenCalledTimes(1)
    off()
  })

  it('no dibuja nada cuando no hay misa segura', () => {
    const { container } = render(<NextMass slots={[]} renderedAt={new Date().toISOString()} />)
    expect(container.innerHTML).toBe('')
  })
})

describe('texto de los sectores', () => {
  it('no repite el nombre', () => {
    const name = 'Sector 2, Barrio La Esperanza'
    expect(sectorPlace(name)).toBe('Barrio La Esperanza')
    expect(sectorSummary(name, `${name}. Patrono: Nuestra Señora de Lourdes.`)).toBe(
      'Patrono: Nuestra Señora de Lourdes.',
    )
    expect(sectorSummary(name, 'Comunidad del barrio.')).toBe('Comunidad del barrio.')
    expect(sectorSummary(name, null)).toBe('')
  })
})

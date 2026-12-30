import { describe, expect, it } from 'vitest'
import { groupResults, search, type SearchItem } from '@/lib/search'

const items: SearchItem[] = [
  {
    kind: 'grupo',
    title: 'Pastoral Juvenil',
    detail: 'Jóvenes de la parroquia',
    href: '/grupos/pj',
  },
  {
    kind: 'actividad',
    title: 'Retiro de inicio de PJ',
    detail: 'sábado 16 de enero · Templo',
    href: '/eventos/a',
  },
  {
    kind: 'actividad',
    title: 'Hora Santa',
    detail: 'jueves 7 de enero · Oración por los jóvenes',
    href: '/eventos/b',
  },
  {
    kind: 'sector',
    title: 'Sector 8 Las Cruces',
    detail: 'Ermita Las Cruces',
    href: '/sectores/8',
  },
]

describe('buscador', () => {
  it('ignora tildes y mayúsculas', () => {
    expect(search(items, 'ORACION').map((i) => i.href)).toEqual(['/eventos/b'])
  })
  it('pide todas las palabras y pone primero lo que coincide en el título', () => {
    expect(search(items, 'jovenes').map((i) => i.href)).toEqual(['/grupos/pj', '/eventos/b'])
    expect(search(items, 'retiro templo').map((i) => i.href)).toEqual(['/eventos/a'])
    expect(search(items, 'retiro cruces')).toEqual([])
  })
  it('no busca con menos de dos letras', () => {
    expect(search(items, ' a ')).toEqual([])
  })
  it('agrupa por tipo en un orden fijo', () => {
    expect(groupResults(search(items, 'e')).length).toBe(0)
    expect(groupResults(search(items, 'las')).map((g) => g.kind)).toEqual(['sector'])
    expect(groupResults(items).map((g) => g.kind)).toEqual(['sector', 'grupo', 'actividad'])
  })
})

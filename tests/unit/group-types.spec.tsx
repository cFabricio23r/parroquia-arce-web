import { describe, it, expect } from 'vitest'
import { groupIcon, groupTypeMeta } from '@/lib/group-types'

describe('groupTypeMeta', () => {
  it('devuelve etiqueta, variante y dibujo de cada tipo', () => {
    expect(groupTypeMeta('formacion')).toEqual({
      label: 'Formación',
      variant: 'blue',
      icon: 'book',
    })
    expect(groupTypeMeta('servicio')).toEqual({
      label: 'Servicio',
      variant: 'amber',
      icon: 'heart',
    })
    expect(groupTypeMeta('ministerio')).toEqual({
      label: 'Ministerio',
      variant: 'sky',
      icon: 'heart',
    })
  })

  it('devuelve null cuando el grupo no tiene tipo', () => {
    expect(groupTypeMeta(null)).toBeNull()
    expect(groupTypeMeta(undefined)).toBeNull()
    expect(groupTypeMeta('')).toBeNull()
  })

  it('devuelve null ante un tipo desconocido en vez de romper', () => {
    expect(groupTypeMeta('inventado')).toBeNull()
  })
})

describe('groupIcon', () => {
  it('elige por el nombre, luego por el tipo, y si no "personas"', () => {
    expect(groupIcon('Ministerios de Alabanza')).toBe('music')
    expect(groupIcon('Adoradores del Santísimo', null)).toBe('cross')
    expect(groupIcon('Consejo Económico', 'servicio')).toBe('heart')
    expect(groupIcon('Pequeñas Comunidades')).toBe('users')
  })
})

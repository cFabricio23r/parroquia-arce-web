import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { MediaImage } from '@/components/news/MediaImage'
import type { Media } from '@/payload-types'

const cover = { id: 1, alt: 'Fieles frente al altar', url: '/foto.jpg', updatedAt: '', createdAt: '' } as Media

describe('MediaImage', () => {
  it('carga diferido por defecto, con su alt', () => {
    render(<MediaImage cover={cover} />)
    const img = screen.getByAltText('Fieles frente al altar')
    expect(img.getAttribute('loading')).toBe('lazy')
    expect(img.getAttribute('decoding')).toBe('async')
  })

  it('con eager carga enseguida (portada arriba de la página)', () => {
    render(<MediaImage cover={cover} eager />)
    expect(screen.getByAltText('Fieles frente al altar').getAttribute('loading')).toBe('eager')
  })
})

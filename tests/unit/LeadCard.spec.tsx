import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { LeadCard } from '@/components/news/LeadCard'
import type { Media, News } from '@/payload-types'

const cover = { id: 1, alt: 'Procesión por el centro', url: '/p.jpg', updatedAt: '', createdAt: '' } as Media

describe('LeadCard', () => {
  it('carga la portada enseguida: es la nota destacada, arriba de /noticias', () => {
    render(<LeadCard item={{ id: 1, title: 'Fiestas patronales', slug: 'fiestas', cover } as News} />)
    expect(screen.getByAltText('Procesión por el centro').getAttribute('loading')).toBe('eager')
  })
})

import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'

const mockPathname = vi.fn(() => '/')
vi.mock('next/navigation', () => ({
  usePathname: () => mockPathname(),
}))

import { Header } from '@/components/site/Header'

describe('Header', () => {
  beforeEach(() => {
    mockPathname.mockReturnValue('/')
  })

  it('muestra todos los items de navegacion', () => {
    render(<Header hasReflections hasApp hasSchedule />)
    expect(screen.queryByRole('link', { name: 'Horarios' })).toBeNull()
    expect(screen.queryByRole('link', { name: 'Noticias' })).toBeNull()
    expect(screen.getAllByRole('link', { name: 'Actividad' }).length).toBeGreaterThan(0)
  })

  it('incluye Reflexiones despues de Radio', () => {
    render(<Header hasReflections hasApp hasSchedule />)
    const links = screen.getAllByRole('link').map((a) => a.textContent)
    expect(links.indexOf('Reflexiones')).toBeGreaterThan(links.indexOf('Radio'))
    expect(screen.getAllByRole('link', { name: 'Reflexiones' })[0].getAttribute('href')).toBe(
      '/reflexiones',
    )
  })

  it('sin reflexiones publicadas no ofrece Reflexiones', () => {
    render(<Header hasSchedule hasReflections={false} hasApp />)
    expect(screen.queryByRole('link', { name: 'Reflexiones' })).toBeNull()
    expect(screen.getAllByRole('link', { name: 'Radio' }).length).toBeGreaterThan(0)
  })

  it('ofrece la app solo cuando la descarga esta lista', () => {
    const { rerender } = render(<Header hasSchedule hasReflections hasApp />)
    expect(screen.getByRole('link', { name: 'Descargá la app' }).getAttribute('href')).toBe('/app')
    rerender(<Header hasSchedule hasReflections hasApp={false} />)
    expect(screen.queryByRole('link', { name: 'Descargá la app' })).toBeNull()
    expect(screen.queryByRole('link', { name: 'App para Android' })).toBeNull()
  })

  it('marca el item activo segun el pathname', () => {
    mockPathname.mockReturnValue('/actividad')
    render(<Header hasReflections hasApp hasSchedule />)
    const activos = screen.getAllByRole('link', { name: 'Actividad' })
    expect(activos.every((el) => el.getAttribute('aria-current') === 'page')).toBe(true)
  })

  it('no marca activo un item que no corresponde', () => {
    mockPathname.mockReturnValue('/noticias')
    render(<Header hasReflections hasApp hasSchedule />)
    const otros = screen.getAllByRole('link', { name: 'Actividad' })
    expect(otros.every((el) => el.getAttribute('aria-current') === null)).toBe(true)
  })

  it('Inicio solo esta activo en la raiz exacta', () => {
    mockPathname.mockReturnValue('/noticias')
    render(<Header hasReflections hasApp hasSchedule />)
    const inicio = screen.getAllByRole('link', { name: 'Inicio' })
    expect(inicio.every((el) => el.getAttribute('aria-current') === null)).toBe(true)
  })

  it('el drawer arranca cerrado y se abre al tocar el boton', () => {
    render(<Header hasReflections hasApp hasSchedule />)
    const toggle = screen.getByRole('button', { name: 'Abrir menú' })
    expect(toggle.getAttribute('aria-expanded')).toBe('false')
    fireEvent.click(toggle)
    expect(toggle.getAttribute('aria-expanded')).toBe('true')
  })

  it('el drawer se cierra con el boton de cerrar', () => {
    render(<Header hasReflections hasApp hasSchedule />)
    fireEvent.click(screen.getByRole('button', { name: 'Abrir menú' }))
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar menú' }))
    expect(screen.getByRole('button', { name: 'Abrir menú' }).getAttribute('aria-expanded')).toBe(
      'false',
    )
  })

  it('con brand.url renderiza el isotipo del CMS en el encabezado', () => {
    render(
      <Header
        hasReflections
        hasApp
        hasSchedule
        brand={{ url: 'https://cdn.example/iso.png', alt: 'Logo parroquia' }}
      />,
    )
    const img = screen.getByRole('img', { name: 'Logo parroquia' })
    expect(img.getAttribute('src')).toBe('https://cdn.example/iso.png')
  })

  // Sin horarios cargados en el CMS el sitio no los ofrece: un enlace que
  // promete horarios y no los tiene es la misma mentira que inventarlos.
  it('oculta Horarios cuando no hay horarios cargados', () => {
    render(<Header hasReflections hasApp hasSchedule={false} />)
    expect(screen.queryByRole('link', { name: 'Horarios' })).toBeNull()
  })

  it('no ofrece los CTA de horarios cuando no hay horarios cargados', () => {
    render(<Header hasReflections hasApp hasSchedule={false} />)
    expect(screen.queryByRole('link', { name: 'Ver horarios' })).toBeNull()
    expect(screen.queryByRole('link', { name: 'Ver horarios de misa' })).toBeNull()
  })

  it('conserva el CTA a horarios cuando hay datos', () => {
    render(<Header hasReflections hasApp hasSchedule />)
    const horarios = screen.getAllByRole('link', { name: /Ver horarios/ })
    expect(horarios.length).toBeGreaterThan(0)
    expect(horarios.every((el) => el.getAttribute('href') === '/horarios')).toBe(true)
  })

  // Con `/#misas` el item nunca se marcaba activo, porque el pathname es '/'.
  // Con una ruta propia, si.
  it('no restaura el item Horarios al visitar su pagina', () => {
    mockPathname.mockReturnValue('/horarios')
    render(<Header hasReflections hasApp hasSchedule />)
    expect(screen.queryByRole('link', { name: 'Horarios' })).toBeNull()
  })

  it('conserva el resto de la navegacion sin horarios', () => {
    render(<Header hasReflections hasApp hasSchedule={false} />)
    expect(screen.getAllByRole('link', { name: 'Inicio' }).length).toBeGreaterThan(0)
    expect(screen.getAllByRole('link', { name: 'Sectores' }).length).toBeGreaterThan(0)
    expect(screen.getAllByRole('link', { name: 'Contacto' }).length).toBeGreaterThan(0)
  })
})

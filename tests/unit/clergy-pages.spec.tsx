import { cleanup, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getClergyProfiles } from '@/lib/get-clergy'
import SacerdotesPage from '@/app/(frontend)/sacerdotes/page'
import HomePage from '@/app/(frontend)/page'
import { Footer } from '@/components/site/Footer'

const { findGlobal, find, getReflections } = vi.hoisted(() => ({
  findGlobal: vi.fn(),
  find: vi.fn(),
  getReflections: vi.fn(),
}))
vi.mock('@/lib/reflections', async (original) => ({
  ...(await original<typeof import('@/lib/reflections')>()),
  getReflections,
}))
vi.mock('payload', () => ({ getPayload: async () => ({ findGlobal, find }) }))
vi.mock('@/payload.config', () => ({ default: Promise.resolve({}) }))
vi.mock('@/components/site/radio/RadioLiveBar', () => ({ RadioLiveBar: () => null }))

let published = true
beforeEach(() => {
  published = true
  vi.clearAllMocks()
  find.mockResolvedValue({ docs: [] })
  getReflections.mockResolvedValue({ docs: [], hasNextPage: false })
  findGlobal.mockImplementation(async ({ slug }) =>
    slug === 'clergy'
      ? {
          pastor: { published, name: 'Nombre publicado', summary: 'Resumen publicado' },
          assistant: { published: false, name: 'Nombre privado', summary: 'Resumen privado' },
        }
      : {},
  )
})

describe('lectura y consumidores de sacerdotes', () => {
  it('solicita controles de acceso y vuelve a filtrar antes de mostrar', async () => {
    const profiles = await getClergyProfiles()
    expect(findGlobal).toHaveBeenCalledWith({ slug: 'clergy', depth: 1, overrideAccess: false })
    expect(profiles.map((p) => p.name)).toEqual(['Nombre publicado'])
  })
  it('la página muestra el perfil publicado y el estado vacío al retirarlo', async () => {
    render(await SacerdotesPage())
    expect(screen.getByRole('heading', { level: 1, name: 'Nuestros sacerdotes' })).toBeTruthy()
    expect(screen.getByText('Nombre publicado')).toBeTruthy()
    expect(screen.queryByText('Nombre privado')).toBeNull()
    cleanup()
    published = false
    render(await SacerdotesPage())
    expect(screen.queryByText('Nombre publicado')).toBeNull()
    expect(screen.getByText(/Pronto compartiremos/)).toBeTruthy()
  })
  it('Inicio muestra sacerdotes aun cuando no hay misas cargadas', async () => {
    render(await HomePage())
    expect(screen.getByText('Nombre publicado')).toBeTruthy()
    expect(screen.queryByText('Nombre privado')).toBeNull()
    expect(screen.getByRole('link', { name: /Conocer la historia/ }).getAttribute('href')).toBe(
      '/sacerdotes#parroco',
    )
  })
  it('el pie retira el enlace al despublicar el último perfil', async () => {
    render(await Footer())
    expect(screen.getByRole('link', { name: 'Nuestros sacerdotes' }).getAttribute('href')).toBe(
      '/sacerdotes',
    )
    cleanup()
    published = false
    render(await Footer())
    expect(screen.queryByRole('link', { name: 'Nuestros sacerdotes' })).toBeNull()
  })
  it('el pie enlaza Reflexiones de la semana justo despues de Noticias y formación', async () => {
    getReflections.mockResolvedValue({ docs: [{}], hasNextPage: false })
    render(await Footer())
    const links = screen.getAllByRole('link')
    const i = links.findIndex((a) => a.textContent === 'Noticias y formación')
    expect(i).toBeGreaterThan(-1)
    expect(links[i + 1].textContent).toBe('Reflexiones de la semana')
    expect(links[i + 1].getAttribute('href')).toBe('/reflexiones')
  })
  it('sin reflexiones publicadas el pie no enlaza la pagina vacia', async () => {
    render(await Footer())
    expect(screen.queryByRole('link', { name: 'Reflexiones de la semana' })).toBeNull()
  })
  it('Inicio sin eventos muestra un aviso y no una caja vacia', async () => {
    render(await HomePage())
    expect(screen.getByRole('heading', { name: 'Estamos preparando la agenda' })).toBeTruthy()
    expect(
      screen.getByRole('link', { name: /Ver la actividad reciente/ }).getAttribute('href'),
    ).toBe('/actividad')
  })
})

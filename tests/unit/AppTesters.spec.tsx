import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { AppPageBody } from '@/components/site/app/AppPageBody'
import type { AppDownload } from '@/lib/app-download'
import { showTesters, TESTER_GROUP_URL, TESTING_URL } from '@/lib/app-testers'

const apk: AppDownload = { ready: true, url: 'https://x.org/a.apk', version: null, sizeMb: null }
const play = 'https://play.google.com/store/apps/details?id=org.parroquiaarce.app'
const group = 'https://groups.google.com/g/ejemplo'

describe('probar la app en Google Play', () => {
  it('muestra los pasos con el grupo y el enlace de aceptar', () => {
    render(<AppPageBody download={apk} testers={{ groupUrl: group }} />)
    expect(screen.getByRole('link', { name: /Unite al grupo/ }).getAttribute('href')).toBe(group)
    expect(screen.getByRole('link', { name: /Aceptá ser verificador/ }).getAttribute('href')).toBe(
      TESTING_URL,
    )
  })

  it('sin grupo todavía, el primer paso no lleva a ningún lado', () => {
    render(<AppPageBody download={apk} testers={{ groupUrl: '' }} />)
    expect(screen.queryByRole('link', { name: /Unite al grupo/ })).toBeNull()
  })

  it('no sale si no se pide ni cuando la app ya está abierta en Google Play', () => {
    const { unmount } = render(<AppPageBody download={apk} />)
    expect(screen.queryByRole('region', { name: /Google Play/ })).toBeNull()
    unmount()
    render(
      <AppPageBody
        download={{ ready: true, url: play, version: null, sizeMb: null, store: true }}
        testers={{ groupUrl: group }}
      />,
    )
    expect(screen.queryByRole('region', { name: /Ayudanos/ })).toBeNull()
    expect(screen.queryByRole('region', { name: /Cómo instalarla/ })).toBeNull()
    expect(screen.getByRole('link', { name: 'Descargar en Google Play' })).toBeTruthy()
  })

  it('con grupo cargado sale en todos lados; sin grupo, solo en las vistas previas', () => {
    const loaded = TESTER_GROUP_URL !== ''
    expect(showTesters('production')).toBe(loaded)
    expect(showTesters(undefined)).toBe(loaded)
    expect(showTesters('preview')).toBe(true)
  })
})

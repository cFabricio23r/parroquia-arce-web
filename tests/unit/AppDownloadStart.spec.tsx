import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { AppDownloadStart } from '@/components/site/app/AppDownloadStart'

const url = 'https://example.com/app.apk'

describe('AppDownloadStart', () => {
  it('deja el enlace al APK y los pasos que faltan a la vista', () => {
    render(<AppDownloadStart download={{ ready: true, url, version: '0.1.0', sizeMb: 135 }} />)
    expect(screen.getByRole('link', { name: /Si no empezó/ }).getAttribute('href')).toBe(url)
    expect(screen.getAllByRole('listitem')).toHaveLength(3)
    expect(screen.getByText('Versión 0.1.0 · 135 MB')).toBeTruthy()
  })
})

import { describe, expect, it } from 'vitest'
import { shareText, shareUrl, whatsappShareUrl } from '@/lib/share'
import { SITE_URL } from '@/lib/site-url'

describe('compartir', () => {
  it('arma la dirección pública de la página', () => {
    expect(shareUrl('/eventos/retiro')).toBe(`${SITE_URL}/eventos/retiro`)
    expect(shareUrl('grupos/x')).toBe(`${SITE_URL}/grupos/x`)
  })

  it('el mensaje lleva el título y el enlace', () => {
    expect(shareText(' Retiro juvenil ', '/eventos/retiro')).toBe(
      `Retiro juvenil\n${SITE_URL}/eventos/retiro`,
    )
  })

  it('el enlace de WhatsApp va codificado', () => {
    const url = whatsappShareUrl('Misa & convivio', '/eventos/a')
    expect(url.startsWith('https://wa.me/?text=')).toBe(true)
    expect(decodeURIComponent(url.split('text=')[1])).toBe(`Misa & convivio\n${SITE_URL}/eventos/a`)
    expect(url).not.toContain(' ')
  })
})

import { describe, expect, it } from 'vitest'
import { optimizedUrl, responsiveImg, SUPABASE_MEDIA_PREFIX } from '@/lib/image'
import {
  clampDescription,
  eventDescription,
  eventJsonLd,
  hasBodyText,
  isPastEvent,
  pageMetadata,
} from '@/lib/seo'

const photo = `${SUPABASE_MEDIA_PREFIX}_U0A0556.jpg`

describe('image', () => {
  it('pasa las fotos del bucket por el optimizador', () => {
    expect(optimizedUrl(photo, 640)).toBe(
      `/_next/image?url=${encodeURIComponent(photo)}&w=640&q=75`,
    )
  })

  it('deja intactos SVG, imagenes externas y archivos de /public', () => {
    expect(optimizedUrl(`${SUPABASE_MEDIA_PREFIX}logo.svg`, 96)).toBe(`${SUPABASE_MEDIA_PREFIX}logo.svg`)
    expect(optimizedUrl('https://scontent.xx.fbcdn.net/a.jpg', 96)).toBe('https://scontent.xx.fbcdn.net/a.jpg')
    expect(optimizedUrl('/img/app/qr-app.png', 96)).toBe('/img/app/qr-app.png')
  })

  it('arma srcSet hasta el ancho maximo', () => {
    const props = responsiveImg(photo, { sizes: '100vw', max: 640 })
    expect(props.sizes).toBe('100vw')
    expect(props.srcSet?.split(', ').map((s) => s.split(' ')[1])).toEqual(['256w', '384w', '640w'])
    expect(props.src).toContain('w=640')
  })
})

describe('seo', () => {
  it('cada pagina lleva canonical, descripcion y vista previa propias', () => {
    const meta = pageMetadata({ title: 'Contacto', description: 'Texto', path: '/contacto' })
    expect(meta.alternates?.canonical).toBe('/contacto')
    expect(meta.description).toBe('Texto')
    expect(meta.openGraph).toMatchObject({
      title: 'Contacto · Parroquia Inmaculada Concepción de María · Ciudad Arce',
      description: 'Texto',
      url: 'https://www.parroquiaciudadarce.org/contacto',
    })
    expect(meta.robots).toBeUndefined()
  })

  it('las paginas vacias quedan fuera de Google pero siguen los enlaces', () => {
    const meta = pageMetadata({ title: 'Sector 2', description: 'x', path: '/sectores/sector-2', noindex: true })
    expect(meta.robots).toEqual({ index: false, follow: true })
  })

  it('recorta descripciones largas sin cortar palabras', () => {
    const out = clampDescription('palabra '.repeat(40))
    expect(out.length).toBeLessThanOrEqual(160)
    expect(out.endsWith('palabra…')).toBe(true)
  })

  it('un sector sin descripcion ni historia no tiene texto', () => {
    const lexical = (text: string) => ({ root: { children: [{ children: [{ text }] }] } })
    expect(hasBodyText({ description: null, history: null })).toBe(false)
    expect(hasBodyText({ description: lexical(''), history: null })).toBe(false)
    expect(hasBodyText({ description: null, history: lexical('Fundado en 1990') })).toBe(true)
  })

  it('un evento pasa cuando termino hace mas de un dia', () => {
    const now = new Date('2026-12-14T12:00:00Z')
    expect(isPastEvent({ startsAt: '2026-12-10T00:00:00Z' }, now)).toBe(true)
    expect(isPastEvent({ startsAt: '2026-12-13T20:00:00Z' }, now)).toBe(false)
    expect(isPastEvent({ startsAt: '2026-12-01T00:00:00Z', endsAt: '2026-12-20T00:00:00Z' }, now)).toBe(false)
  })

  it('describe el evento con fecha, hora y lugar en horario de El Salvador', () => {
    const ev = {
      title: 'Santa Misa de Nochebuena',
      slug: 'nochebuena',
      startsAt: '2026-12-25T02:00:00Z',
      locationName: 'Templo parroquial',
    }
    const text = eventDescription(ev)
    expect(text).toContain('Santa Misa de Nochebuena: jueves, 24 de diciembre de 2026')
    expect(text).toContain('Templo parroquial')
    const ld = eventJsonLd(ev)
    expect(ld['@type']).toBe('Event')
    expect(ld.startDate).toBe('2026-12-25T02:00:00Z')
    expect(ld.location.name).toBe('Templo parroquial')
    expect(ld.url).toBe('https://www.parroquiaciudadarce.org/eventos/nochebuena')
  })
})

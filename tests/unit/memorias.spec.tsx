import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { existsSync } from 'node:fs'
import { MemoriasPlayer } from '@/components/site/memorias/MemoriasPlayer'
import { MemoriasPromo } from '@/components/site/memorias/MemoriasPromo'
import { clock, MEMORIAS, memoriasMoment } from '@/lib/memorias'
import { currentMoment, memoriasFiles, memoriasLink } from '@/lib/memorias-server'
import { signedObjectUrl } from '@/lib/signed-url'

const partes = [
  { at: 0, name: 'Inicio' },
  { at: 2213, name: '2 de noviembre' },
]

const sv = (local: string) => new Date(`${local}-06:00`)

afterEach(() => {
  vi.unstubAllEnvs()
  vi.useRealTimers()
})

describe('cuándo se ven las memorias', () => {
  it('abre el 31 a las 11:00 p. m. en punto y cierra al terminar el 6 de enero', () => {
    expect(memoriasMoment(sv('2026-12-31T22:59:59'))).toBe('antes')
    expect(memoriasMoment(sv('2026-12-31T23:00:00'))).toBe('abierto')
    expect(memoriasMoment(sv('2027-01-06T23:59:59'))).toBe('abierto')
    expect(memoriasMoment(sv('2027-01-07T00:00:00'))).toBe('despues')
  })

  it('en producción el parámetro de la vista previa no adelanta nada', () => {
    vi.stubEnv('VERCEL_ENV', 'production')
    expect(currentMoment(sv('2026-12-30T12:00:00'), 'abierto')).toBe('antes')
    vi.stubEnv('VERCEL_ENV', 'preview')
    expect(currentMoment(sv('2026-12-30T12:00:00'))).toBe('abierto')
    expect(currentMoment(sv('2026-12-30T12:00:00'), 'antes')).toBe('antes')
  })
})

describe('enlace firmado', () => {
  it('coincide con el ejemplo publicado por AWS para la firma V4 en la URL', () => {
    const url = signedObjectUrl(
      {
        endpoint: 'https://examplebucket.s3.amazonaws.com',
        region: 'us-east-1',
        accessKeyId: 'AKIAIOSFODNN7EXAMPLE',
        secretAccessKey: 'wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY',
      },
      {
        path: 'test.txt',
        from: new Date('2013-05-24T00:00:00Z'),
        until: new Date('2013-05-25T00:00:00Z'),
      },
    )
    expect(new URL(url).searchParams.get('X-Amz-Signature')).toBe(
      'aeeed9bbccd4d02ee5c0109b86d86835f995330da4c265957d157751f604d404',
    )
  })

  it('en producción vence justo cuando cierran las memorias', () => {
    vi.stubEnv('VERCEL_ENV', 'production')
    vi.stubEnv('S3_ENDPOINT', 'https://ref.storage.supabase.co/storage/v1/s3')
    vi.stubEnv('S3_ACCESS_KEY_ID', 'id')
    vi.stubEnv('S3_SECRET_ACCESS_KEY', 'secreto')
    const url = new URL(memoriasLink('memorias-parroquiales-2026.mp4')!)
    expect(url.pathname).toBe('/storage/v1/s3/memorias/memorias-parroquiales-2026.mp4')
    expect(url.searchParams.get('X-Amz-Date')).toBe('20270101T050000Z')
    const end = MEMORIAS.opensAt.getTime() + Number(url.searchParams.get('X-Amz-Expires')) * 1000
    expect(end).toBe(MEMORIAS.closesAt.getTime())
    expect(url.href).not.toContain('secreto')
  })
})

describe('qué video se usa', () => {
  const storage = (answer: (file: string) => Response | Error) => {
    vi.stubEnv('S3_ENDPOINT', 'https://ref.storage.supabase.co/storage/v1/s3')
    vi.stubEnv('S3_ACCESS_KEY_ID', 'id')
    vi.stubEnv('S3_SECRET_ACCESS_KEY', 'secreto')
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) => {
        const res = answer(new URL(url).pathname.split('/').pop()!)
        if (res instanceof Error) throw res
        return res
      }),
    )
  }
  const has = (bytes: number) =>
    new Response(null, { status: 206, headers: { 'content-range': `bytes 0-0/${bytes}` } })
  const none = () => new Response(null, { status: 404 })
  const name = (url?: string) => url && new URL(url).pathname.split('/').pop()

  afterEach(() => vi.unstubAllGlobals())

  it('el más liviano de los que estén, con su peso', async () => {
    storage((f) => (f.endsWith('-liviano.mp4') ? has(207_695_614) : has(463_000_000)))
    let files = await memoriasFiles()
    expect([name(files?.video), files?.sizeMb]).toEqual([
      'memorias-parroquiales-2026-liviano.mp4',
      208,
    ])
    storage((f) => (f.endsWith('-celular.mp4') ? has(463_000_000) : none()))
    files = await memoriasFiles()
    expect([name(files?.video), files?.sizeMb]).toEqual([
      'memorias-parroquiales-2026-celular.mp4',
      463,
    ])
  })

  it('ninguno si no hay nada subido, y no se rinde por un fallo pasajero', async () => {
    storage(none)
    expect(await memoriasFiles()).toBeNull()
    storage(() => new Error('sin red'))
    expect(await memoriasFiles()).not.toBeNull()
    storage((f) => (f.endsWith('-celular.mp4') ? has(463_000_000) : new Response(null, { status: 503 })))
    expect(name((await memoriasFiles())?.video)).toBe('memorias-parroquiales-2026-celular.mp4')
  })
})

describe('la imagen de portada', () => {
  it('existe en la web', () => {
    expect(existsSync(`public${MEMORIAS.poster}`)).toBe(true)
  })
})

describe('la página', () => {
  beforeEach(() => {
    HTMLMediaElement.prototype.play = vi.fn(async () => {})
    HTMLMediaElement.prototype.load = vi.fn()
    Element.prototype.scrollIntoView = vi.fn()
  })

  it('no baja el video hasta que lo tocan y salta a cada parte', () => {
    render(<MemoriasPlayer src="/v.mp4" poster={null} sections={partes} />)
    const video = screen.getByLabelText<HTMLVideoElement>(/video de las memorias/i)
    expect(video.preload).toBe('none')
    fireEvent.click(screen.getByRole('button', { name: /2 de noviembre/ }))
    fireEvent(video, new Event('loadedmetadata'))
    expect(video.currentTime).toBe(2213)
    fireEvent.timeUpdate(video)
    expect(
      screen.getByRole('button', { name: /2 de noviembre/ }).getAttribute('aria-current'),
    ).toBe('true')
  })

  it('sin tiempos confirmados muestra el video sin la lista', () => {
    render(<MemoriasPlayer src="/v.mp4" poster={null} sections={[]} />)
    expect(screen.getByLabelText(/video de las memorias/i)).toBeTruthy()
    expect(screen.queryByText('Ir a una parte')).toBeNull()
  })

  it('avisa si el video no carga', () => {
    render(<MemoriasPlayer src={null} poster={null} sections={partes} />)
    expect(screen.getByRole('alert').textContent).toContain('No pudimos cargar el video')
  })

  it('la franja de la portada desaparece sola al cerrar', () => {
    vi.useFakeTimers({ now: sv('2027-01-06T22:00:00') })
    const { unmount } = render(<MemoriasPromo poster={null} />)
    expect(screen.getByRole('link', { name: 'Ver el video' }).getAttribute('href')).toBe(
      '/memorias',
    )
    unmount()
    vi.setSystemTime(sv('2027-01-07T00:00:00'))
    render(<MemoriasPromo poster={null} />)
    expect(screen.queryByRole('link')).toBeNull()
  })

  it('escribe los tiempos como un reloj', () => {
    expect([clock(0), clock(2206), clock(3661)]).toEqual(['0:00', '36:46', '1:01:01'])
  })
})

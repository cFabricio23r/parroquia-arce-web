import { MEMORIAS, memoriasMoment, type MemoriasMoment } from '@/lib/memorias'
import { signedObjectUrl } from '@/lib/signed-url'

export const isPreview = () => process.env.VERCEL_ENV === 'preview'

/**
 * En que momento esta la publicacion. En las vistas previas de Vercel, que piden
 * iniciar sesion, se ve siempre abierta para poder revisarla antes de tiempo;
 * `?momento=antes` y `?momento=despues` muestran los otros dos estados. En
 * produccion ese parametro no hace nada: solo cuenta el reloj.
 */
export function currentMoment(now = new Date(), asked?: string): MemoriasMoment {
  if (isPreview()) return asked === 'antes' || asked === 'despues' ? asked : 'abierto'
  return memoriasMoment(now)
}

export type MemoriasFiles = { video: string; poster: string; sizeMb: number | null }

/** Firma los enlaces de un archivo del bucket. Llamar solo con la publicacion abierta. */
export function memoriasLink(file: string, now = new Date()): string | null {
  const { S3_ENDPOINT, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY, S3_REGION } = process.env
  if (!S3_ENDPOINT || !S3_ACCESS_KEY_ID || !S3_SECRET_ACCESS_KEY) return null
  // En la vista previa el enlace dura un dia, para probar con el archivo real.
  const from = isPreview()
    ? new Date(Math.floor(now.getTime() / 3_600_000) * 3_600_000)
    : MEMORIAS.opensAt
  const until = isPreview() ? new Date(from.getTime() + 86_400_000) : MEMORIAS.closesAt
  return signedObjectUrl(
    {
      endpoint: S3_ENDPOINT,
      region: S3_REGION || 'us-east-1',
      accessKeyId: S3_ACCESS_KEY_ID,
      secretAccessKey: S3_SECRET_ACCESS_KEY,
    },
    { path: `${MEMORIAS.bucket}/${file}`, from, until },
  )
}

type Check = { state: 'esta' | 'falta' | 'duda'; sizeMb: number | null }

/** Pide un solo byte: dice si el archivo existe y cuanto pesa. */
async function check(url: string): Promise<Check> {
  try {
    const res = await fetch(url, {
      headers: { range: 'bytes=0-0' },
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(4000),
    })
    await res.body?.cancel()
    if (res.status >= 500) return { state: 'duda', sizeMb: null }
    if (res.status >= 400) return { state: 'falta', sizeMb: null }
    const total = Number(res.headers.get('content-range')?.split('/')[1])
    return { state: 'esta', sizeMb: total > 0 ? Math.round(total / 1_000_000) : null }
  } catch {
    return { state: 'duda', sizeMb: null }
  }
}

/**
 * El video que este subido, o null si no hay ninguno. Con la hora cumplida pero
 * sin archivo, la web no anuncia nada: mejor que un reproductor roto. Solo un
 * "no existe" claro lo descarta; si Storage tarda o falla un momento y ningun
 * otro responde, se sigue adelante con el dudoso.
 */
export async function memoriasFiles(now = new Date()): Promise<MemoriasFiles | null> {
  const poster = memoriasLink(MEMORIAS.poster, now)
  if (!poster) return null
  const found = await Promise.all(
    MEMORIAS.videos.map(async (file) => {
      const video = memoriasLink(file, now)!
      return { video, ...(await check(video)) }
    }),
  )
  const pick = found.find((f) => f.state === 'esta') ?? found.find((f) => f.state === 'duda')
  return pick ? { video: pick.video, poster, sizeMb: pick.sizeMb } : null
}

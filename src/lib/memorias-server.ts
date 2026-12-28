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

/** Enlaces al video y su portada. Llamar solo con la publicacion abierta. */
export function memoriasFiles(now = new Date()): { video: string; poster: string } | null {
  const { S3_ENDPOINT, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY, S3_REGION } = process.env
  if (!S3_ENDPOINT || !S3_ACCESS_KEY_ID || !S3_SECRET_ACCESS_KEY) return null
  // En la vista previa el enlace dura un dia, para probar con el archivo real.
  const from = isPreview()
    ? new Date(Math.floor(now.getTime() / 3_600_000) * 3_600_000)
    : MEMORIAS.opensAt
  const until = isPreview() ? new Date(from.getTime() + 86_400_000) : MEMORIAS.closesAt
  const sign = (file: string) =>
    signedObjectUrl(
      {
        endpoint: S3_ENDPOINT,
        region: S3_REGION || 'us-east-1',
        accessKeyId: S3_ACCESS_KEY_ID,
        secretAccessKey: S3_SECRET_ACCESS_KEY,
      },
      { path: `${MEMORIAS.bucket}/${file}`, from, until },
    )
  return { video: sign(MEMORIAS.video), poster: sign(MEMORIAS.poster) }
}

/**
 * Si el video ya esta subido. Con la hora cumplida pero sin archivo, la web no
 * anuncia nada: mejor que una pagina con un reproductor roto. Solo cuenta un
 * "no existe" claro; si Storage tarda o falla un momento, se sigue adelante.
 */
export async function memoriasUploaded(video: string): Promise<boolean> {
  try {
    const res = await fetch(video, {
      headers: { range: 'bytes=0-0' },
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(4000),
    })
    await res.body?.cancel()
    return res.status < 400 || res.status >= 500
  } catch {
    return true
  }
}

import { signedObjectUrl } from '@/lib/signed-url'

export const dynamic = 'force-dynamic'

// TEMPORAL: comprueba la firma contra una imagen que ya es publica. Se quita.
export async function GET() {
  if (process.env.VERCEL_ENV !== 'preview') return new Response(null, { status: 404 })
  const access = {
    endpoint: process.env.S3_ENDPOINT || '',
    region: process.env.S3_REGION || 'us-east-1',
    accessKeyId: process.env.S3_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || '',
  }
  const h = 3_600_000
  const now = Date.now()
  const get = async (from: number, until: number, change = (u: string) => u) => {
    const url = signedObjectUrl(access, {
      path: 'media/logo_icono_cuadrado.png',
      from: new Date(from),
      until: new Date(until),
    })
    const r = await fetch(change(url), { headers: { range: 'bytes=0-99' }, cache: 'no-store' })
    const body = await r.arrayBuffer()
    return {
      status: r.status,
      bytes: body.byteLength,
      type: r.headers.get('content-type'),
      range: r.headers.get('content-range'),
      acceptRanges: r.headers.get('accept-ranges'),
      cache: r.headers.get('cf-cache-status'),
    }
  }
  return Response.json({
    vigente: await get(now - h, now + h),
    seisDias: await get(now - 5 * 24 * h, now + 24 * h),
    vencido: await get(now - 2 * h, now - h),
    futuro: await get(now + h, now + 2 * h),
    alterado: await get(now - h, now + h, (u) => u.replace(/.{4}$/, '0000')),
  })
}

import { DeleteObjectCommand, HeadObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3'
import { MEMORIAS } from '@/lib/memorias'

export const dynamic = 'force-dynamic'
export const maxDuration = 300

// TEMPORAL, solo en la rama de ensayo: sube un video de prueba al bucket privado.
export async function GET(req: Request) {
  if (process.env.VERCEL_ENV !== 'preview') return new Response(null, { status: 404 })
  const url = new URL(req.url)
  const s3 = new S3Client({
    forcePathStyle: true,
    region: process.env.S3_REGION || 'us-east-1',
    endpoint: process.env.S3_ENDPOINT,
    credentials: {
      accessKeyId: process.env.S3_ACCESS_KEY_ID || '',
      secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || '',
    },
  })
  const Bucket = MEMORIAS.bucket
  const run = async (f: () => Promise<unknown>) => {
    try {
      return await f()
    } catch (e) {
      const x = e as { name?: string; message?: string; $metadata?: { httpStatusCode?: number } }
      return { error: x.name, message: x.message, status: x.$metadata?.httpStatusCode }
    }
  }
  const paso = url.searchParams.get('paso')
  if (paso === 'subir') {
    const get = async (p: string) => {
      const r = await fetch(new URL(p, url.origin), {
        headers: { cookie: req.headers.get('cookie') ?? '' },
      })
      if (!r.ok || r.headers.get('content-type')?.includes('html')) throw new Error(`${p} ${r.status}`)
      return new Uint8Array(await r.arrayBuffer())
    }
    return Response.json({
      video: await run(async () => {
        const Body = await get('/ensayo.mp4')
        await s3.send(new PutObjectCommand({ Bucket, Key: MEMORIAS.video, Body, ContentType: 'video/mp4' }))
        return Body.byteLength
      }),
      portada: await run(async () => {
        const Body = await get('/ensayo.jpg')
        await s3.send(new PutObjectCommand({ Bucket, Key: MEMORIAS.poster, Body, ContentType: 'image/jpeg' }))
        return Body.byteLength
      }),
    })
  }
  if (paso === 'peso') {
    const mb = Math.min(Number(url.searchParams.get('mb') || 60), 400)
    const Key = 'ensayo-peso.mp4'
    const put = await run(async () => {
      await s3.send(
        new PutObjectCommand({ Bucket, Key, Body: new Uint8Array(mb * 1024 * 1024), ContentType: 'video/mp4' }),
      )
      return (await s3.send(new HeadObjectCommand({ Bucket, Key }))).ContentLength
    })
    const del = await run(async () => {
      await s3.send(new DeleteObjectCommand({ Bucket, Key }))
      return 'borrado'
    })
    return Response.json({ mb, put, del })
  }
  if (paso === 'borrar') {
    const del = (Key: string) =>
      run(async () => {
        await s3.send(new DeleteObjectCommand({ Bucket, Key }))
        return 'borrado'
      })
    return Response.json([await del(MEMORIAS.video), await del(MEMORIAS.poster)])
  }
  return Response.json({ pasos: ['subir', 'peso', 'borrar'] })
}

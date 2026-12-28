import { createHash, createHmac } from 'node:crypto'

/**
 * Enlace firmado (AWS Signature V4 en la URL) para leer un archivo de un bucket
 * PRIVADO de Supabase Storage con las mismas credenciales S3 que ya usa Payload.
 *
 * `from` y `until` van dentro de la firma: Storage deja de aceptar el enlace en
 * `until` aunque alguien lo haya copiado. Con las mismas fechas el resultado es
 * siempre el mismo texto, asi el navegador reconoce el video al volver a la
 * pagina y no lo baja de nuevo.
 */
export type S3Access = {
  endpoint: string
  region: string
  accessKeyId: string
  secretAccessKey: string
}

/** Lo maximo que permite la firma V4. */
const MAX_SECONDS = 7 * 24 * 60 * 60

const hmac = (key: string | Buffer, text: string) => createHmac('sha256', key).update(text).digest()
const encode = (text: string) =>
  encodeURIComponent(text).replace(
    /[!'()*]/g,
    (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`,
  )

export function signedObjectUrl(
  access: S3Access,
  { path, from, until }: { path: string; from: Date; until: Date },
): string {
  const seconds = Math.floor((until.getTime() - from.getTime()) / 1000)
  if (seconds <= 0 || seconds > MAX_SECONDS) {
    throw new RangeError('El enlace firmado tiene que durar entre 1 segundo y 7 días.')
  }
  const base = new URL(access.endpoint)
  const uri = `${base.pathname.replace(/\/$/, '')}/${path.split('/').map(encode).join('/')}`
  const timestamp = from.toISOString().replace(/[-:]|\.\d{3}/g, '')
  const day = timestamp.slice(0, 8)
  const scope = `${day}/${access.region}/s3/aws4_request`
  // Ya en orden alfabetico, como pide la firma.
  const query = [
    ['X-Amz-Algorithm', 'AWS4-HMAC-SHA256'],
    ['X-Amz-Credential', `${access.accessKeyId}/${scope}`],
    ['X-Amz-Date', timestamp],
    ['X-Amz-Expires', String(seconds)],
    ['X-Amz-SignedHeaders', 'host'],
  ]
    .map(([k, v]) => `${encode(k)}=${encode(v)}`)
    .join('&')
  const request = ['GET', uri, query, `host:${base.host}`, '', 'host', 'UNSIGNED-PAYLOAD'].join(
    '\n',
  )
  const toSign = [
    'AWS4-HMAC-SHA256',
    timestamp,
    scope,
    createHash('sha256').update(request).digest('hex'),
  ].join('\n')
  const key = [day, access.region, 's3', 'aws4_request'].reduce<string | Buffer>(
    (k, part) => hmac(k, part),
    `AWS4${access.secretAccessKey}`,
  )
  const signature = createHmac('sha256', key).update(toSign).digest('hex')
  return `${base.origin}${uri}?${query}&X-Amz-Signature=${signature}`
}

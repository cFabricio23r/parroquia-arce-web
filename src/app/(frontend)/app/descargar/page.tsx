import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'
import config from '@/payload.config'
import { AppDownloadStart } from '@/components/site/app/AppDownloadStart'
import { deriveAppDownload } from '@/lib/app-download'
import { pageMetadata } from '@/lib/seo'

// Paso intermedio entre el boton y el APK. No se ofrece a Google: quien busca
// la app tiene que llegar a /app.
export const metadata: Metadata = pageMetadata({
  title: 'Descargar la app',
  description: 'Descarga de la app de la parroquia para Android, con los pasos para instalarla.',
  path: '/app/descargar',
  noindex: true,
})

export const dynamic = 'force-dynamic'

export default async function AppDownloadPage() {
  const payload = await getPayload({ config: await config })
  const download = deriveAppDownload(await payload.findGlobal({ slug: 'settings' }))
  // Con la descarga apagada /app ya explica que estara disponible pronto.
  if (!download.ready) redirect('/app')

  return <AppDownloadStart download={download} />
}

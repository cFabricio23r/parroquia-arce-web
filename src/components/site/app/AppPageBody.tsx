import { AppHero } from '@/components/site/app/AppHero'
import { AppTour } from '@/components/site/app/AppTour'
import { AppInstall } from '@/components/site/app/AppInstall'
import { AppTesters } from '@/components/site/app/AppTesters'
import type { AppDownload } from '@/lib/app-download'

// Cuerpo de /app: hero + recorrido + instalacion. Presentacional puro, asi la
// pagina entera se testea sin Payload.
export function AppPageBody({
  download,
  testers,
}: {
  download: AppDownload
  /** Grupo de verificadores de Google Play; `undefined` = sin sección. */
  testers?: { groupUrl: string }
}) {
  // Con la app ya abierta en Google Play, o sin descarga, no hay prueba que anunciar arriba.
  const showTesters = testers !== undefined && !(download.ready && download.store)
  return (
    <>
      <AppHero download={download} testers={showTesters} />
      {/* Arriba del recorrido: es lo que hoy más se le pide a la gente. Con la app ya
          abierta en Google Play no hace falta anotarse. */}
      {testers && showTesters && <AppTesters groupUrl={testers.groupUrl} />}
      <AppTour />
      <AppInstall download={download} />
    </>
  )
}

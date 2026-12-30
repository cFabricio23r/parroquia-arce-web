'use client'

import { useEffect } from 'react'
import { Container } from '@/components/ui/Container'
import { STEPS, WARNING_STEP } from '@/components/site/app/AppInstall'
import { formatAppMeta, type AppDownload } from '@/lib/app-download'

type Ready = Extract<AppDownload, { ready: true }>

/** Espera corta: deja que la visita se registre antes de salir hacia el archivo. */
const START_DELAY_MS = 1500

/**
 * Abre la descarga sola y deja los pasos a la vista. El enlace siempre esta
 * visible: si el navegador frena la apertura automatica, nadie queda trabado.
 */
export function AppDownloadStart({ download }: { download: Ready }) {
  const meta = formatAppMeta(download)
  const store = download.store === true

  useEffect(() => {
    const timer = window.setTimeout(() => window.location.assign(download.url), START_DELAY_MS)
    return () => window.clearTimeout(timer)
  }, [download.url])

  return (
    <section className="bg-bg-soft py-[clamp(36px,6vw,72px)]">
      <Container>
        <h1 className="font-display text-[clamp(34px,5vw,56px)] font-medium leading-[1.04]">
          {store ? 'Te llevamos a ' : 'Tu descarga '}
          <em className="italic text-link">{store ? 'Google Play' : 'está por empezar'}</em>
        </h1>
        <p className="mt-3 max-w-[56ch] text-[17px] text-muted">
          {store
            ? 'Se abre la página de la app en Google Play: tocá «Instalar» ahí.'
            : 'Se abre la página del archivo: tocá descargar ahí y después volvé a estos pasos.'}
        </p>
        <a
          href={download.url}
          className="mt-6 inline-flex min-h-14 w-full items-center justify-center rounded-pill bg-blue px-[30px] py-[17px] text-center text-[17px] font-bold text-white hover:bg-blue-700 sm:w-auto"
        >
          {store ? 'Si no se abrió, tocá aquí' : 'Si no empezó, tocá aquí'}
        </a>
        {meta && <p className="mt-3 text-[15px] font-semibold text-muted">{meta}</p>}
        {!store && (
          <>
            <h2 className="mt-10 font-display text-[26px] font-medium">Para instalarla</h2>
            <ol className="mt-4 grid gap-4 md:grid-cols-2">
              {/* El primer paso ("Tocá Descargar") ya lo hizo. */}
              {STEPS.slice(1).map((step, i) => (
                <li key={step} className="flex gap-4 rounded-xl bg-surface p-[18px_22px]">
                  <span
                    aria-hidden="true"
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-blue text-[16px] font-bold text-white"
                  >
                    {i + 1}
                  </span>
                  <div className="pt-1.5 text-[16px] leading-relaxed">
                    <p>{step}</p>
                    {i + 1 === WARNING_STEP && (
                      <p className="mt-2 text-[15px] text-muted">
                        Ese aviso es normal en las apps que no vienen de Play Store. La app es de la
                        parroquia y no pide pagos ni datos bancarios.
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </>
        )}
      </Container>
    </section>
  )
}

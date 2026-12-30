import { Container } from '@/components/ui/Container'
import { Reveal } from '@/components/news/Reveal'
import { DOWNLOAD_PAGE, type AppDownload } from '@/lib/app-download'

// Instalacion del APK en pasos. Sin descarga lista no hay nada que instalar:
// devuelve null. Los pasos y el aviso salen tal cual de la pagina anterior.

export const STEPS = [
  'Tocá «Descargar para Android» y esperá a que termine la descarga.',
  'Abrí el archivo descargado desde la notificación o desde la carpeta «Descargas».',
  'Si Android te avisa que no puede instalarla, tocá «Configuración» y activá «Permitir de esta fuente» (instalar apps desconocidas) para tu navegador.',
  'Volvé atrás y tocá «Instalar». Cuando termine, abrila desde el ícono de la parroquia.',
]

// Indice del paso donde Android muestra el aviso de "fuente desconocida".
export const WARNING_STEP = 2

export function AppInstall({ download }: { download: AppDownload }) {
  // Desde Google Play se instala con un toque: los pasos del APK sobran.
  if (!download.ready || download.store) return null

  return (
    <section aria-labelledby="app-instalar-titulo" className="bg-bg-soft py-[clamp(48px,6vw,88px)]">
      <Container>
        <Reveal>
          <div className="grid gap-8 lg:grid-cols-[1fr_1.35fr] lg:gap-14">
            <div>
              <p className="text-[13.5px] font-bold uppercase tracking-[.12em] text-sky">
                Descarga directa
              </p>
              <h2
                id="app-instalar-titulo"
                className="mt-2 font-display text-[clamp(28px,3.4vw,40px)] font-medium leading-[1.05]"
              >
                Cómo instalarla
              </h2>
              <p className="mt-3 max-w-[44ch] text-[17px] leading-relaxed text-muted">
                Son cuatro pasos y se hacen una sola vez. Te lleva un par de minutos.
              </p>
              <a
                href={DOWNLOAD_PAGE}
                className="mt-7 inline-flex min-h-14 w-full items-center justify-center rounded-pill bg-blue px-[30px] py-[17px] text-center text-[17px] font-bold text-white shadow-[0_10px_22px_-10px_rgba(19,76,146,.6)] [transition:background_.2s] hover:bg-blue-700 sm:w-auto"
              >
                Descargar para Android
              </a>
            </div>
            <ol className="rounded-xl border border-border bg-surface p-[8px_22px] shadow-sm">
              {STEPS.map((step, i) => (
                <li
                  key={step}
                  className="flex gap-4 border-line-soft py-[18px] [&:not(:last-child)]:border-b"
                >
                  <span
                    aria-hidden="true"
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-blue-tint text-[16px] font-bold text-link"
                  >
                    {i + 1}
                  </span>
                  <div className="pt-1 text-[16px] leading-relaxed">
                    <p>{step}</p>
                    {/* El aviso va pegado al paso del aviso de Android, no suelto. */}
                    {i === WARNING_STEP && (
                      <p className="mt-2 rounded-md bg-amber-soft/60 p-[10px_14px] text-[15px] text-text">
                        Ese aviso es normal en las apps que no vienen de Play Store. La app es de la
                        parroquia y no pide pagos ni datos bancarios.
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </Reveal>
      </Container>
    </section>
  )
}

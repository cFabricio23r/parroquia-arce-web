import Link from 'next/link'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { PhoneMockup } from '@/components/site/app/PhoneMockup'
import { DOWNLOAD_PAGE, formatAppMeta, type AppDownload } from '@/lib/app-download'
import { TESTERS_ANCHOR } from '@/lib/app-testers'

// Franja navy de apertura de /app. Presentacional puro: recibe la descarga ya
// derivada. En el DOM va primero el texto + boton y despues el celular, asi en
// el telefono de quien escanea el QR el boton queda arriba del celular.
// Sin descarga lista no da 404: ofrece la radio y los horarios.

const HIGHLIGHTS = ['Radio en vivo', 'Evangelio del día', 'Agenda', 'Sectores y grupos']

export function AppHero({
  download,
  testers = false,
}: {
  download: AppDownload
  /** La prueba de Google Play está abierta: se anuncia arriba y lleva a sus pasos. */
  testers?: boolean
}) {
  const meta = download.ready ? formatAppMeta(download) : null
  const store = download.ready && download.store === true

  return (
    <section
      className="text-white"
      style={{
        background: 'radial-gradient(120% 80% at 85% 10%, #134C92 0%, #0A2448 45%, #051733 100%)',
      }}
    >
      <Container>
        <div className="grid items-center gap-12 pb-14 pt-8 sm:pt-[54px] lg:grid-cols-[1.1fr_1fr] lg:pb-20">
          <div>
            {/* Migas: mismo markup que PageHero, en blanco sobre navy. */}
            <div className="mb-[18px] flex items-center gap-[9px] text-[14.5px] text-white/70">
              <Link href="/" className="-my-2 py-2 hover:text-white">
                Inicio
              </Link>
              <span className="opacity-50">/</span>
              <span>App de la parroquia</span>
            </div>

            {download.ready ? (
              <>
                {testers && (
                  <p className="mb-4 inline-flex items-center gap-2 rounded-pill bg-amber px-[14px] py-[6px] text-[14px] font-bold text-navy-deep">
                    <span aria-hidden="true" className="h-2 w-2 rounded-full bg-navy-deep" />
                    Nuevo: ya está en Google Play, en prueba
                  </p>
                )}
                <h1 className="font-display text-[clamp(40px,5.4vw,68px)] font-medium leading-[1.02] tracking-[-.01em]">
                  La parroquia, <em className="italic text-sky-light">en tu celular</em>
                </h1>
                <p className="mt-4 max-w-[52ch] text-[17px] leading-relaxed text-white/80 sm:text-[19px]">
                  El Evangelio del día, los horarios de misa y la radio parroquial, siempre a mano.
                </p>
                <ul className="mt-6 flex flex-wrap gap-2" aria-label="Lo que trae la app">
                  {HIGHLIGHTS.map((item) => (
                    <li
                      key={item}
                      className="rounded-pill border border-white/20 bg-white/10 px-[14px] py-[7px] text-[14.5px] font-semibold text-white"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
                {testers ? (
                  <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                    <a
                      href={`#${TESTERS_ANCHOR}`}
                      className="inline-flex min-h-14 items-center justify-center gap-[10px] rounded-pill bg-white px-[30px] py-[17px] text-center text-[17px] font-bold text-blue [transition:background_.2s] hover:bg-white/90"
                    >
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        className="h-5 w-5"
                        fill="currentColor"
                      >
                        <path d="M5 3.5v17a1 1 0 0 0 1.5.86l14-8.5a1 1 0 0 0 0-1.72l-14-8.5A1 1 0 0 0 5 3.5Z" />
                      </svg>
                      Probala en Google Play
                    </a>
                    <a
                      href={DOWNLOAD_PAGE}
                      className="inline-flex min-h-14 items-center justify-center rounded-pill border-[1.5px] border-white/50 px-[30px] py-[17px] text-center text-[17px] font-bold text-white [transition:background_.2s] hover:bg-white/10"
                    >
                      Descargar para Android
                    </a>
                  </div>
                ) : (
                  <a
                    href={DOWNLOAD_PAGE}
                    className="mt-8 inline-flex min-h-14 w-full items-center justify-center rounded-pill bg-white px-[30px] py-[17px] text-center text-[17px] font-bold text-blue [transition:background_.2s] hover:bg-white/90 sm:w-auto"
                  >
                    {store ? 'Descargar en Google Play' : 'Descargar para Android'}
                  </a>
                )}
                {meta && <p className="mt-3 text-[15px] font-semibold text-white">{meta}</p>}
                {store ? (
                  <p className="mt-2 text-[16px] text-white/85">
                    Gratis, para celulares Android. Se instala y se actualiza sola desde Google
                    Play.
                  </p>
                ) : (
                  <>
                    <p className="mt-2 text-[16px] text-white/85">
                      Te recomendamos usar Wi-Fi: el archivo es pesado para los datos móviles.
                    </p>
                    <p className="mt-5 text-[15px] text-white/80">
                      {testers
                        ? 'En Google Play está en prueba: anotate y ayudanos a abrirla a todos.'
                        : 'Próximamente en Google Play y App Store.'}
                    </p>
                  </>
                )}

                {/* Solo escritorio: en el celular ya estas en el aparato donde instalarla. */}
                <div className="mt-8 hidden max-w-[420px] rounded-xl border border-white/20 bg-white/10 p-4 lg:block">
                  <div className="flex items-center gap-5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/img/app/qr-app.png"
                      alt="Código QR que abre parroquiaciudadarce.org/app"
                      width={480}
                      height={480}
                      loading="lazy"
                      className="h-28 w-28 shrink-0 rounded-lg bg-white p-2"
                    />
                    <div>
                      <p className="font-semibold">¿Estás en la computadora?</p>
                      <p className="mt-1 text-[15.5px] text-white/80">
                        Escaneá el código con tu celular para descargarla.
                      </p>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <>
                <h1 className="font-display text-[clamp(40px,5.4vw,68px)] font-medium leading-[1.02] tracking-[-.01em]">
                  La app de la parroquia estará disponible{' '}
                  <em className="italic text-sky-light">muy pronto</em>
                </h1>
                <p className="mt-4 max-w-[52ch] text-[17px] leading-relaxed text-white/80 sm:text-[19px]">
                  Mientras tanto, podés escuchar la radio y consultar los horarios aquí en la web.
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Button href="/radio" variant="white">
                    Escuchá la radio
                  </Button>
                  <Button href="/horarios" variant="outline-light">
                    Ver los horarios
                  </Button>
                </div>
              </>
            )}
          </div>

          {/* Dos celulares: el de atrás es adorno (sin texto alternativo) y solo en escritorio. */}
          <div className="relative flex justify-center lg:justify-end lg:pr-6">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 h-[80%] w-[80%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-sky/25 blur-[80px]"
            />
            <div
              aria-hidden="true"
              className="absolute right-[230px] top-14 hidden w-[230px] -rotate-6 opacity-90 lg:block"
            >
              <PhoneMockup src="/img/app/radio.jpg" alt="" edgeTop="#23a9c4" />
            </div>
            <PhoneMockup
              src="/img/app/inicio.jpg"
              alt="Pantalla de inicio de la app: Evangelio del día, próxima misa y la radio."
              loading="eager"
              className="relative w-[min(280px,72vw)] lg:rotate-3"
            />
          </div>
        </div>
      </Container>
    </section>
  )
}

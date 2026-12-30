import type { ReactNode } from 'react'
import { Container } from '@/components/ui/Container'
import { PLAY_STORE_URL, TESTERS_ANCHOR, TESTING_DAYS, TESTING_URL } from '@/lib/app-testers'

// Invitación a probar la app en Google Play (prueba cerrada). Presentacional:
// quien la usa decide si se muestra (ver `showTesters`).

const action =
  'mt-3 inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-pill bg-blue px-[18px] text-[15px] font-bold text-white [transition:background_.2s] hover:bg-blue-700'

function Action({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={action}>
      {children}
      <span aria-hidden="true">↗</span>
    </a>
  )
}

type Step = { title: string; text: string; action?: { href: string; label: string } }

export function AppTesters({ groupUrl }: { groupUrl: string }) {
  const steps: Step[] = [
    {
      title: 'Unite al grupo',
      text: 'Entrá con la cuenta de Google que usás en Play Store y tocá «Unirse al grupo», arriba, junto al nombre. Si ves un aviso de que no tenés permiso, es normal: tocá ese botón igual.',
      action: groupUrl ? { href: groupUrl, label: 'Unirme al grupo' } : undefined,
    },
    {
      title: 'Aceptá la prueba',
      text: 'En la página de Google Play, tocá el botón para ser verificador.',
      action: { href: TESTING_URL, label: 'Aceptar la prueba' },
    },
    {
      title: 'Instalala',
      text: 'Si el enlace todavía no abre, esperá unos minutos y probá de nuevo.',
      action: { href: PLAY_STORE_URL, label: 'Abrir Google Play' },
    },
    {
      title: `Dejala ${TESTING_DAYS} días`,
      text: 'Es el tiempo de prueba que pide Google. Con usarla de vez en cuando alcanza.',
    },
  ]

  return (
    <section
      id={TESTERS_ANCHOR}
      aria-labelledby="app-probar-titulo"
      className="scroll-mt-24 bg-navy-deep pb-[clamp(44px,6vw,80px)] text-white"
    >
      <Container>
        {/* Sigue el azul de arriba: se lee como parte de la apertura, no como una sección más. */}
        <div className="rounded-xl border border-white/15 bg-white/[.06] p-[clamp(22px,3.4vw,44px)]">
          <p className="inline-flex items-center gap-2 rounded-pill bg-amber px-[13px] py-[5px] text-[13.5px] font-bold text-navy-deep">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-navy-deep" />
            En prueba en Google Play
          </p>
          <h2
            id="app-probar-titulo"
            className="mt-4 font-display text-[clamp(28px,3.4vw,40px)] font-medium leading-[1.05]"
          >
            Ayudanos a llevarla a <em className="italic text-sky-light">Google Play</em>
          </h2>
          <p className="mt-3 max-w-[64ch] text-[17px] leading-relaxed text-white/80">
            La app ya está en Google Play, pero en prueba. Antes de abrirla a todos, Google pide que
            un grupo de personas la use durante {TESTING_DAYS} días. Si tenés un celular Android,
            podés ser una de ellas.
          </p>

          <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, i) => (
              <li key={step.title} className="flex flex-col rounded-lg bg-white p-5 text-text">
                <span
                  aria-hidden="true"
                  className="grid h-10 w-10 place-items-center rounded-full bg-blue font-display text-[19px] font-semibold text-white"
                >
                  {i + 1}
                </span>
                <h3 className="mt-4 text-[18px] font-bold leading-tight">{step.title}</h3>
                <p className="mt-1.5 flex-1 text-[15.5px] leading-relaxed text-muted">
                  {step.text}
                </p>
                {step.action && (
                  <div>
                    <Action href={step.action.href}>{step.action.label}</Action>
                  </div>
                )}
              </li>
            ))}
          </ol>

          <ul className="mt-7 grid gap-x-8 gap-y-2 text-[15px] leading-relaxed text-white/75 lg:grid-cols-3">
            <li>Solo para celulares Android, con una cuenta de Google de El Salvador.</li>
            <li>
              Si ya tenés la app descargada desde esta página, borrala después de instalar la de
              Google Play: son dos apps distintas y quedarían las dos.
            </li>
            <li>Si no querés ser verificador, la descarga directa sigue funcionando.</li>
          </ul>
        </div>
      </Container>
    </section>
  )
}

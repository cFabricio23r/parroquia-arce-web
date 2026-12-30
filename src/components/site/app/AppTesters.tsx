import type { ReactNode } from 'react'
import { Container } from '@/components/ui/Container'
import { PLAY_STORE_URL, TESTING_DAYS, TESTING_URL } from '@/lib/app-testers'

// Invitación a probar la app en Google Play (prueba cerrada). Presentacional:
// quien la usa decide si se muestra (ver `showTesters`).

const link = 'font-bold text-blue underline underline-offset-2 hover:text-blue-700'

function External({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={link}>
      {children}
    </a>
  )
}

export function AppTesters({ groupUrl }: { groupUrl: string }) {
  const steps: ReactNode[] = [
    <>
      {groupUrl ? (
        <External href={groupUrl}>Unite al grupo de verificadores</External>
      ) : (
        'Unite al grupo de verificadores'
      )}{' '}
      con la misma cuenta de Google que usás en Play Store en tu celular.
    </>,
    <>
      <External href={TESTING_URL}>Aceptá ser verificador</External> en la página de Google Play.
    </>,
    <>
      <External href={PLAY_STORE_URL}>Instalá la app desde Google Play</External>. Si el enlace
      todavía no abre, esperá unos minutos y probá de nuevo.
    </>,
    <>Dejala instalada al menos {TESTING_DAYS} días: es el tiempo de prueba que pide Google.</>,
  ]

  return (
    <section aria-labelledby="app-probar-titulo" className="py-[clamp(48px,6vw,80px)]">
      <Container>
        <h2
          id="app-probar-titulo"
          className="font-display text-[clamp(26px,3vw,36px)] font-medium leading-[1.05]"
        >
          Ayudanos a llevarla a <em className="italic text-blue">Google Play</em>
        </h2>
        <p className="mt-3 max-w-[62ch] text-[17px] leading-relaxed text-muted">
          La app ya está en Google Play, pero en prueba. Antes de abrirla a todos, Google pide que
          un grupo de personas la use durante {TESTING_DAYS} días. Si tenés un celular Android,
          podés ser una de ellas.
        </p>
        <ol className="mt-7 grid gap-4 md:grid-cols-2">
          {steps.map((step, i) => (
            <li
              key={i}
              className="flex gap-4 rounded-xl border border-border bg-white p-[18px_22px]"
            >
              <span
                aria-hidden="true"
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-blue text-[16px] font-bold text-white"
              >
                {i + 1}
              </span>
              <p className="pt-1.5 text-[16px] leading-relaxed">{step}</p>
            </li>
          ))}
        </ol>
        <ul className="mt-6 max-w-[62ch] list-disc space-y-1.5 pl-5 text-[15.5px] text-muted">
          <li>Solo para celulares Android, con una cuenta de Google de El Salvador.</li>
          <li>
            Si ya tenés la app descargada desde esta página, borrala después de instalar la de
            Google Play: son dos apps distintas y quedarían las dos.
          </li>
          <li>Si no querés ser verificador, la descarga de arriba sigue funcionando.</li>
        </ul>
      </Container>
    </section>
  )
}

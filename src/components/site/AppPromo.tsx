import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { Reveal } from '@/components/news/Reveal'
import { PhoneMockup } from '@/components/site/app/PhoneMockup'
import type { AppDownload } from '@/lib/app-download'

/**
 * Bloque de la portada que invita a bajar la app. Solo existe con la descarga
 * lista, y lleva a /app (no al APK) para que la persona lea antes como
 * instalarla.
 */
export function AppPromo({ download }: { download: AppDownload }) {
  if (!download.ready) return null

  return (
    <section aria-labelledby="app-promo-titulo" className="py-[clamp(28px,4vw,44px)]">
      <Container>
        <Reveal className="grid gap-6 overflow-hidden rounded-xl bg-blue-soft px-[clamp(22px,3vw,48px)] pt-[clamp(26px,3vw,44px)] sm:grid-cols-[1.4fr_1fr] sm:items-end">
          <div className="sm:self-center sm:pb-[clamp(26px,3vw,44px)]">
            <h2
              id="app-promo-titulo"
              className="font-display text-[clamp(24px,2.8vw,32px)] font-medium leading-[1.1]"
            >
              La parroquia, <em className="italic text-blue">en tu celular</em>
            </h2>
            <p className="mt-2 max-w-[52ch] text-[16px] text-muted">
              Radio en vivo, horarios, oración y la vida de la comunidad. Ya podés descargarla para
              Android.
            </p>
            <p className="mt-1 text-[15px] font-semibold text-muted">
              Próximamente en Google Play y App Store.
            </p>
            <Button href="/app" className="mt-5">
              Descargá la app
            </Button>
          </div>
          {/* La pantalla real, cortada abajo: se entiende de un vistazo que es una app. */}
          <div className="h-[300px] overflow-hidden sm:h-[340px]">
            <PhoneMockup
              src="/img/app/inicio.jpg"
              alt="Pantalla de inicio de la app: Evangelio del día, próxima misa y la radio."
              className="mx-auto w-[230px]"
            />
          </div>
        </Reveal>
      </Container>
    </section>
  )
}

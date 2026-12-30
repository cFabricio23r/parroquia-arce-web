import Link from 'next/link'
import { Container } from '@/components/ui/Container'
import type { SponsorView } from '@/lib/sponsors'
import { fixedImg } from '@/lib/image'

/** Franja de gratitud al final de la portada. Sin patrocinadores activos no se renderiza. */
export function SponsorStrip({ sponsors }: { sponsors: SponsorView[] }) {
  if (!sponsors.length) return null
  return (
    <section
      aria-labelledby="sponsor-strip"
      className="border-y border-line-soft bg-bg-soft py-[clamp(36px,6vw,48px)]"
    >
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-[6px] text-[13px] font-bold uppercase tracking-[.14em] text-link">
              Con gratitud
            </p>
            <h2
              id="sponsor-strip"
              className="font-display text-[clamp(26px,3.4vw,32px)] font-medium text-navy-deep"
            >
              Gracias a quienes sostienen esta página
            </h2>
          </div>
          <Link
            href="/patrocinadores"
            className="inline-flex min-h-11 items-center text-[15px] font-semibold text-link underline-offset-4 hover:underline"
          >
            Conocé a nuestros patrocinadores →
          </Link>
        </div>
        <ul className="mt-7 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {sponsors.map((s) => (
            <li key={s.id}>
              <Link
                href="/patrocinadores"
                className="flex h-full flex-col items-center gap-4 rounded-lg border border-line-soft bg-surface p-5 text-text transition-colors hover:border-sky"
              >
                {/* Cuadrado (los logos suelen serlo) en la imagen misma + object-contain: se ve entero,
                    sin recorte (con una caja grid, la fila tomaba el alto natural y overflow-hidden lo cortaba).
                    alt vacío: el nombre visible ya nombra el enlace; con el alt se leería dos veces. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  {...fixedImg(s.logo.url, 384)}
                  alt=""
                  className="aspect-square w-full rounded-md object-contain"
                  loading="lazy"
                />
                <span className="max-w-full break-words text-center text-[16px] font-semibold leading-snug">
                  {s.name}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}

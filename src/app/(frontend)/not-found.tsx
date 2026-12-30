import type { Metadata } from 'next'
import Link from 'next/link'
import { Container } from '@/components/ui/Container'

// Pagina de "no encontrada" en español. Sin este archivo Next mostraba su
// pagina por defecto en ingles ("This page could not be found").
export const metadata: Metadata = {
  title: 'Página no encontrada',
  robots: { index: false, follow: true },
}

const LINKS = [
  { href: '/horarios', label: 'Horarios de misa' },
  { href: '/eventos', label: 'Agenda parroquial' },
  { href: '/sectores', label: 'Sectores y ermitas' },
  { href: '/contacto', label: 'Contacto' },
]

export default function NotFound() {
  return (
    <section className="py-[clamp(56px,9vw,120px)]">
      <Container>
        <div className="max-w-[640px]">
          <p className="mb-3 text-[14px] font-bold uppercase tracking-[.12em] text-link">
            Error 404
          </p>
          <h1 className="text-balance font-display text-[clamp(34px,4.6vw,54px)] font-medium leading-[1.05]">
            No encontramos esta página
          </h1>
          <p className="mt-4 text-[17px] text-muted">
            Puede que el enlace esté mal escrito o que la página ya no exista. Estas secciones
            pueden ayudarte:
          </p>
          <ul className="mt-6 flex flex-wrap gap-3">
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className="inline-flex min-h-11 items-center rounded-pill border-[1.5px] border-border px-5 font-bold hover:border-sky hover:text-link"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-8">
            <Link href="/" className="text-[15.5px] font-bold text-link">
              ← Volver al inicio
            </Link>
          </p>
        </div>
      </Container>
    </section>
  )
}

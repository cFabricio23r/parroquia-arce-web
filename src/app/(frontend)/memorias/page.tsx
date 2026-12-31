import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { MemoriasPlayer } from '@/components/site/memorias/MemoriasPlayer'
import { MEMORIAS } from '@/lib/memorias'
import { currentMoment, isPreview, memoriasFiles } from '@/lib/memorias-server'
import { pageMetadata } from '@/lib/seo'
import { SITE_URL } from '@/lib/site-url'

// Se decide en cada visita: abre a las 11:00 p. m. en punto, sin esperar cache.
export const dynamic = 'force-dynamic'

type Props = { searchParams: Promise<{ momento?: string | string[] }> }

const moment = async (searchParams: Props['searchParams']) => {
  const { momento } = await searchParams
  return currentMoment(new Date(), typeof momento === 'string' ? momento : undefined)
}

// Siempre `noindex`: dura una semana y salen muchos niños. Se llega por la
// portada o por el enlace compartido, no por un buscador.
export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  if ((await moment(searchParams)) === 'antes') {
    return { title: 'Página no encontrada', robots: { index: false, follow: true } }
  }
  return {
    ...pageMetadata({
      title: 'Memorias Parroquiales 2026',
      description: `El año 2026 de nuestra comunidad en un video. Disponible hasta el ${MEMORIAS.lastDay}.`,
      path: MEMORIAS.path,
    }),
    robots: { index: false, follow: true, noarchive: true, noimageindex: true },
  }
}

const shareText = `Memorias Parroquiales 2026, el año de nuestra comunidad en un video. Podés verlo hasta el ${MEMORIAS.lastDay}: ${SITE_URL}${MEMORIAS.path}`

export default async function MemoriasPage({ searchParams }: Props) {
  const now = await moment(searchParams)
  if (now === 'antes') notFound()

  if (now === 'despues') {
    return (
      <section className="py-[clamp(56px,9vw,120px)]">
        <Container>
          <div className="max-w-[640px]">
            <h1 className="text-balance font-display text-[clamp(34px,4.6vw,54px)] font-medium leading-[1.05]">
              Las Memorias Parroquiales 2026 ya no están disponibles
            </h1>
            <p className="mt-4 text-[17px] text-muted">
              El video estuvo en la web hasta el {MEMORIAS.lastDay}. Gracias por recordar este año
              con nosotros.
            </p>
            <Button href="/actividad" className="mt-6">
              Ver la actividad reciente
            </Button>
          </div>
        </Container>
      </section>
    )
  }

  const files = await memoriasFiles()
  if (!files && !isPreview()) notFound()

  return (
    <section className="bg-navy pb-[clamp(40px,6vw,80px)] text-white">
      <Container>
        <div className="pb-7 pt-8 sm:pb-9 sm:pt-[54px]">
          <p className="mb-4 text-[14.5px] text-[#c9d8ec]">
            <Link href="/" className="hover:text-white">
              Inicio
            </Link>
            <span className="mx-[9px] opacity-60">/</span>
            Memorias 2026
          </p>
          <h1 className="text-balance font-display text-[clamp(38px,5.4vw,64px)] font-medium leading-[1.03] tracking-[-.01em]">
            Memorias Parroquiales 2026
          </h1>
          <p className="mt-4 max-w-[58ch] text-[17px] leading-relaxed text-[#d2e2f4] sm:text-[19px]">
            El año de nuestra comunidad en {MEMORIAS.duration}. Podés verlo hasta el{' '}
            {MEMORIAS.lastDay}.
          </p>
        </div>
        <MemoriasPlayer
          src={files?.video ?? null}
          poster={files?.poster ?? null}
          sections={MEMORIAS.sections}
        />
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
          <a
            href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 items-center rounded-pill bg-amber px-7 text-[16px] font-bold text-navy-deep hover:bg-[#D27E16]"
          >
            Compartir por WhatsApp
          </a>
          <p className="max-w-[48ch] text-[15.5px] text-[#d2e2f4]">
            {files?.sizeMb ? `Completo gasta unos ${files.sizeMb} MB. ` : 'Es un video largo. '}
            Si usás datos, mejor miralo con wifi.
          </p>
        </div>
      </Container>
    </section>
  )
}

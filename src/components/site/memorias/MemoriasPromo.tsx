'use client'
import { useSyncExternalStore } from 'react'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { MEMORIAS } from '@/lib/memorias'

const subscribe = (onChange: () => void) => {
  const id = setInterval(onChange, 30_000)
  return () => clearInterval(id)
}

/**
 * Franja de la portada con las Memorias. El servidor la agrega recien cuando
 * abren; aca solo se quita sola al cerrar, porque la portada se guarda en cache.
 */
export function MemoriasPromo({ poster }: { poster: string | null }) {
  const closed = useSyncExternalStore(
    subscribe,
    () => Date.now() >= MEMORIAS.closesAt.getTime(),
    () => false,
  )
  if (closed) return null

  return (
    <section aria-labelledby="memorias-titulo" className="pt-[clamp(28px,4vw,44px)]">
      <Container>
        <div className="grid items-center overflow-hidden rounded-xl bg-navy text-white min-[761px]:grid-cols-[1.15fr_1fr]">
          <div
            aria-hidden="true"
            className="aspect-video h-full w-full bg-blue bg-cover bg-center"
            style={poster ? { backgroundImage: `url("${poster}")` } : undefined}
          />
          <div className="p-[clamp(22px,3.4vw,44px)]">
            <h2
              id="memorias-titulo"
              className="text-balance font-display text-[clamp(28px,3.2vw,40px)] font-medium leading-[1.08]"
            >
              Memorias Parroquiales 2026
            </h2>
            <p className="mt-3 text-[16.5px] text-[#d2e2f4]">
              El año de nuestra comunidad en un video. Podés verlo hasta el {MEMORIAS.lastDay}.
            </p>
            <Button href={MEMORIAS.path} variant="amber" className="mt-5">
              Ver el video
            </Button>
          </div>
        </div>
      </Container>
    </section>
  )
}

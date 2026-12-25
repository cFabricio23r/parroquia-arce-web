'use client'
import { useEffect, useState, useSyncExternalStore } from 'react'
import { liveStore } from '@/lib/live-store'
import { nextMassView, type MassSlot } from '@/lib/next-mass'

/**
 * La próxima misa en el templo. El servidor manda las misas de las próximas dos
 * semanas y acá se elige cuál sigue según la hora real: la portada se guarda en
 * caché y, si se eligiera en el servidor, a las 7 seguiría anunciando la de las 6.
 */
export function NextMass({
  slots,
  renderedAt,
  mapUrl,
}: {
  slots: MassSlot[]
  renderedAt: string
  mapUrl?: string | null
}) {
  const [now, setNow] = useState(() => new Date(renderedAt))
  const live = useSyncExternalStore(liveStore.subscribe, liveStore.get, liveStore.getServer)

  useEffect(() => {
    const tick = () => setNow(new Date())
    tick()
    const id = setInterval(tick, 30_000)
    return () => clearInterval(id)
  }, [])

  const next = nextMassView(slots, now)
  if (!next) return null

  const action =
    'inline-flex min-h-11 items-center rounded-pill px-5 text-[15.5px] font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'

  return (
    <section
      aria-labelledby="proxima-misa"
      className="rounded-xl border border-white/20 bg-[rgba(5,23,51,.82)] p-6 text-white max-[600px]:p-5"
    >
      <h2 id="proxima-misa" className="text-[16px] font-semibold text-[#dbe7f5]">
        Próxima misa en el templo
      </h2>
      <p className="mt-1 whitespace-nowrap font-display text-[clamp(40px,4.4vw,54px)] font-medium leading-[1.05]">
        {next.time}
      </p>
      <p className="mt-1 text-[17px] font-semibold">{next.day}</p>
      {next.title && <p className="mt-1 text-[16px] text-[#dbe7f5]">{next.title}</p>}
      {next.later.length > 0 && (
        <p className="mt-2 text-[15.5px] text-[#dbe7f5]">
          Ese día también: {new Intl.ListFormat('es', { type: 'conjunction' }).format(next.later)}
        </p>
      )}
      <div className="mt-4 flex flex-wrap gap-2 empty:hidden">
        {live && (
          <button
            type="button"
            onClick={liveStore.open}
            className={`${action} bg-amber text-navy-deep`}
          >
            Ver la transmisión en vivo
          </button>
        )}
        {mapUrl && (
          <a
            href={mapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`${action} border border-white/60 hover:bg-white/10`}
          >
            Cómo llegar
          </a>
        )}
      </div>
    </section>
  )
}

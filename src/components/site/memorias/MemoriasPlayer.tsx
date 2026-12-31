'use client'
import { useRef, useState } from 'react'
import { clock, type MemoriasSection } from '@/lib/memorias'

/**
 * El video y la lista de sus partes. No baja nada hasta que la persona toca
 * reproducir (`preload="none"`): mucha gente entra con datos del celular.
 */
export function MemoriasPlayer({
  src,
  poster,
  sections,
}: {
  src: string | null
  poster: string | null
  sections: readonly MemoriasSection[]
}) {
  const ref = useRef<HTMLVideoElement>(null)
  const [current, setCurrent] = useState(-1)
  const [failed, setFailed] = useState(!src)

  const goTo = (at: number) => {
    const video = ref.current
    if (!video) return
    if (video.readyState === 0) {
      video.addEventListener('loadedmetadata', () => (video.currentTime = at), { once: true })
    } else {
      video.currentTime = at
    }
    video.play().catch(() => {})
    video.scrollIntoView({ block: 'center' })
  }

  const retry = () => {
    setFailed(false)
    ref.current?.load()
    ref.current?.play().catch(() => {})
  }

  return (
    <div
      className={
        sections.length
          ? 'grid gap-x-10 gap-y-8 min-[961px]:grid-cols-[minmax(0,1.9fr)_minmax(280px,1fr)]'
          : 'max-w-[960px]'
      }
    >
      <div>
        <video
          ref={ref}
          controls
          playsInline
          preload="none"
          controlsList="nodownload"
          poster={poster ?? undefined}
          src={src ?? undefined}
          aria-label="Video de las Memorias Parroquiales 2026"
          className="block aspect-video w-full rounded-lg bg-navy-deep"
          onError={() => setFailed(true)}
          onTimeUpdate={(e) => {
            const t = e.currentTarget.currentTime + 0.2
            setCurrent(sections.filter((s) => s.at <= t).length - 1)
          }}
        />
        {failed && (
          <p role="alert" className="mt-4 text-[16px] text-white">
            No pudimos cargar el video. Revisá tu conexión y{' '}
            <button type="button" onClick={retry} className="min-h-11 font-bold underline">
              probá otra vez
            </button>
            .
          </p>
        )}
      </div>
      {sections.length > 0 && (
        <div>
          <h2 className="font-display text-[26px] font-medium leading-tight text-white">
            Ir a una parte
          </h2>
          <ol className="mt-3 min-[961px]:max-h-[430px] min-[961px]:overflow-y-auto">
            {sections.map((s, i) => (
              <li key={s.at} className="border-t border-white/15 first:border-t-0">
                <button
                  type="button"
                  onClick={() => goTo(s.at)}
                  aria-current={i === current ? 'true' : undefined}
                  className="flex min-h-12 w-full items-center gap-4 rounded-sm px-2 py-2 text-left text-[16px] text-white hover:bg-white/10 aria-[current]:bg-white/15 aria-[current]:font-bold"
                >
                  <span className="w-12 flex-none tabular-nums text-sky-light">{clock(s.at)}</span>
                  {s.name}
                </button>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  )
}

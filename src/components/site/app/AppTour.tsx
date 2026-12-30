import { Container } from '@/components/ui/Container'
import { Reveal } from '@/components/news/Reveal'
import { PhoneMockup } from '@/components/site/app/PhoneMockup'

// Recorrido de cuatro bloques por lo que trae la app, con capturas reales.
// Cuatro tarjetas: en escritorio en una fila, en el celular se deslizan de costado.

type TourItem = {
  label: string
  phrase: string
  details: string[]
  src: string
  alt: string
  edgeTop?: string
}

const TOUR: TourItem[] = [
  {
    label: 'Radio en vivo',
    phrase: 'La emisora de la parroquia, en vivo, desde donde estés.',
    details: ['Transmisión en vivo', 'Qué está sonando ahora', 'Play y pausa con un toque'],
    src: '/img/app/radio.jpg',
    alt: 'Pantalla Radio de la app: Radio Católica en vivo con el botón de pausa.',
    edgeTop: '#23a9c4',
  },
  {
    label: 'Rezar',
    phrase: 'Las lecturas y oraciones de cada día, en un solo lugar.',
    details: [
      'Evangelio y lecturas del día',
      'Liturgia de las Horas',
      'Santo Rosario, oraciones y pedidos de oración',
    ],
    src: '/img/app/rezar.jpg',
    alt: 'Pantalla Rezar de la app: Evangelio y lecturas, Rosario y Liturgia de las Horas.',
  },
  {
    label: 'Agenda y horarios',
    phrase: 'Misas, jornadas y actividades de la parroquia, mes a mes.',
    details: [
      'Actividades por tipo: misa, jornada, retiro…',
      'Horarios de la parroquia',
      'El próximo evento, siempre a la vista',
    ],
    src: '/img/app/agenda.jpg',
    alt: 'Pantalla Agenda de la app: actividades de octubre y el próximo evento.',
  },
  {
    label: 'Comunidad',
    phrase: 'Conocé los sectores, ermitas y grupos de la parroquia.',
    details: ['Sectores y ermitas', 'Grupos y ministerios'],
    src: '/img/app/sectores.jpg',
    alt: 'Pantalla Sectores y ermitas de la app, con fotos de las comunidades.',
  },
]

export function AppTour() {
  return (
    <section aria-labelledby="app-tour-titulo" className="bg-surface py-[clamp(48px,6vw,88px)]">
      <Container>
        <p className="text-[13.5px] font-bold uppercase tracking-[.12em] text-sky">Un recorrido</p>
        <h2
          id="app-tour-titulo"
          className="mt-2 font-display text-[clamp(28px,3.4vw,40px)] font-medium leading-[1.05]"
        >
          Qué trae la app
        </h2>

        {/* Celular: fila que se desliza de costado. Escritorio: cuatro columnas. */}
        <div className="-mx-5 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-6 sm:overflow-visible sm:px-0 sm:pb-0 lg:mt-12 lg:grid-cols-4">
          {TOUR.map((item) => (
            <Reveal
              key={item.label}
              className="w-[78vw] max-w-[320px] shrink-0 snap-center sm:w-auto sm:max-w-none"
            >
              <article className="flex h-full flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-sm">
                {/* La captura asoma desde abajo del panel: se ve la parte de arriba de la pantalla. */}
                <div
                  className="flex h-[300px] justify-center overflow-hidden px-6 pt-7"
                  style={{ background: 'linear-gradient(180deg, #eaf3fb 0%, #dff4fc 100%)' }}
                >
                  <PhoneMockup
                    src={item.src}
                    alt={item.alt}
                    edgeTop={item.edgeTop}
                    className="w-[210px] shrink-0"
                  />
                </div>
                <div className="flex-1 p-[22px]">
                  <h3 className="font-display text-[24px] font-medium leading-[1.1]">
                    {item.label}
                  </h3>
                  <p className="mt-2 text-[16px] leading-relaxed text-muted">{item.phrase}</p>
                  <ul className="mt-4 space-y-2 text-[15.5px] leading-snug">
                    {item.details.map((detail) => (
                      <li key={detail} className="flex gap-[10px]">
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="mt-[3px] h-4 w-4 shrink-0 text-ok"
                        >
                          <path d="m5 12.5 4.5 4.5L19 7.5" />
                        </svg>
                        <span>{detail}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  )
}

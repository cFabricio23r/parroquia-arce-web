'use client'
import Link from 'next/link'
import { useMemo, useRef, useSyncExternalStore } from 'react'
import { Badge, type Variant } from '@/components/ui/Badge'
import { Icon } from '@/components/ui/Icon'
import { type AgendaItem, daysOf, firstMonthOf, monthLabel, monthsOf, typesOf } from '@/lib/agenda'
import { eventTypeLabel } from '@/lib/event-types'

const typeVariant = (t: string): Variant =>
  t === 'patronal' || t === 'vigilia' || t === 'novena' ? 'amber' : 'blue'

const arrow =
  'grid h-12 w-12 flex-none place-items-center rounded-full border border-border bg-surface text-[22px] leading-none text-link hover:bg-blue-tint disabled:cursor-default disabled:opacity-35 disabled:hover:bg-surface'

// La dirección es el estado. En el servidor no hay búsqueda: la página es la misma
// para todos (ISR) y el mes del enlace se aplica al abrir.
const URL_EVENT = 'agenda:url'
const readSearch = () => window.location.search
const noSearch = () => ''
function onUrlChange(notify: () => void) {
  window.addEventListener('popstate', notify)
  window.addEventListener(URL_EVENT, notify)
  return () => {
    window.removeEventListener('popstate', notify)
    window.removeEventListener(URL_EVENT, notify)
  }
}

/**
 * La agenda, un mes a la vez. El año entero ya viene en `items`: cambiar de mes o
 * de tipo es inmediato y no vuelve a consultar. El mes y el tipo quedan en la
 * dirección (?mes=2027-03&tipo=misa) para poder compartirlos.
 */
export function AgendaBrowser({ items }: { items: AgendaItem[] }) {
  const months = useMemo(() => monthsOf(items), [items])
  const types = useMemo(() => typesOf(items), [items])
  const params = new URLSearchParams(useSyncExternalStore(onUrlChange, readSearch, noSearch))
  // Un mes o un tipo que ya no existe se ignora: el enlace viejo abre la agenda normal.
  const type = types.find((t) => t.value === params.get('tipo'))?.value ?? ''
  // Un enlace con filtro y sin mes (el de «Jóvenes») abre el primer mes que tiene algo.
  const month =
    months.find((m) => m === params.get('mes')) ??
    (type ? firstMonthOf(items, type) : undefined) ??
    months[0] ??
    ''
  const top = useRef<HTMLDivElement>(null)

  function show(nextMonth: string, nextType: string) {
    const search = new URLSearchParams()
    // Con filtro el mes va siempre: sin él, el enlace saltaría al primer mes con algo.
    if (nextMonth !== months[0] || nextType) search.set('mes', nextMonth)
    if (nextType) search.set('tipo', nextType)
    const query = search.toString()
    window.history.replaceState(
      window.history.state,
      '',
      `${window.location.pathname}${query ? `?${query}` : ''}`,
    )
    window.dispatchEvent(new Event(URL_EVENT))
  }

  const index = months.indexOf(month)
  const previous = months[index - 1]
  const next = months[index + 1]
  const days = daysOf(items, month, type)
  const count = days.reduce((sum, d) => sum + d.items.length, 0)

  return (
    <div ref={top} className="scroll-mt-28">
      <div className="flex items-center justify-between gap-3 sm:justify-start">
        <button
          type="button"
          className={arrow}
          disabled={!previous}
          aria-label={previous ? `Mes anterior: ${monthLabel(previous)}` : 'Mes anterior'}
          onClick={() => previous && show(previous, type)}
        >
          <span aria-hidden="true">‹</span>
        </button>
        <div className="relative min-w-0 flex-1 sm:w-[300px] sm:flex-none">
          <select
            aria-label="Elegir el mes"
            value={month}
            onChange={(e) => show(e.target.value, type)}
            className="h-12 w-full cursor-pointer appearance-none rounded-pill border border-border bg-surface px-8 text-center font-display text-[18px] sm:px-10 sm:text-[21px] font-semibold text-link [text-align-last:center] hover:bg-blue-tint"
          >
            {months.map((m) => (
              <option key={m} value={m}>
                {monthLabel(m)}
              </option>
            ))}
          </select>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-4 top-1/2 sm:right-5 h-[9px] w-[9px] -translate-y-[70%] rotate-45 border-b-2 border-r-2 border-blue"
          />
        </div>
        <button
          type="button"
          className={arrow}
          disabled={!next}
          aria-label={next ? `Mes siguiente: ${monthLabel(next)}` : 'Mes siguiente'}
          onClick={() => next && show(next, type)}
        >
          <span aria-hidden="true">›</span>
        </button>
      </div>

      {types.length > 1 && (
        <div
          role="group"
          aria-label="Filtrar por tipo de actividad"
          className="-mx-5 mt-4 flex gap-2 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0"
        >
          {[{ value: '', label: 'Todas' }, ...types].map((t) => (
            <button
              key={t.value}
              type="button"
              aria-pressed={type === t.value}
              onClick={() => show(month, t.value)}
              className={`min-h-11 flex-none rounded-pill border px-4 py-2 text-[15px] font-semibold ${
                type === t.value
                  ? 'border-blue bg-blue text-white'
                  : 'border-border bg-surface text-link hover:bg-blue-tint'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      )}

      <p aria-live="polite" className="mt-4 text-[15px] text-muted">
        {count === 0
          ? `No hay actividades de este tipo en ${monthLabel(month).toLowerCase()}.`
          : `${count} ${count === 1 ? 'actividad' : 'actividades'} en ${monthLabel(month).toLowerCase()}`}
      </p>

      <ol className="mt-4 flex flex-col gap-[14px]">
        {days.map((d) => (
          <li
            key={d.day}
            className="grid grid-cols-[auto_1fr] gap-x-4 rounded-lg border border-border bg-surface p-4 sm:gap-x-6 sm:px-[26px] sm:py-5"
          >
            <h3 className="flex h-[72px] w-[72px] flex-none flex-col items-center justify-center gap-1 rounded-md bg-blue-tint text-link">
              <span className="font-display text-[28px] font-semibold leading-none">
                {d.number}
              </span>
              <span className="text-[12.5px] font-bold capitalize leading-none">{d.weekday}</span>
            </h3>
            <ul className="min-w-0 divide-y divide-border">
              {d.items.map((e) => (
                <li key={e.id} className="py-3 first:pt-0 last:pb-0">
                  <Link
                    href={`/eventos/${e.slug}`}
                    prefetch={false}
                    className="group flex min-h-11 items-center justify-between gap-4"
                  >
                    <span className="min-w-0">
                      <span className="block font-display text-[20px] font-semibold leading-[1.15] group-hover:text-link">
                        {e.title}
                      </span>
                      <span className="mt-1 block text-[15.5px] text-muted">
                        <strong className="font-bold text-link">{e.time}</strong>
                        {e.place && ` · ${e.place}`}
                      </span>
                    </span>
                    {e.type && (
                      <Badge variant={typeVariant(e.type)} className="flex-none max-[600px]:hidden">
                        {eventTypeLabel(e.type)}
                      </Badge>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>

      {next && (
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={() => {
              show(next, type)
              top.current?.scrollIntoView({ block: 'start' })
            }}
            className="inline-flex min-h-12 items-center gap-2 rounded-pill bg-blue px-6 font-bold text-white hover:bg-blue-700"
          >
            <Icon name="calendar" className="h-[18px] w-[18px]" />
            Ver {monthLabel(next).toLowerCase()}
          </button>
        </div>
      )}
    </div>
  )
}

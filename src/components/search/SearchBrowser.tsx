'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { groupResults, MIN_QUERY, search, SEARCH_KINDS, type SearchItem } from '@/lib/search'

/** Cuántos se muestran por grupo antes de «Ver todos». */
const FIRST = 6

/**
 * El buscador. Todo el índice ya viene en `items`: buscar es inmediato y no
 * consulta al servidor. Lo escrito queda en la dirección (?q=) para compartirlo.
 */
export function SearchBrowser({ items }: { items: SearchItem[] }) {
  const [query, setQuery] = useState('')
  const [expanded, setExpanded] = useState<string[]>([])

  // El enlace puede traer la búsqueda (?q=). Se lee al abrir: la página es la
  // misma para todos y el servidor no la conoce.
  useEffect(() => {
    const initial = new URLSearchParams(window.location.search).get('q')
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (initial) setQuery(initial)
  }, [])

  function update(value: string) {
    setQuery(value)
    setExpanded([])
    const q = value.trim()
    window.history.replaceState(
      window.history.state,
      '',
      `${window.location.pathname}${q ? `?q=${encodeURIComponent(q)}` : ''}`,
    )
  }

  const results = useMemo(() => search(items, query), [items, query])
  const groups = groupResults(results)
  const typed = query.trim().length >= MIN_QUERY

  return (
    <div>
      <form role="search" onSubmit={(e) => e.preventDefault()}>
        <label htmlFor="buscar" className="sr-only">
          Buscar en el sitio
        </label>
        <div className="relative">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            className="pointer-events-none absolute left-5 top-1/2 h-[22px] w-[22px] -translate-y-1/2 text-muted"
          >
            <circle cx="11" cy="11" r="6.5" />
            <path d="m16 16 4 4" />
          </svg>
          <input
            id="buscar"
            type="search"
            // La página existe para escribir: el cursor va directo al campo.
            autoFocus
            enterKeyHint="search"
            autoComplete="off"
            value={query}
            onChange={(e) => update(e.target.value)}
            placeholder="Un grupo, un sector, una actividad…"
            className="h-[58px] w-full rounded-pill border-[1.5px] border-border bg-surface pl-[54px] pr-5 text-[17px] text-text placeholder:text-muted focus:border-blue"
          />
        </div>
      </form>

      <p aria-live="polite" className="mt-4 text-[15px] text-muted">
        {!typed
          ? 'Escribí al menos dos letras.'
          : results.length === 0
            ? `No encontramos nada con «${query.trim()}». Probá con otra palabra.`
            : `${results.length} ${results.length === 1 ? 'resultado' : 'resultados'}`}
      </p>

      {groups.map((group) => {
        const all = expanded.includes(group.kind)
        const shown = all ? group.items : group.items.slice(0, FIRST)
        return (
          <section key={group.kind} className="mt-8" aria-labelledby={`r-${group.kind}`}>
            <h2 id={`r-${group.kind}`} className="font-display text-[22px] font-medium">
              {SEARCH_KINDS[group.kind]}{' '}
              <span className="text-[15px] font-normal text-muted">({group.items.length})</span>
            </h2>
            <ul className="mt-3 divide-y divide-border rounded-lg border border-border bg-surface">
              {shown.map((item) => (
                <li key={`${item.kind}-${item.href}`}>
                  <Link
                    href={item.href}
                    prefetch={false}
                    className="group block px-5 py-4 hover:bg-bg-soft"
                  >
                    <span className="block font-display text-[19px] font-semibold leading-[1.2] group-hover:text-link">
                      {item.title}
                    </span>
                    {item.detail && (
                      <span className="mt-1 line-clamp-2 block text-[15px] text-muted">
                        {item.detail}
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
            {!all && group.items.length > FIRST && (
              <button
                type="button"
                onClick={() => setExpanded((list) => [...list, group.kind])}
                className="mt-3 inline-flex min-h-11 items-center rounded-pill border border-border bg-surface px-5 text-[15px] font-bold text-link hover:bg-blue-tint"
              >
                Ver los {group.items.length}
              </button>
            )}
          </section>
        )
      })}
    </div>
  )
}

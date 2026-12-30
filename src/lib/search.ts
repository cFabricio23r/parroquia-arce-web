/** Una cosa que se puede encontrar en el sitio. Viaja entera al navegador. */
export type SearchItem = {
  kind: SearchKind
  title: string
  /** Línea de apoyo: fecha y lugar, ermita, resumen. */
  detail: string
  href: string
}

export const SEARCH_KINDS = {
  pagina: 'Páginas',
  sector: 'Sectores y ermitas',
  grupo: 'Grupos y ministerios',
  actividad: 'Actividades',
  noticia: 'Noticias y formación',
} as const
export type SearchKind = keyof typeof SEARCH_KINDS

/** Sin tildes ni mayúsculas: «oracion» encuentra «Oración». */
export const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()

/** Lo mínimo para buscar: menos de dos letras trae medio sitio. */
export const MIN_QUERY = 2

/**
 * Resultados de una búsqueda: todas las palabras tienen que estar, en el título
 * o en la línea de apoyo. Primero lo que coincide en el título, y se respeta el
 * orden original dentro de cada grupo (las actividades ya vienen por fecha).
 */
export function search(items: SearchItem[], query: string): SearchItem[] {
  const words = normalize(query).split(/\s+/).filter(Boolean)
  if (words.join('').length < MIN_QUERY) return []
  const scored: { item: SearchItem; score: number; index: number }[] = []
  items.forEach((item, index) => {
    const title = normalize(item.title)
    const all = `${title} ${normalize(item.detail)}`
    if (!words.every((w) => all.includes(w))) return
    const inTitle = words.every((w) => title.includes(w))
    scored.push({ item, index, score: title.startsWith(words[0]) && inTitle ? 0 : inTitle ? 1 : 2 })
  })
  return scored.sort((a, b) => a.score - b.score || a.index - b.index).map((s) => s.item)
}

/** Agrupa por tipo, en el orden de SEARCH_KINDS. */
export function groupResults(results: SearchItem[]): { kind: SearchKind; items: SearchItem[] }[] {
  return (Object.keys(SEARCH_KINDS) as SearchKind[])
    .map((kind) => ({ kind, items: results.filter((r) => r.kind === kind) }))
    .filter((g) => g.items.length > 0)
}

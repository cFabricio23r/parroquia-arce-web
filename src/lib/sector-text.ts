/** "Sector 2, Barrio La Esperanza" -> "Barrio La Esperanza", cuando el número ya se ve al lado. */
export const sectorPlace = (name: string): string =>
  name.replace(/^sector\s*#?\s*\d+\s*[,:.-]\s*/i, '').trim() || name

/**
 * El resumen sin el nombre repetido adelante: "Sector 2, Barrio La Esperanza.
 * Patrono: ..." -> "Patrono: ...". Devuelve '' si el resumen era solo el nombre.
 */
export function sectorSummary(name: string, summary?: string | null): string {
  const text = (summary ?? '').trim()
  return text.toLowerCase().startsWith(name.trim().toLowerCase())
    ? text.slice(name.trim().length).replace(/^[\s.,:;-]+/, '')
    : text
}

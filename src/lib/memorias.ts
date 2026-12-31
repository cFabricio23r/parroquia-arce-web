/**
 * Memorias Parroquiales 2026: el video del año, en la web solo unos dias.
 *
 * La fecha manda, no un despliegue: el codigo se publica antes y la web lo
 * muestra y lo quita sola. Antes de `opensAt` la pagina responde 404 como
 * cualquier direccion que no existe, y no hay rastro en la portada, el menu ni
 * el mapa del sitio.
 *
 * Los tiempos de `sections` son los del video subido. Si cambia el video, cambian.
 */
export const MEMORIAS = {
  path: '/memorias',
  // Jueves 31 de diciembre de 2026, 9:00 p. m. en El Salvador.
  opensAt: new Date('2026-12-31T21:00:00-06:00'),
  // Hasta que termina el miercoles 6 de enero de 2027.
  closesAt: new Date('2027-01-07T00:00:00-06:00'),
  lastDay: 'miércoles 6 de enero',
  // Bucket PRIVADO: sin enlace firmado, Storage no entrega nada.
  bucket: 'memorias',
  // Los nombres con que salen de la computadora, del mas liviano al mas pesado.
  // Se usa el primero que este subido.
  videos: [
    'memorias-parroquiales-2026-liviano.mp4',
    'memorias-parroquiales-2026-celular.mp4',
    'memorias-parroquiales-2026.mp4',
  ],
  poster: 'memorias-parroquiales-2026.jpg',
  duration: 'casi una hora',
  // Vacia mientras no esten los tiempos de la version final: sin lista es mejor
  // que con saltos a la parte equivocada.
  sections: [] as MemoriasSection[],
}

export type MemoriasMoment = 'antes' | 'abierto' | 'despues'
export type MemoriasSection = { at: number; name: string }

export function memoriasMoment(now: Date): MemoriasMoment {
  if (now < MEMORIAS.opensAt) return 'antes'
  return now < MEMORIAS.closesAt ? 'abierto' : 'despues'
}

/** 2206 -> "36:46". */
export function clock(seconds: number): string {
  const s = Math.floor(seconds)
  const h = Math.floor(s / 3600)
  const mm = Math.floor((s % 3600) / 60)
  const ss = String(s % 60).padStart(2, '0')
  return h > 0 ? `${h}:${String(mm).padStart(2, '0')}:${ss}` : `${mm}:${ss}`
}

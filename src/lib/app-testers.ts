/**
 * Prueba cerrada de la app en Google Play. Mientras la app no esté abierta a
 * todos, la gente se anota sola: se une al grupo de Google y acepta la prueba.
 * Son datos fijos y de corta vida (la prueba dura unas semanas): por eso viven
 * en el código y no en el panel.
 */

/** Grupo de Google de verificadores. Vacío = la sección no sale en el sitio real. */
export const TESTER_GROUP_URL: string =
  'https://groups.google.com/g/prueba-app-parroquia-ciudad-arce'

export const TESTING_URL = 'https://play.google.com/apps/testing/org.parroquiaarce.app'
export const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=org.parroquiaarce.app'

/** Ancla de la sección con los pasos: el botón de arriba lleva ahí. */
export const TESTERS_ANCHOR = 'probar'

/** Días seguidos que Google pide de prueba antes de abrir la app a todos. */
export const TESTING_DAYS = 14

/**
 * La sección sale cuando ya hay grupo. En las vistas previas sale siempre, con
 * el primer paso sin enlace, para poder revisarla antes.
 */
export function showTesters(env = process.env.VERCEL_ENV): boolean {
  return TESTER_GROUP_URL !== '' || (env !== undefined && env !== 'production')
}

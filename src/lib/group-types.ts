import type { Variant } from '@/components/ui/Badge'
import type { IconName } from '@/components/ui/Icon'

/**
 * Tipos de grupo: unica fuente de verdad para la tarjeta y los listados.
 *
 * Antes esto vivia duplicado en `grupos/page.tsx` (como `typeMeta`) y en la home
 * (como `groupTypeMeta`). Dos copias de lo mismo derivan: si alguien agrega un
 * tipo en la coleccion, se acuerda de una y se olvida de la otra.
 *
 * Los VALORES son los de la coleccion `groups` y no se tocan: ya hay grupos
 * guardados con ellos en la base.
 */
const GROUP_TYPE_META: Record<string, { label: string; variant: Variant; icon: IconName }> = {
  pastoral: { label: 'Pastoral', variant: 'blue', icon: 'cross' },
  ministerio: { label: 'Ministerio', variant: 'sky', icon: 'heart' },
  comunidad: { label: 'Comunidad', variant: 'sky', icon: 'users' },
  servicio: { label: 'Servicio', variant: 'amber', icon: 'heart' },
  formacion: { label: 'Formación', variant: 'blue', icon: 'book' },
}

/**
 * Etiqueta y variante del badge. Devuelve `null` si el grupo no tiene tipo o si
 * el tipo no esta mapeado — el que llama decide no renderizar el badge.
 */
export const groupTypeMeta = (value?: string | null) =>
  value && value in GROUP_TYPE_META ? GROUP_TYPE_META[value] : null

/**
 * Dibujo para un grupo sin logo. La mayoria de los grupos sin logo tampoco tiene
 * tipo cargado, asi que se mira el nombre; ante la duda, "personas".
 */
const ICON_BY_NAME: [RegExp, IconName][] = [
  [/alabanza|coro|m[uú]sica/i, 'music'],
  [/familia|conyugal|matrimoni|social|misericordia/i, 'heart'],
  [/escuela|formaci[oó]n|catequesis|vocacional/i, 'book'],
  [/comunicaci[oó]n/i, 'chat'],
  [/ambiente/i, 'leaf'],
  [/adorador|sant[ií]simo|entierro|orden|liturgia|evangelizaci[oó]n|ap[oó]stol/i, 'cross'],
]
export const groupIcon = (name: string, type?: string | null): IconName =>
  ICON_BY_NAME.find(([pattern]) => pattern.test(name))?.[1] ?? groupTypeMeta(type)?.icon ?? 'users'

import type { GlobalAfterChangeHook } from 'payload'
import { revalidatePath } from 'next/cache'

/** Lo guardado en «Jóvenes» se ve enseguida en `/jovenes`. */
export const revalidateYouth: GlobalAfterChangeHook = ({ doc, req }) => {
  // Las herramientas fuera de Next pueden omitir la invalidación explícitamente.
  if (!req.context.disableRevalidate) revalidatePath('/jovenes')
  return doc
}

import { getPayload } from 'payload'
import config from '@/payload.config'

/**
 * El WhatsApp de la Pastoral Juvenil y los grupos que el panel «Jóvenes» marca
 * como suyos. Sin panel o sin número devuelve vacío: los botones no se muestran.
 */
export async function getYouthContact(): Promise<{ whatsapp: string | null; groupIds: number[] }> {
  try {
    const payload = await getPayload({ config: await config })
    const youth = await payload.findGlobal({ slug: 'youth', depth: 0, overrideAccess: false })
    return {
      whatsapp: youth.whatsapp?.trim() || null,
      groupIds: (youth.groups ?? []).map((g) => (typeof g === 'number' ? g : g.id)),
    }
  } catch {
    return { whatsapp: null, groupIds: [] }
  }
}

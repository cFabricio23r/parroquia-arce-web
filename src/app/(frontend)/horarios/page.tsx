import type { Metadata } from 'next'
import { cache } from 'react'
import { getPayload } from 'payload'
import config from '@/payload.config'
import { PageHero } from '@/components/site/PageHero'
import { ScheduleSections } from '@/components/site/ScheduleSections'
import { deriveSchedule } from '@/lib/parish-schedule'
import { pageMetadata } from '@/lib/seo'

const getContact = cache(async () => {
  const payload = await getPayload({ config: await config })
  return payload.findGlobal({ slug: 'contact' })
})

// "misa en Ciudad Arce" es lo que la gente busca: va en el titulo, en el H1 y,
// con los horarios cargados en /admin, en la descripcion que muestra Google.
export async function generateMetadata(): Promise<Metadata> {
  const contact = await getContact()
  const misas = (contact.massSchedule ?? [])
    .filter((row) => row.kind === 'misa' && row.label && row.time)
    .map((row) => `${row.label} ${row.time}`)
  const description = misas.length
    ? `Horarios de misa en la Parroquia Inmaculada Concepción de María, Ciudad Arce: ${misas.join('; ')}. Confesiones, adoración y oficina parroquial.`
    : 'Horarios de misa, confesiones y adoración en la Parroquia Inmaculada Concepción de María, Ciudad Arce, La Libertad.'
  return pageMetadata({ title: 'Horarios de misa en Ciudad Arce', description, path: '/horarios' })
}

// Se regenera cada minuto: un cambio en /admin se ve en menos de un minuto sin
// nuevo deploy, y mientras tanto la pagina sale de cache (antes se armaba en
// cada visita, sin cache, y tardaba mas en cargar).
export const revalidate = 60

/**
 * Todo sale del global `contact`, editable desde /admin. Este archivo solo lee y
 * delega: el render vive en `ScheduleSections`, que es puro y testeable.
 */
export default async function HorariosPage() {
  const contact = await getContact()

  const officeHours = (contact.officeHours ?? [])
    .filter((h) => h.label || h.hours)
    .map((h) => [h.label ?? '', h.hours ?? ''] as const)

  return (
    <>
      <PageHero
        crumbs={[{ label: 'Inicio', href: '/' }, { label: 'Horarios y sacramentos' }]}
        title="Horarios de misa"
        emphasis="en Ciudad Arce"
        lead="Misas, confesiones y adoración al Santísimo en la Parroquia Inmaculada Concepción de María de Ciudad Arce, La Libertad, con el horario de la oficina parroquial y cómo llegar al templo."
      />
      <ScheduleSections
        schedule={deriveSchedule(contact)}
        officeHours={officeHours}
        mapUrl={contact.mapUrl}
      />
    </>
  )
}

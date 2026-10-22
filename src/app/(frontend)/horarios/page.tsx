import type { Metadata } from 'next'
import { getPayload } from 'payload'
import config from '@/payload.config'
import { PageHero } from '@/components/site/PageHero'
import { ScheduleSections } from '@/components/site/ScheduleSections'
import { deriveSchedule } from '@/lib/parish-schedule'

export const metadata: Metadata = { title: 'Horarios y sacramentos' }

// Consultar el CMS en cada visita: los horarios cambian sin un nuevo deploy.
export const dynamic = 'force-dynamic'

/**
 * Todo sale del global `contact`, editable desde /admin. Este archivo solo lee y
 * delega: el render vive en `ScheduleSections`, que es puro y testeable.
 */
export default async function HorariosPage() {
  const payload = await getPayload({ config: await config })
  const contact = await payload.findGlobal({ slug: 'contact' })

  const officeHours = (contact.officeHours ?? [])
    .filter((h) => h.label || h.hours)
    .map((h) => [h.label ?? '', h.hours ?? ''] as const)

  return (
    <>
      <PageHero
        crumbs={[{ label: 'Inicio', href: '/' }, { label: 'Horarios y sacramentos' }]}
        title="Horarios y"
        emphasis="sacramentos"
        lead="La Eucaristía y los sacramentos alimentan nuestra vida cristiana. Consultá los horarios de las celebraciones y la información para prepararte."
      />
      <ScheduleSections
        schedule={deriveSchedule(contact)}
        officeHours={officeHours}
        mapUrl={contact.mapUrl}
      />
    </>
  )
}

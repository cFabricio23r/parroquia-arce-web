import type { Metadata } from 'next'
import { pageMetadata } from '@/lib/seo'
import { getActivityPage } from '@/lib/activity-server'
import { ActivityView } from '@/components/site/activity/ActivityView'
import { getPayload } from 'payload'
import config from '@/payload.config'
import { activeNotice } from '@/lib/activity-notice'

export const revalidate = 60

export const metadata: Metadata = pageMetadata({
  title: 'Actividad parroquial',
  description:
    'Celebraciones, encuentros y publicaciones recientes de la comunidad de la Parroquia Inmaculada Concepción de María en Ciudad Arce.',
  path: '/actividad',
})

export default async function ActivityPage() {
  const [initial, activity] = await Promise.all([
    getActivityPage(),
    getPayload({ config })
      .then((payload) => payload.findGlobal({ slug: 'activity', depth: 0, overrideAccess: false }))
      .catch(() => null),
  ])
  return (
    <ActivityView
      initial={initial}
      notice={activeNotice(activity?.notice)}
      showFilters={activity?.showFilters === true}
    />
  )
}

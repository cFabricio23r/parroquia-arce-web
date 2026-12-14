import type { Metadata } from 'next'
import { pageMetadata } from '@/lib/seo'
import { PageHero } from '@/components/site/PageHero'
import { ClergyProfiles } from '@/components/community/ClergyProfiles'
import { getClergyProfiles } from '@/lib/get-clergy'

export const metadata: Metadata = pageMetadata({
  title: 'Nuestros sacerdotes',
  description:
    'Los sacerdotes de la Parroquia Inmaculada Concepción de María en Ciudad Arce, que acompañan los sacramentos y la vida pastoral de la comunidad.',
  path: '/sacerdotes',
})
export const dynamic = 'force-dynamic'

export default async function SacerdotesPage() {
  const profiles = await getClergyProfiles()
  return (
    <>
      <PageHero
        crumbs={[{ label: 'Inicio', href: '/' }, { label: 'Nuestros sacerdotes' }]}
        title="Nuestros"
        emphasis="sacerdotes"
        lead="Conocé a los sacerdotes que acompañan a nuestra comunidad en la celebración de los sacramentos, el anuncio del Evangelio y la vida pastoral."
      />
      <ClergyProfiles profiles={profiles} />
    </>
  )
}

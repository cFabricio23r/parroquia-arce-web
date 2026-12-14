import type { Metadata } from 'next'
import { pageMetadata } from '@/lib/seo'
import { getPayload } from 'payload'
import config from '@/payload.config'
import { Container } from '@/components/ui/Container'
import { PageHero } from '@/components/site/PageHero'
import { Reveal } from '@/components/news/Reveal'
import { GroupCard } from '@/components/community/GroupCard'

export const metadata: Metadata = pageMetadata({
  title: 'Grupos y ministerios',
  description:
    'Grupos, movimientos, comisiones y ministerios de la Parroquia Inmaculada Concepción de María en Ciudad Arce: encontrá dónde participar en la vida parroquial.',
  path: '/grupos',
})
export const revalidate = 300

export default async function GruposPage() {
  const payload = await getPayload({ config: await config })
  const { docs } = await payload.find({
    collection: 'groups',
    where: { status: { equals: 'published' } },
    sort: 'name',
    limit: 50,
  })

  return (
    <>
      <PageHero
        crumbs={[{ label: 'Inicio', href: '/' }, { label: 'Grupos y ministerios' }]}
        title="Grupos y"
        emphasis="ministerios"
        lead="Espacios para conocer más a Jesús, crecer en la fe y poner nuestros dones al servicio de los demás. Encontrá dónde participar en la vida parroquial."
      />

      <section className="py-[clamp(36px,6vw,72px)]">
        <Container>
          {docs.length === 0 ? (
            <p className="text-muted">
              Aún no hay grupos publicados. El equipo parroquial los carga desde el panel.
            </p>
          ) : (
            <div className="grid grid-cols-3 gap-[22px] max-[980px]:grid-cols-2 max-[600px]:grid-cols-1">
              {docs.map((g) => (
                <Reveal key={g.id}>
                  <GroupCard group={g} />
                </Reveal>
              ))}
            </div>
          )}
        </Container>
      </section>
    </>
  )
}

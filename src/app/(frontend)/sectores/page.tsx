import { sectorPlace, sectorSummary } from '@/lib/sector-text'
import type { Metadata } from 'next'
import { pageMetadata } from '@/lib/seo'
import Link from 'next/link'
import { getPayload } from 'payload'
import config from '@/payload.config'
import { Container } from '@/components/ui/Container'
import { PageHero } from '@/components/site/PageHero'
import { MediaImage } from '@/components/news/MediaImage'
import { Reveal } from '@/components/news/Reveal'
import { Icon } from '@/components/ui/Icon'
import { MapLink } from '@/components/community/MapLink'

export const metadata: Metadata = pageMetadata({
  title: 'Sectores y ermitas',
  description:
    'Los sectores y ermitas de la Parroquia Inmaculada Concepción de María en Ciudad Arce, La Libertad: patronos, apóstoles, grupos y fiestas de cada comunidad.',
  path: '/sectores',
})
export const revalidate = 300

export default async function SectoresPage() {
  const payload = await getPayload({ config: await config })
  const { docs } = await payload.find({
    collection: 'sectors',
    where: { status: { equals: 'published' } },
    sort: 'number',
    limit: 50,
  })

  return (
    <>
      <PageHero
        crumbs={[{ label: 'Inicio', href: '/' }, { label: 'Sectores y ermitas' }]}
        title="Sectores y"
        emphasis="ermitas"
        lead="Vivimos la fe católica en las comunidades de nuestra parroquia. Encontrá tu sector y conocé sus ermitas, celebraciones y espacios de encuentro."
      />

      <section className="py-[clamp(36px,6vw,72px)]">
        <Container>
          {docs.length === 0 ? (
            <p className="text-muted">
              Aún no hay sectores publicados. El equipo parroquial los carga desde el panel.
            </p>
          ) : (
            <div className="grid grid-cols-3 gap-[22px] max-[980px]:grid-cols-2 max-[600px]:grid-cols-1">
              {docs.map((s) => (
                <Reveal key={s.id}>
                  <Link
                    href={`/sectores/${s.slug}`}
                    className="card-hover group flex h-full flex-col overflow-hidden rounded-lg border border-border bg-surface"
                  >
                    <div
                      className={
                        typeof s.cover === 'object' && s.cover?.url
                          ? 'relative h-[170px]'
                          : 'relative px-6 pt-5'
                      }
                    >
                      {typeof s.cover === 'object' && s.cover?.url && (
                        <MediaImage cover={s.cover} sizes="(max-width: 768px) 100vw, 400px" />
                      )}
                      {s.number != null && (
                        <span
                          className={`${typeof s.cover === 'object' && s.cover?.url ? 'absolute left-[14px] top-[14px]' : 'inline-flex'} rounded-pill bg-white/[.92] px-[13px] py-[5px] font-display text-[15px] font-semibold text-link`}
                        >
                          Sector {s.number}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col p-6">
                      <h3 className="font-display text-[23px] font-semibold leading-[1.05]">
                        {s.number != null ? sectorPlace(s.name) : s.name}
                      </h3>
                      {/* `linkless`: la tarjeta entera YA es un <Link>, y una <a>
                          dentro de otra <a> es HTML invalido. Acá va solo el texto;
                          el botón del mapa vive en el detalle. */}
                      <MapLink
                        location={s.location}
                        linkless
                        className="mt-[7px] text-[14.5px] text-muted"
                      />
                      {sectorSummary(s.name, s.summary) && (
                        <p className="mt-3 text-[15px] leading-[1.5] text-muted">
                          {sectorSummary(s.name, s.summary)}
                        </p>
                      )}
                      <div className="mt-auto pt-[18px]">
                        {s.chapelName && (
                          <p className="mb-[10px] text-[14px] font-bold text-link">
                            {s.chapelName}
                          </p>
                        )}
                        <span className="inline-flex items-center gap-1.5 text-[15.5px] font-bold text-link">
                          Conocer más
                          <Icon
                            name="arrow"
                            className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-[3px]"
                          />
                        </span>
                      </div>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          )}
        </Container>
      </section>
    </>
  )
}

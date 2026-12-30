import type { Metadata } from 'next'
import { pageMetadata } from '@/lib/seo'
import { Container } from '@/components/ui/Container'
import { PageHero } from '@/components/site/PageHero'

// Politica de privacidad de la app. Google Play enlaza a esta direccion: si la
// ruta cambia hay que cambiarla tambien en Play Console.
export const metadata: Metadata = pageMetadata({
  title: 'Política de privacidad de la app',
  description:
    'Qué datos recibe la app de la Parroquia Inmaculada Concepción de María de Ciudad Arce, para qué se usan y cómo pedir que se borren.',
  path: '/privacidad',
})

const PRIVACY_EMAIL = 'fabricio.23@live.com'
const H2 = 'mb-3 mt-10 font-display text-[26px] font-medium text-heading-2 first:mt-0'

export default function PrivacidadPage() {
  return (
    <>
      <PageHero
        crumbs={[{ label: 'Inicio', href: '/' }, { label: 'Privacidad' }]}
        title="Política de"
        emphasis="privacidad"
        lead="Qué datos recibe la app «Parroquia Ciudad Arce», para qué se usan y cómo pedir que se borren."
      />
      <section className="py-[clamp(36px,6vw,72px)]">
        <Container>
          <div className="max-w-[68ch] leading-relaxed text-muted [&_strong]:text-ink">
            <h2 className={H2}>Quiénes somos</h2>
            <p>
              La app «Parroquia Ciudad Arce» es de la Parroquia Inmaculada Concepción de María, de
              Ciudad Arce, El Salvador.
            </p>

            <h2 className={H2}>Qué datos recibe la parroquia</h2>
            <ul className="grid list-disc gap-3 pl-5">
              <li>
                <strong>Código del dispositivo, sistema, versión de la app y fecha de uso.</strong>{' '}
                Sirven para contar cuántos teléfonos usan la app. El código se calcula a partir del
                identificador del teléfono; no enviamos el identificador original.
              </li>
              <li>
                <strong>Nombre y apellido, solo si los escribís.</strong> Se guardan junto a ese
                código para personalizar la app. Podés cambiarlos o borrarlos en Comunidad, Mi
                perfil.
              </li>
              <li>
                <strong>Peticiones de oración, solo si las enviás.</strong> Recibimos el mensaje, el
                tipo de intención, si autorizás mencionarla en público y, si los escribís, tu nombre
                y contacto.
              </li>
            </ul>

            <h2 className={H2}>Quién los ve</h2>
            <p>
              Solo los administradores de la parroquia. No vendemos los datos ni los usamos para
              publicidad. Se guardan en los servicios de internet que alojan el sitio de la
              parroquia, y viajan cifrados.
            </p>

            <h2 className={H2}>Qué queda solo en tu teléfono</h2>
            <p>Tus preferencias y tus recordatorios.</p>

            <h2 className={H2}>Otros sitios</h2>
            <p>
              Al abrir Facebook, YouTube o Maps desde la app, se aplican las políticas de esos
              servicios.
            </p>

            <h2 className={H2}>Cómo borrar tus datos</h2>
            <p>
              Escribinos a{' '}
              <a
                href={`mailto:${PRIVACY_EMAIL}`}
                className="font-semibold text-link underline underline-offset-4"
              >
                {PRIVACY_EMAIL}
              </a>{' '}
              y pedí que borremos tu registro o tus peticiones.
            </p>

            <p className="mt-10 text-sm">Última actualización: 30 de diciembre de 2026.</p>
          </div>
        </Container>
      </section>
    </>
  )
}

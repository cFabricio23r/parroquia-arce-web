import type { Metadata } from 'next'
import localFont from 'next/font/local'
import Script from 'next/script'
import React, { cache } from 'react'
import { getPayload } from 'payload'
import config from '@/payload.config'
import { Header } from '@/components/site/Header'
import { Footer } from '@/components/site/Footer'
import { RadioProvider } from '@/components/site/radio/RadioProvider'
import { LiveWidget } from '@/components/site/social/LiveWidget'
import { deriveSchedule } from '@/lib/parish-schedule'
import { SITE_DESCRIPTION, SITE_URL } from '@/lib/site-url'
import { optimizedUrl } from '@/lib/image'
import { deriveAppDownload } from '@/lib/app-download'
import { getReflections } from '@/lib/reflections'
import './globals.css'

// Las letras van en el repo (src/fonts, licencia OFL): son los mismos archivos de
// Google Fonts. Descargarlas al construir hacia fallar la publicacion.
const display = localFont({
  src: [
    { path: '../../fonts/newsreader-latin.woff2', weight: '400 600', style: 'normal' },
    { path: '../../fonts/newsreader-italic-latin.woff2', weight: '400 600', style: 'italic' },
  ],
  variable: '--font-newsreader',
  display: 'swap',
  adjustFontFallback: 'Times New Roman',
})

const sans = localFont({
  src: [{ path: '../../fonts/hanken-grotesk-latin.woff2', weight: '400 800', style: 'normal' }],
  variable: '--font-hanken',
  display: 'swap',
  adjustFontFallback: 'Arial',
})

// Lee el global Settings una sola vez por request (cache() dedupe entre
// generateMetadata y el layout).
const getSettings = cache(async () => {
  const payload = await getPayload({ config: await config })
  return payload.findGlobal({ slug: 'settings' })
})

// Deriva la marca del global: el isotipo va al Header/Footer; el favicon cae en
// cadena favicon subido -> isotipo subido -> icon.svg estatico (si no devolvemos
// icons en la metadata, Next usa la convencion de archivo).
function brandFromSettings(settings: Awaited<ReturnType<typeof getSettings>>) {
  const iso = settings.marca?.isotipo
  const fav = settings.marca?.favicon
  const isotipo =
    iso && typeof iso === 'object' ? { url: iso.url ?? null, alt: iso.alt ?? '' } : null
  const faviconUrl = (fav && typeof fav === 'object' ? fav.url : null) ?? isotipo?.url ?? null
  return { isotipo, faviconUrl }
}

export async function generateMetadata(): Promise<Metadata> {
  const { faviconUrl } = brandFromSettings(await getSettings())
  return {
    title: {
      default: 'Parroquia Inmaculada Concepción de María — Ciudad Arce',
      // Corto y con el municipio: asi el titulo entra completo en Google.
      template: '%s · Parroquia de Ciudad Arce',
    },
    description: SITE_DESCRIPTION,
    metadataBase: new URL(SITE_URL),
    // Vista previa al compartir por WhatsApp o Facebook. La imagen sale de
    // opengraph-image.tsx en esta misma carpeta.
    openGraph: {
      type: 'website',
      locale: 'es_SV',
      siteName: 'Parroquia Inmaculada Concepción de María · Ciudad Arce',
      title: 'Parroquia Inmaculada Concepción de María · Ciudad Arce',
      description: SITE_DESCRIPTION,
    },
    twitter: { card: 'summary_large_image' },
    // El isotipo subido pesa 500 KB; como favicon basta una version de 96 px.
    ...(faviconUrl ? { icons: { icon: optimizedUrl(faviconUrl, 96) } } : {}),
  }
}

export default async function RootLayout(props: { children: React.ReactNode }) {
  const { children } = props

  const payload = await getPayload({ config: await config })
  const [contact, settings, reflections] = await Promise.all([
    payload.findGlobal({ slug: 'contact' }),
    getSettings(),
    // El menu no se cae si las reflexiones fallan: simplemente no hay enlace.
    getReflections({ limit: 1 }).catch(() => ({ docs: [], hasNextPage: false })),
  ])

  const channels = (contact.channels ?? [])
    .filter((c): c is typeof c & { platform: string; url: string } => !!c.platform && !!c.url)
    .map((c) => ({ platform: c.platform, url: c.url }))
  const radioLive = settings.radio?.available ?? true
  const radioStreamUrl = settings.radio?.streamUrl ?? ''
  const { isotipo } = brandFromSettings(settings)
  // El chrome ofrece horarios solo si la parroquia los cargo en el CMS.
  const { hasMisas } = deriveSchedule(contact)

  return (
    <html lang="es" className={`${display.variable} ${sans.variable}`}>
      <body className="bg-surface font-sans text-[1rem] leading-[1.55] text-text antialiased">
        {/* El provider envuelve todo el chrome: el <audio> vive aca y sobrevive
            los cambios de ruta, asi la radio no se corta al navegar. */}
        <RadioProvider available={radioLive} streamUrl={radioStreamUrl}>
          <Header
            channels={channels}
            radioLive={radioLive}
            brand={isotipo}
            hasSchedule={hasMisas}
            hasReflections={reflections.docs.length > 0}
            hasApp={deriveAppDownload(settings).ready}
          />
          <main>{children}</main>
          <Footer />
          <LiveWidget />
        </RadioProvider>
        {/* Visitas (Vercel Web Analytics): sin cookies y sin datos personales. Vercel
            sirve este archivo solo con Web Analytics encendido en el proyecto, y
            cuenta tambien los cambios de pagina dentro del sitio. /admin no pasa
            por este layout, asi que el trabajo del equipo no infla los numeros. */}
        {process.env.VERCEL_ENV === 'production' && (
          <Script src="/_vercel/insights/script.js" strategy="afterInteractive" />
        )}
      </body>
    </html>
  )
}

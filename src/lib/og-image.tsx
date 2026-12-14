import { ImageResponse } from 'next/og'
import { LOGO_URL } from '@/lib/site-url'

// Imagen que WhatsApp, Facebook y otras redes muestran al compartir un enlace
// de la web. La usan opengraph-image.tsx y la ruta /imagen-compartir.
export const OG_ALT = 'Parroquia Inmaculada Concepción de María · Ciudad Arce'
export const OG_SIZE = { width: 1200, height: 630 }

export function parishShareImage() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        gap: 56,
        padding: '0 80px',
        background: 'linear-gradient(135deg, #0b2a5b 0%, #1d4f91 100%)',
        color: '#ffffff',
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse solo admite <img> */}
      <img
        src={LOGO_URL}
        width={240}
        height={240}
        alt=""
        style={{ borderRadius: 36, background: '#ffffff' }}
      />
      <div style={{ display: 'flex', flexDirection: 'column', maxWidth: 720 }}>
        <div style={{ fontSize: 30, opacity: 0.85, marginBottom: 18 }}>Parroquia</div>
        <div style={{ fontSize: 68, fontWeight: 700, lineHeight: 1.08 }}>
          Inmaculada Concepción de María
        </div>
        <div style={{ fontSize: 34, marginTop: 26, color: '#f2b24c' }}>
          Ciudad Arce · La Libertad · El Salvador
        </div>
      </div>
    </div>,
    OG_SIZE,
  )
}

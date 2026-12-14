import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)

const nextConfig: NextConfig = {
  images: {
    localPatterns: [
      {
        pathname: '/api/media/file/**',
      },
    ],
    // Fotos del bucket publico de Supabase. Se sirven achicadas por
    // /_next/image desde src/lib/image.ts (las originales llegan a 10 MB).
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'wdpzcgpkuefpcdxgihmn.supabase.co',
        pathname: '/storage/v1/object/public/media/**',
      },
    ],
    // Deben coincidir con IMAGE_WIDTHS de src/lib/image.ts.
    deviceSizes: [640, 828, 1200, 1920],
    imageSizes: [64, 96, 128, 256, 384],
    qualities: [75],
    formats: ['image/webp'],
    // Las fotos casi no cambian (una foto nueva trae otro nombre de archivo):
    // guardarlas un mes ahorra volver a procesarlas.
    minimumCacheTTL: 2678400,
  },
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }

    return webpackConfig
  },
  turbopack: {
    root: path.resolve(dirname),
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })

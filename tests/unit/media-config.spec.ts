import { describe, expect, it } from 'vitest'
import { Media } from '@/collections/Media'

describe('Media: tamaño del original', () => {
  // Una foto de 11 MB servida entera en la portada se comió el Cached Egress del
  // plan Free de Supabase (2026-11). Payload achica el original con sharp al
  // subirlo; solo afecta a imágenes (canResizeImage), no a PDF ni audio.
  it('achica las imágenes a 2560 px como máximo por lado, sin agrandar las chicas', () => {
    const upload = Media.upload
    expect(typeof upload).toBe('object')
    expect(upload && typeof upload === 'object' ? upload.resizeOptions : undefined).toEqual({
      width: 2560,
      height: 2560,
      fit: 'inside',
      withoutEnlargement: true,
    })
  })
})

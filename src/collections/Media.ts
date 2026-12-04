import type { CollectionConfig } from 'payload'
import { anyone } from '../access/anyone'
import { isAuthenticated } from '../access/roles'

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Archivo', plural: 'Imágenes y archivos' },
  admin: {
    group: 'Contenido',
    description:
      'Las fotos se achican solas a 2560 px para que la web cargue rápido. Si la necesitás en alta (lona, afiche), guardá el original en tu equipo.',
  },
  access: {
    read: anyone,
    create: isAuthenticated,
    update: isAuthenticated,
    delete: isAuthenticated,
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      label: 'Texto alternativo',
      required: true,
      admin: {
        description:
          'Describí qué se ve en la imagen. Obligatorio: es lo que escucha quien usa lector de pantalla.',
      },
    },
    {
      name: 'caption',
      type: 'text',
      label: 'Pie de foto',
    },
    {
      name: 'credit',
      type: 'text',
      label: 'Crédito / autor',
      admin: { description: 'Fotógrafo o fuente, si corresponde.' },
    },
  ],
  // Achica el original al subirlo (sharp, solo imágenes). Una foto de cámara de
  // 11 MB servida entera se comió el Cached Egress de Supabase (2026-11).
  upload: {
    resizeOptions: { width: 2560, height: 2560, fit: 'inside', withoutEnlargement: true },
  },
}

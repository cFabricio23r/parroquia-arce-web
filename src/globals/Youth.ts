import type { GlobalConfig } from 'payload'
import { anyone } from '../access/anyone'
import { canManageContent } from '../access/roles'
import { galleryField } from '../fields/gallery'
import { revalidateYouth } from '../hooks/revalidate-youth'

/**
 * La sección «Jóvenes» (`/jovenes`). Todo lo que se ve ahí se llena acá.
 *
 * Los grupos juveniles no se cargan en esta pantalla: son documentos de
 * «Grupos y ministerios», con su reunión, su contacto y su foto. Acá solo se
 * eligen y se ordenan. El sector de cada uno sale de «Sectores → Grupos».
 */
export const Youth: GlobalConfig = {
  slug: 'youth',
  label: 'Jóvenes',
  admin: { group: 'Comunidad' },
  access: { read: anyone, update: canManageContent },
  hooks: { afterChange: [revalidateYouth] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Portada',
          fields: [
            {
              name: 'heroImage',
              type: 'upload',
              relationTo: 'media',
              label: 'Foto de portada',
              admin: {
                description:
                  'La foto grande de arriba. Conviene una foto ancha del grupo. Sin foto, la portada queda en azul.',
              },
            },
            {
              name: 'eyebrow',
              type: 'text',
              label: 'Línea de arriba',
              admin: {
                description: 'Texto chico sobre el título. Ej.: Pastoral Juvenil · 44 años.',
              },
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'title',
                  type: 'text',
                  label: 'Título',
                  admin: { description: 'Si lo dejás vacío: «Jóvenes en».' },
                },
                {
                  name: 'emphasis',
                  type: 'text',
                  label: 'Final del título, resaltado',
                  admin: {
                    description: 'Sale en celeste y cursiva. Si lo dejás vacío: «la parroquia».',
                  },
                },
              ],
            },
            {
              name: 'lead',
              type: 'textarea',
              label: 'Texto de bienvenida',
              admin: { description: 'Una o dos frases debajo del título.' },
            },
          ],
        },
        {
          label: 'Contacto',
          description:
            'Los botones de arriba y del cierre. Cada uno aparece solo si está cargado. Publicá un número solo con el acuerdo de quien lo atiende.',
          fields: [
            {
              name: 'whatsapp',
              type: 'text',
              label: 'WhatsApp',
              admin: { description: 'Solo el número, con o sin el 503. Ej.: 7000 0000.' },
            },
            { name: 'instagram', type: 'text', label: 'Instagram (enlace)' },
            { name: 'facebook', type: 'text', label: 'Facebook (enlace)' },
          ],
        },
        {
          label: 'Grupos',
          fields: [
            {
              name: 'groupsIntro',
              type: 'textarea',
              label: 'Texto de «Encontrá tu grupo»',
            },
            {
              name: 'groups',
              type: 'relationship',
              relationTo: 'groups',
              hasMany: true,
              label: 'Grupos juveniles',
              admin: {
                description:
                  'Los grupos juveniles de cada sector, en el orden en que salen. Primero creá cada uno en «Grupos y ministerios» (con su día, hora y lugar de reunión) y agregalo al sector que le toca en «Sectores».',
                isSortable: true,
              },
            },
            {
              name: 'otherGroups',
              type: 'relationship',
              relationTo: 'groups',
              hasMany: true,
              label: 'Otros caminos',
              admin: {
                description:
                  'Otros grupos para jóvenes, niños o vocaciones: JUMI, Pastoral Vocacional, IAM. Si lo dejás vacío salen los de la línea «Niñez, Juventud y Vocación».',
                isSortable: true,
              },
            },
          ],
        },
        {
          label: 'Fotos',
          description:
            'La franja «Así lo vivimos». Solo fotos con permiso de quienes aparecen; con menores, el de sus padres.',
          fields: [galleryField()],
        },
      ],
    },
  ],
}

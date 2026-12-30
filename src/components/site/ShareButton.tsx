'use client'

import { useState } from 'react'
import { Icon } from '@/components/ui/Icon'
import { SocialIcon } from '@/components/ui/SocialIcon'
import { shareUrl, whatsappShareUrl } from '@/lib/share'

const pill =
  'inline-flex min-h-11 items-center gap-2 rounded-pill border-[1.5px] border-border bg-surface px-[18px] py-[10px] text-[15px] font-bold leading-none text-text [transition:transform_.12s,border-color_.2s,color_.2s] hover:border-sky hover:text-link active:translate-y-px [&_svg]:h-[18px] [&_svg]:w-[18px]'

/**
 * «Compartir»: en el celular abre el menú del teléfono (WhatsApp, Instagram,
 * mensajes). Donde el navegador no lo tiene, ofrece WhatsApp y copiar el enlace.
 */
export function ShareButton({
  title,
  path,
  className = '',
}: {
  title: string
  path: string
  className?: string
}) {
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const url = shareUrl(path)

  async function share() {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title, url })
        return
      } catch (error) {
        // Cerrar el menú sin elegir no es un error: no se abre el respaldo.
        if ((error as Error)?.name === 'AbortError') return
      }
    }
    setOpen((v) => !v)
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      <button type="button" onClick={share} aria-expanded={open} className={pill}>
        <Icon name="share" />
        Compartir
      </button>
      {open && (
        <>
          <a
            href={whatsappShareUrl(title, path)}
            target="_blank"
            rel="noopener noreferrer"
            className={pill}
          >
            <SocialIcon platform="whatsapp" />
            WhatsApp
          </a>
          <button type="button" onClick={copy} className={pill}>
            <Icon name="link" />
            <span aria-live="polite">{copied ? 'Enlace copiado' : 'Copiar enlace'}</span>
          </button>
        </>
      )}
    </div>
  )
}

import { SocialIcon } from '@/components/ui/SocialIcon'

/** «Quiero ir» / «Quiero sumarme»: abre WhatsApp con el mensaje ya escrito. */
export function WhatsappCta({
  href,
  label,
  className = '',
}: {
  href: string
  label: string
  className?: string
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex min-h-11 items-center gap-2 rounded-pill bg-[#1F9E6E] px-[20px] py-[10px] text-[15px] font-bold leading-none text-white [transition:transform_.12s,background-color_.2s] hover:bg-[#178a5f] active:translate-y-px [&_svg]:h-[18px] [&_svg]:w-[18px] ${className}`}
    >
      <SocialIcon platform="whatsapp" />
      {label}
    </a>
  )
}

import type { ReactNode } from 'react'

export type IconName =
  | 'pin'
  | 'clock'
  | 'calendar'
  | 'arrow'
  | 'users'
  | 'phone'
  | 'chat'
  | 'mail'
  | 'link'
  | 'share'
  | 'cross'
  | 'heart'
  | 'book'
  | 'music'
  | 'radio'
  | 'leaf'

const PATHS: Record<IconName, ReactNode> = {
  pin: (
    <>
      <path d="M12 21s-6-5.686-6-10a6 6 0 1 1 12 0c0 4.314-6 10-6 10Z" />
      <circle cx="12" cy="11" r="2.2" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 1.8" />
    </>
  ),
  calendar: (
    <>
      <rect x="4" y="5" width="16" height="15" rx="2" />
      <path d="M4 9.5h16M8 3v4M16 3v4" />
    </>
  ),
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  users: (
    <>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3.5 19.4c0-3 2.5-4.7 5.5-4.7s5.5 1.7 5.5 4.7" />
      <path d="M16 5.7a3.2 3.2 0 0 1 0 6.2" />
      <path d="M17.6 14.9c2.1.5 3.4 2 3.4 4.5" />
    </>
  ),
  phone: (
    <path d="M6.3 4h3l1.5 3.7-1.9 1.4a11.5 11.5 0 0 0 5 5l1.4-1.9L19 13.7v3a1.6 1.6 0 0 1-1.8 1.6A14.3 14.3 0 0 1 4.7 5.8 1.6 1.6 0 0 1 6.3 4Z" />
  ),
  chat: (
    <path d="M20 11.6a7.7 7.7 0 0 1-8 7.6 8.6 8.6 0 0 1-3.6-.8L4 19.7l1.4-4.2A7.4 7.4 0 0 1 4.4 11.6a7.7 7.7 0 0 1 8-7.6 7.8 7.8 0 0 1 7.6 7.6Z" />
  ),
  mail: (
    <>
      <rect x="3.2" y="5.4" width="17.6" height="13.2" rx="2.2" />
      <path d="m3.8 7 7.2 5.2a1.7 1.7 0 0 0 2 0L20.2 7" />
    </>
  ),
  share: (
    <>
      <path d="M12 15V4" />
      <path d="m8 8 4-4 4 4" />
      <path d="M5 12v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" />
    </>
  ),
  link: (
    <>
      <path d="M10.4 13.6a3.6 3.6 0 0 0 5.2 0l2.6-2.6a3.7 3.7 0 0 0-5.2-5.2l-1.3 1.3" />
      <path d="M13.6 10.4a3.6 3.6 0 0 0-5.2 0L5.8 13a3.7 3.7 0 0 0 5.2 5.2l1.3-1.3" />
    </>
  ),
  cross: <path d="M12 3.5v17M6.5 9h11" />,
  heart: (
    <path d="M12 19.5S4.5 15 4.5 9.6A3.9 3.9 0 0 1 12 8a3.9 3.9 0 0 1 7.5 1.6C19.5 15 12 19.5 12 19.5Z" />
  ),
  radio: (
    <>
      <circle cx="12" cy="12" r="2" />
      <path d="M8.2 8.2a5.4 5.4 0 0 0 0 7.6M15.8 8.2a5.4 5.4 0 0 1 0 7.6M5.4 5.4a9.4 9.4 0 0 0 0 13.2M18.6 5.4a9.4 9.4 0 0 1 0 13.2" />
    </>
  ),
  music: (
    <>
      <path d="M9 17.5V6l10-2v11.5" />
      <circle cx="6.8" cy="17.5" r="2.2" />
      <circle cx="16.8" cy="15.5" r="2.2" />
    </>
  ),
  leaf: (
    <>
      <path d="M5 19C4 10 9.5 5 19.5 4.5 20 14.5 14.5 19.5 6.5 17.5" />
      <path d="M5 19c2-4 5-7 9-9" />
    </>
  ),
  book: (
    <>
      <path d="M12 6.5C10.4 5.3 7.9 5 4.5 5v13c3.4 0 5.9.3 7.5 1.5 1.6-1.2 4.1-1.5 7.5-1.5V5c-3.4 0-5.9.3-7.5 1.5Z" />
      <path d="M12 6.5v13" />
    </>
  ),
}

/**
 * Íconos de línea, en `currentColor`. Reemplazan a los emoji (inconsistentes
 * entre plataformas). El tamaño se controla con `width/height` via className.
 */
export function Icon({
  name,
  className = 'h-[15px] w-[15px]',
}: {
  name: IconName
  className?: string
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {PATHS[name]}
    </svg>
  )
}

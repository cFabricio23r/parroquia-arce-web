'use client'

import { useEffect, type ReactNode } from 'react'

// La primera página llega dibujada desde el servidor y no se anima (no atrasa
// lo primero que se ve). Desde la segunda, cada página entra con un fundido.
let navigated = false

/**
 * Paso suave entre páginas. Next vuelve a montar este archivo en cada
 * navegación; el encabezado y el pie viven en el layout y no parpadean.
 */
export default function Template({ children }: { children: ReactNode }) {
  useEffect(() => {
    navigated = true
  }, [])
  return <div className={navigated ? 'page-enter' : undefined}>{children}</div>
}

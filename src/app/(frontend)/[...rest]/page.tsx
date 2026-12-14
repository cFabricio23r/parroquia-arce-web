import { notFound } from 'next/navigation'

// Con dos layouts raiz ((frontend) y (payload)) Next no tiene un not-found
// global: una direccion que no existe mostraba la pagina por defecto en
// ingles. Este comodin manda cualquier ruta desconocida al not-found.tsx de
// (frontend). /admin, /api y los archivos del sitio tienen rutas propias, mas
// especificas, y no pasan por aca.
export default function CatchAll() {
  notFound()
}

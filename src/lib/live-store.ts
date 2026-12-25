/**
 * Un aviso compartido: si hay transmisión en vivo, y el pedido de abrirla.
 * `LiveWidget` (en el layout) es quien consulta y publica; la portada solo lee,
 * para mostrar "Ver la misa en vivo" sin hacer una segunda consulta.
 */
let live = false
const listeners = new Set<() => void>()
let openPlayer: (() => void) | null = null

export const liveStore = {
  get: () => live,
  getServer: () => false,
  set(next: boolean) {
    if (next === live) return
    live = next
    listeners.forEach((notify) => notify())
  },
  subscribe(notify: () => void) {
    listeners.add(notify)
    return () => void listeners.delete(notify)
  },
  onOpen(handler: () => void) {
    openPlayer = handler
    return () => {
      if (openPlayer === handler) openPlayer = null
    }
  },
  open: () => openPlayer?.(),
}

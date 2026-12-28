/** Mantiene la app al día: busca versiones nuevas y recarga sola, pero nunca en mitad de un ejercicio. */
export function keepUpdated() {
  if (!('serviceWorker' in navigator) || import.meta.env.DEV) return
  const sw = navigator.serviceWorker
  let had = !!sw.controller, pending = false
  const reload = () => { if (pending) { pending = false; location.reload() } }
  sw.addEventListener('controllerchange', () => {
    // La primera instalación también cambia de controlador, y ahí no hay nada viejo que reemplazar.
    if (!had) { had = true; return }
    pending = true
    if (performance.now() < 12000 || document.hidden) reload()
  })
  // Con una versión nueva esperando, se recarga al cambiar de pantalla o al dejar la app en segundo plano.
  addEventListener('hashchange', reload)
  void sw.register('/sw.js', { updateViaCache: 'none' }).then((reg) => {
    const look = () => { if (navigator.onLine) reg.update().catch(() => {}) }
    document.addEventListener('visibilitychange', () => (document.hidden ? reload() : look()))
    setInterval(look, 20 * 60_000)
  }).catch(() => {})
}

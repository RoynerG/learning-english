import { useEffect } from 'react'
import { addMinute, getState } from './store'

/* Reloj de estudio: solo corre con una actividad abierta (lección, práctica, examen, lectura…).
   Los menús, la tienda, el perfil y los ajustes no suman. */
const IDLE = 90_000, VIDEO = 10 * 60_000, TICK = 5000
let open = 0, last = 0, ms = 0
/** Marca que esta pantalla es de estudio mientras `on` sea cierto. */
export function useStudy(on = true) {
  useEffect(() => { if (!on) return; open++; last = Date.now(); return () => { open-- } }, [on])
}
/** ¿Cuenta este momento? Hace falta actividad reciente, audio sonando o un video en uso. */
export function counting(now: number, x: { open: boolean; hidden: boolean; last: number; speaking: boolean; video: boolean }) {
  return x.open && !x.hidden && (x.speaking || now - x.last < (x.video ? VIDEO : IDLE))
}
export function startClock() {
  const touch = () => { last = Date.now() }, evs = ['pointerdown', 'keydown', 'scroll'] as const
  evs.forEach((e) => addEventListener(e, touch, { passive: true, capture: true }))
  // Al tocar un video, el foco pasa a su marco y la página deja de recibir eventos.
  const blur = () => { if (document.activeElement?.tagName === 'IFRAME') touch() }
  addEventListener('blur', blur)
  const t = setInterval(() => {
    const now = Date.now()
    if (!getState().settings.level || !counting(now, { open: open > 0, hidden: document.hidden, last, speaking: !!window.speechSynthesis?.speaking, video: document.activeElement?.tagName === 'IFRAME' })) return
    ms += TICK
    if (ms >= 60_000) { ms = 0; addMinute() }
  }, TICK)
  return () => { clearInterval(t); removeEventListener('blur', blur); evs.forEach((e) => removeEventListener(e, touch, { capture: true })) }
}

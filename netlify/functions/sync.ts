import { isState, merge, type State } from '../../src/lib/state'
import { body, identify, json, progress, publish } from '../auth'

export const config = { path: '/api/sync' }

/** Recibe la copia de un dispositivo, la une con la guardada y devuelve el resultado. */
export default async (req: Request) => {
  const who = await identify(req)
  if (who instanceof Response) return who
  let state: State
  try {
    const b = (await body(req, who.owner ? 5_000_000 : 2_500_000)) as { state?: unknown }
    if (!isState(b?.state)) return json({ error: 'Los datos enviados no son válidos.' }, 400)
    state = b.state
  } catch (e) { return json({ error: e instanceof RangeError ? 'El progreso es demasiado grande para sincronizarlo.' : 'Los datos enviados no son válidos.' }, e instanceof RangeError ? 413 : 400) }

  const store = progress(), ai = !!process.env.ANTHROPIC_API_KEY && (who.owner || process.env.AI_FOR_ALL === '1')
  // Escritura condicional: si otro dispositivo guardó en medio, se vuelve a unir.
  for (let i = 0; i < 5; i++) {
    const old = await store.getWithMetadata(who.key, { type: 'json' })
    if (old && !isState(old.data)) return json({ error: 'La copia guardada está dañada. No se ha sobrescrito.' }, 500)
    const next = old ? merge(old.data as State, state) : state
    const w = await store.setJSON(who.key, next, old?.etag ? { onlyIfMatch: old.etag } : { onlyIfNew: true })
    // La tarjeta para amigos es secundaria: si falla, el progreso ya está guardado.
    if (w.modified && !who.owner) await publish(who.id, who.name, next).catch((e) => console.error('perfil', e))
    if (w.modified) return json({ state: next, ai })
  }
  return json({ error: 'Otro dispositivo está guardando ahora. Se reintentará en breve.' }, 409)
}

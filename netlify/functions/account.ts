import type { Config } from '@netlify/functions'
import { body, checkPassword, cleanName, closeSession, countAccounts, createAccount, dropAccount, editAccount, idOf, identify, isOwner, json, nameOk, openSession, readAccount, secret } from '../auth'

export const config: Config = { path: '/api/account', rateLimit: { windowLimit: 20, windowSize: 60, aggregateBy: ['ip', 'domain'] } }

const MAX = () => Number(process.env.MAX_USERS) || 300
/** Crear cuenta, entrar, salir, borrar y restablecer contraseña (solo el dueño). */
export default async (req: Request) => {
  if (req.method !== 'POST') return json({ error: 'Método no permitido.' }, 405)
  let b: { action?: string; name?: unknown; password?: unknown }
  try { b = (await body(req, 4000)) as typeof b } catch { return json({ error: 'La petición no es válida.' }, 400) }
  if (!b || typeof b !== 'object') return json({ error: 'La petición no es válida.' }, 400)

  if (b.action === 'logout') {
    const who = await identify(req)
    if (!(who instanceof Response) && !who.owner) await closeSession(who.id, req.headers.get('x-session')!)
    return json({ ok: true })
  }
  const name = cleanName(b.name), pw = typeof b.password === 'string' ? b.password : '', id = idOf(name)
  const weak = pw.length < 8 || pw.length > 200

  if (b.action === 'register') {
    if (!nameOk(name)) return json({ error: 'El usuario debe tener entre 3 y 20 letras o números, sin espacios.' }, 400)
    if (weak) return json({ error: 'La contraseña debe tener al menos 8 caracteres.' }, 400)
    if ((await countAccounts()) >= MAX()) return json({ error: 'No caben más cuentas por ahora. Avisa a quien te compartió la app.' }, 403)
    const session = await createAccount(name, pw)
    return session ? json({ id, name, session }) : json({ error: 'Ese usuario ya existe. Elige otro o entra con tu contraseña.' }, 409)
  }
  if (b.action === 'login' || b.action === 'delete') {
    const a = (await readAccount(id))?.data
    if (a && a.until > Date.now()) return json({ error: 'Demasiados intentos. Espera 15 minutos y vuelve a probar.' }, 429)
    if (weak || !(await checkPassword(a, pw))) {
      if (a) await editAccount(id, (x) => { x.fails++; if (x.fails >= 8) { x.fails = 0; x.until = Date.now() + 15 * 60_000 } })
      return json({ error: 'El usuario o la contraseña no son correctos.' }, 401)
    }
    if (b.action === 'delete') { await dropAccount(id); return json({ ok: true }) }
    const session = await openSession(id)
    return session ? json({ id, name, session }) : json({ error: 'No se pudo entrar. Inténtalo de nuevo.' }, 409)
  }
  if (b.action === 'reset') {
    const no = isOwner(req)
    if (no) return no
    if (weak) return json({ error: 'La contraseña debe tener al menos 8 caracteres.' }, 400)
    const s = await secret(pw)
    return (await editAccount(id, (a) => { Object.assign(a, s, { sessions: [], fails: 0, until: 0 }) })) ? json({ ok: true }) : json({ error: 'No existe ese usuario.' }, 404)
  }
  return json({ error: 'La petición no es válida.' }, 400)
}

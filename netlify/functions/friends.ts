import type { Config } from '@netlify/functions'
import { body, cleanName, editFriends, idOf, identify, json, nameOk, readAccount, readFriends, readProfile } from '../auth'

export const config: Config = { path: '/api/friends' }
const MAX_FRIENDS = 100, MAX_IN = 50
const ID = /^[0-9a-f]{40}$/

/** Lista, pide, acepta, rechaza y quita amistades. Hace falta que las dos personas estén de acuerdo. */
export default async (req: Request) => {
  const who = await identify(req)
  if (who instanceof Response) return who
  if (who.owner) return json({ error: 'Para tener amigos, entra con un usuario normal.' }, 403)
  let b: { action?: string; name?: unknown; id?: unknown }
  try { b = (await body(req, 2000)) as typeof b } catch { return json({ error: 'La petición no es válida.' }, 400) }
  const me = who.id, other = typeof b?.id === 'string' && ID.test(b.id) ? b.id : ''

  if (b?.action === 'request') {
    const name = cleanName(b.name), id = idOf(name)
    if (!nameOk(name) || !(await readAccount(id))) return json({ error: 'No existe nadie con ese usuario. Revisa cómo se escribe.' }, 404)
    if (id === me) return json({ error: '¡Ese eres tú!' }, 400)
    const mine = await readFriends(me), theirs = await readFriends(id)
    if (!mine.friends.includes(id)) {
      if (mine.friends.length >= MAX_FRIENDS) return json({ error: 'Llegaste al máximo de amigos.' }, 400)
      if (mine.in.includes(id)) await befriend(me, id)
      else {
        if (theirs.in.length >= MAX_IN && !theirs.in.includes(me)) return json({ error: 'Esa persona tiene demasiadas solicitudes pendientes.' }, 400)
        await editFriends(id, (f) => { if (!f.friends.includes(me) && !f.in.includes(me)) f.in.push(me) })
        await editFriends(me, (f) => { if (!f.friends.includes(id) && !f.out.includes(id)) f.out.push(id) })
      }
    }
  } else if (b?.action === 'accept' && other) {
    if (!(await readFriends(me)).in.includes(other)) return json({ error: 'Esa solicitud ya no existe.' }, 404)
    if (!(await readAccount(other))) await forget(me, other); else await befriend(me, other)
  } else if (b?.action === 'remove' && other) { await forget(me, other); await forget(other, me) }
  else if (b?.action !== 'list') return json({ error: 'La petición no es válida.' }, 400)

  const f = await readFriends(me), cards = (ids: string[]) => Promise.all(ids.map(readProfile)).then((x) => x.filter((p) => !!p))
  // Quien te pide amistad solo muestra su nombre y su dibujo hasta que aceptes.
  const brief = (ids: string[]) => cards(ids).then((x) => x.map((p) => ({ id: p.id, name: p.name, avatar: p.avatar })))
  const [mine, friends, incoming, outgoing] = await Promise.all([readProfile(me), cards(f.friends), brief(f.in), brief(f.out)])
  return json({ me: mine, friends, in: incoming, out: outgoing })
}
async function befriend(a: string, b: string) { for (const [x, y] of [[a, b], [b, a]]) await editFriends(x, (f) => { f.in = f.in.filter((i) => i !== y); f.out = f.out.filter((i) => i !== y); if (!f.friends.includes(y)) f.friends.push(y) }) }
async function forget(a: string, b: string) { await editFriends(a, (f) => { f.friends = f.friends.filter((i) => i !== b); f.in = f.in.filter((i) => i !== b); f.out = f.out.filter((i) => i !== b) }) }

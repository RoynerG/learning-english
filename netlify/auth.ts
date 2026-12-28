import { getStore } from '@netlify/blobs'
import { cleanAvatar, type Avatar } from '../src/lib/avatar'
import { dayTotals, streak, today, type State } from '../src/lib/state'
import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto'

export const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { 'cache-control': 'no-store' } })
const sha = (s: string) => createHash('sha256').update(s).digest()
const kdf = (pw: string, salt: string) => new Promise<Buffer>((ok, no) => scrypt(pw.normalize('NFKC'), salt, 32, { N: 16384, r: 8, p: 1 }, (e, k) => (e ? no(e) : ok(k))))

export interface Account { v: 1; id: string; name: string; salt: string; hash: string; sessions: { h: string; at: number }[]; fails: number; until: number; at: number }
export interface Who { id: string; owner: boolean; key: string; name: string }
const accounts = () => getStore({ name: 'accounts', consistency: 'strong' })
export const progress = () => getStore({ name: 'progress', consistency: 'strong' })

export const cleanName = (s: unknown) => (typeof s === 'string' ? s.normalize('NFKC').trim().toLowerCase() : '')
export const nameOk = (s: string) => /^[\p{L}\p{N}_.-]{3,20}$/u.test(s)
export const idOf = (name: string) => sha('anden:' + name).toString('hex').slice(0, 40)
export const readAccount = async (id: string) => (/^[0-9a-f]{40}$/.test(id) ? ((await accounts().getWithMetadata('u/' + id, { type: 'json' })) as { data: Account; etag?: string } | null) : null)
/** Borra todo rastro: progreso, tarjeta pública y su presencia en las listas de otras personas. */
export async function dropAccount(id: string) {
  const f = await readFriends(id)
  for (const o of new Set([...f.friends, ...f.in, ...f.out])) await editFriends(o, (x) => { x.friends = x.friends.filter((i) => i !== id); x.in = x.in.filter((i) => i !== id); x.out = x.out.filter((i) => i !== id) })
  await social().delete('f/' + id); await social().delete('p/' + id); await progress().delete('u/' + id); await accounts().delete('u/' + id)
}

/* ---------- Amigos ---------- */
const social = () => getStore({ name: 'social', consistency: 'strong' })
export interface Friends { friends: string[]; in: string[]; out: string[] }
/** Lo único que ven tus amigos. */
export interface Profile { id: string; name: string; avatar: Avatar; level: string; streak: number; week: number; lessons: number; day: string }
export const readFriends = async (id: string): Promise<Friends> => ((await social().getWithMetadata('f/' + id, { type: 'json' })) as { data: Friends } | null)?.data ?? { friends: [], in: [], out: [] }
export async function editFriends(id: string, fn: (f: Friends) => void): Promise<void> {
  for (let i = 0; i < 6; i++) {
    const r = (await social().getWithMetadata('f/' + id, { type: 'json' })) as { data: Friends; etag?: string } | null, f = r?.data ?? { friends: [], in: [], out: [] }, before = JSON.stringify(f)
    fn(f)
    if (JSON.stringify(f) === before || (await social().setJSON('f/' + id, f, r?.etag ? { onlyIfMatch: r.etag } : { onlyIfNew: true })).modified) return
  }
  throw new Error('conflicto')
}
export async function readProfile(id: string): Promise<Profile | null> {
  const p = ((await social().getWithMetadata('p/' + id, { type: 'json' })) as { data: Profile } | null)?.data
  if (p) return p
  const a = (await readAccount(id))?.data
  return a ? { id, name: a.name, avatar: cleanAvatar(null), level: 'A1', streak: 0, week: 0, lessons: 0, day: '' } : null
}
/** Actualiza la tarjeta pública a partir del progreso, solo si cambió. */
export async function publish(id: string, name: string, s: State) {
  const now = new Date(), days = Array.from({ length: 7 }, (_, i) => { const d = new Date(now); d.setDate(d.getDate() - i); return today(d) }), num = (n: number) => Math.min(1e6, Math.max(0, Math.floor(Number(n) || 0)))
  const done = Object.entries(s.units).filter(([, u]) => u?.best >= 70).map(([k]) => k).sort(), top = done.at(-1)?.slice(0, 2).toUpperCase() ?? s.settings.level ?? 'A1'
  const p: Profile = { id, name, avatar: cleanAvatar(s.avatar), level: /^[ABC][12]$/.test(top) ? top : 'A1', streak: num(streak(s, now)), week: num(days.reduce((n, d) => n + dayTotals(s, d).xp, 0)), lessons: num(done.length), day: days[0] }
  const old = await readProfile(id)
  if (JSON.stringify(old) !== JSON.stringify(p)) await social().setJSON('p/' + id, p)
}
export async function countAccounts() { return (await accounts().list({ prefix: 'u/' })).blobs.length }

/** Cambia una cuenta con escritura condicional, por si dos dispositivos escriben a la vez. */
export async function editAccount(id: string, fn: (a: Account) => void): Promise<boolean> {
  for (let i = 0; i < 5; i++) { const r = await readAccount(id); if (!r) return false; fn(r.data); if ((await accounts().setJSON('u/' + id, r.data, { onlyIfMatch: r.etag! })).modified) return true }
  return false
}
export async function secret(pw: string) { const salt = randomBytes(16).toString('hex'); return { salt, hash: (await kdf(pw, salt)).toString('hex') } }
/** Compara siempre con el mismo coste, exista o no la cuenta. */
export async function checkPassword(a: Account | undefined, pw: string) { const k = await kdf(pw, a?.salt ?? 'x'); return !!a && timingSafeEqual(k, Buffer.from(a.hash, 'hex')) }
export async function createAccount(name: string, pw: string): Promise<string | null> {
  const id = idOf(name), token = randomBytes(24).toString('base64url')
  const a: Account = { v: 1, id, name, ...(await secret(pw)), sessions: [{ h: sha(token).toString('hex'), at: Date.now() }], fails: 0, until: 0, at: Date.now() }
  return (await accounts().setJSON('u/' + id, a, { onlyIfNew: true })).modified ? `${id}.${token}` : null
}
export async function openSession(id: string) {
  const token = randomBytes(24).toString('base64url')
  const ok = await editAccount(id, (a) => { a.fails = 0; a.until = 0; a.sessions = [...a.sessions, { h: sha(token).toString('hex'), at: Date.now() }].slice(-10) })
  return ok ? `${id}.${token}` : null
}
export const sessionHash = (session: string) => sha(session.split('.')[1] ?? '').toString('hex')
export const closeSession = (id: string, session: string) => editAccount(id, (a) => { a.sessions = a.sessions.filter((s) => s.h !== sessionHash(session)) })

export function isOwner(req: Request): Response | null {
  const want = process.env.APP_PASSWORD ?? ''
  if (want.length < 12) return json({ error: 'Falta configurar APP_PASSWORD en Netlify (mínimo 12 caracteres).' }, 503)
  let got = ''
  try { got = decodeURIComponent(req.headers.get('x-app-key') ?? '') } catch { /* clave mal codificada */ }
  return timingSafeEqual(sha(got), sha(want)) ? null : json({ error: 'La clave no es correcta.' }, 401)
}
/** Identifica a quien llama: por sesión de cuenta o por la clave del dueño. */
export async function identify(req: Request): Promise<Who | Response> {
  if (req.method !== 'POST') return json({ error: 'Método no permitido.' }, 405)
  const s = req.headers.get('x-session')
  if (s) {
    const [id, token = ''] = s.split('.'), a = (await readAccount(id))?.data, h = sha(token).toString('hex')
    return a?.sessions.some((x) => x.h === h) ? { id, owner: false, key: 'u/' + id, name: a.name } : json({ error: 'Tu sesión terminó. Entra de nuevo con tu usuario.' }, 401)
  }
  return isOwner(req) ?? { id: 'owner', owner: true, key: 'main', name: '' }
}
export async function body(req: Request, max: number): Promise<unknown> {
  const t = await req.text()
  if (t.length > max) throw new RangeError('grande')
  return JSON.parse(t)
}

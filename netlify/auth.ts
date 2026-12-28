import { getStore } from '@netlify/blobs'
import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto'

export const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { 'cache-control': 'no-store' } })
const sha = (s: string) => createHash('sha256').update(s).digest()
const kdf = (pw: string, salt: string) => new Promise<Buffer>((ok, no) => scrypt(pw.normalize('NFKC'), salt, 32, { N: 16384, r: 8, p: 1 }, (e, k) => (e ? no(e) : ok(k))))

export interface Account { v: 1; id: string; name: string; salt: string; hash: string; sessions: { h: string; at: number }[]; fails: number; until: number; at: number }
export interface Who { id: string; owner: boolean; key: string }
const accounts = () => getStore({ name: 'accounts', consistency: 'strong' })
export const progress = () => getStore({ name: 'progress', consistency: 'strong' })

export const cleanName = (s: unknown) => (typeof s === 'string' ? s.normalize('NFKC').trim().toLowerCase() : '')
export const nameOk = (s: string) => /^[\p{L}\p{N}_.-]{3,20}$/u.test(s)
export const idOf = (name: string) => sha('anden:' + name).toString('hex').slice(0, 40)
export const readAccount = async (id: string) => (/^[0-9a-f]{40}$/.test(id) ? ((await accounts().getWithMetadata('u/' + id, { type: 'json' })) as { data: Account; etag?: string } | null) : null)
export const dropAccount = async (id: string) => { await progress().delete('u/' + id); await accounts().delete('u/' + id) }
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
export const closeSession = (id: string, session: string) => editAccount(id, (a) => { const h = sha(session.split('.')[1] ?? '').toString('hex'); a.sessions = a.sessions.filter((s) => s.h !== h) })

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
    return a?.sessions.some((x) => x.h === h) ? { id, owner: false, key: 'u/' + id } : json({ error: 'Tu sesión terminó. Entra de nuevo con tu usuario.' }, 401)
  }
  return isOwner(req) ?? { id: 'owner', owner: true, key: 'main' }
}
export async function body(req: Request, max: number): Promise<unknown> {
  const t = await req.text()
  if (t.length > max) throw new RangeError('grande')
  return JSON.parse(t)
}

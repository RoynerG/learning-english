import { createHash, timingSafeEqual } from 'node:crypto'

export const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { 'cache-control': 'no-store' } })
const hash = (s: string) => createHash('sha256').update(s).digest()

/** Devuelve una respuesta de error, o null si la clave es correcta. Sin APP_PASSWORD el servidor queda cerrado. */
export function guard(req: Request): Response | null {
  if (req.method !== 'POST') return json({ error: 'Método no permitido.' }, 405)
  const want = process.env.APP_PASSWORD ?? ''
  if (want.length < 12) return json({ error: 'Falta configurar APP_PASSWORD en Netlify (mínimo 12 caracteres).' }, 503)
  let got = ''
  try { got = decodeURIComponent(req.headers.get('x-app-key') ?? '') } catch { /* clave mal codificada */ }
  return timingSafeEqual(hash(got), hash(want)) ? null : json({ error: 'La clave no es correcta.' }, 401)
}
export async function body(req: Request, max: number): Promise<unknown> {
  const t = await req.text()
  if (t.length > max) throw new RangeError('grande')
  return JSON.parse(t)
}

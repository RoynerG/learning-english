import { absorb, didSaveFail, getState, onChange, reset } from './store'
import type { Avatar } from './avatar'
import { empty, isState } from './state'
import { useSyncExternalStore } from 'react'

const PASS_KEY = 'anden.key', SES_KEY = 'anden.session', TAG = 'anden.owner'
/** Cuenta con la que se entró. `key` es la clave del dueño (modo antiguo); `session`, una cuenta normal. */
export interface Me { id: string; name: string; session?: string; key?: string }
function readMe(): Me | null {
  const key = localStorage.getItem(PASS_KEY)
  if (key) return { id: 'owner', name: 'dueño', key }
  try { const m = JSON.parse(localStorage.getItem(SES_KEY) ?? 'null'); return m?.session ? m : null } catch { return null }
}
let me = readMe()
if (me && !localStorage.getItem(TAG)) localStorage.setItem(TAG, me.id)
let epoch = 0
/** Error del servidor con su código; sin código, no hubo conexión. */
export class ApiError extends Error { constructor(msg: string, public status = 0) { super(msg) } }
const GUEST = 'anden.guest'
export type SyncStatus = { guest: boolean; kind: 'off' | 'idle' | 'busy' | 'ok' | 'error'; msg?: string; at?: number; ai: boolean; me: Me | null }
let status: SyncStatus = { kind: me ? 'idle' : 'off', ai: false, me, guest: sessionStorage.getItem(GUEST) === '1' }
const subs = new Set<() => void>()
const set = (s: Partial<SyncStatus>) => { status = { ...status, ...s }; subs.forEach((f) => f()) }
export const useSync = () => useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f) } }, () => status)
// Si en otra pestaña se cambió de cuenta, esta se recarga para no mezclar progresos.
window.addEventListener('storage', (e) => { if (e.key === TAG) location.reload() })

async function call<T>(path: string, body: unknown, who: Me | null = me): Promise<T> {
  let r: Response
  try { r = await fetch('/api/' + path, { method: 'POST', headers: { 'content-type': 'application/json', ...(who?.session ? { 'x-session': who.session } : who?.key ? { 'x-app-key': encodeURIComponent(who.key) } : {}) }, body: JSON.stringify(body) }) } catch { throw new ApiError('No hay conexión con el servidor. Tu progreso sigue guardado en este dispositivo.') }
  const isJson = r.headers.get('content-type')?.includes('json')
  if (!r.ok) throw new ApiError((isJson && (await r.json()).error) || (r.status === 404 ? 'El servidor no está disponible en esta copia de la app.' : `El servidor respondió con un error (${r.status}).`), isJson ? r.status : 0)
  if (!isJson) throw new ApiError('El servidor no está disponible en esta copia de la app.')
  return r.json()
}

let again = false
export async function sync(): Promise<boolean> {
  if (!me) return false
  if (status.kind === 'busy') { again = true; return false }
  const mine = epoch
  set({ kind: 'busy' })
  let ok = false
  try {
    const r = await call<{ state: unknown; ai: boolean }>('sync', { state: getState() })
    // Si se cambió de cuenta mientras llegaba la respuesta, se descarta.
    if (mine !== epoch) return false
    if (!isState(r.state)) throw new Error('El servidor devolvió datos que no se pueden leer.')
    absorb(r.state); ok = true; set({ kind: 'ok', msg: undefined, at: Date.now(), ai: r.ai })
  } catch (e) { if (mine === epoch) { if (e instanceof ApiError && e.status === 401) expire(e.message); else set({ kind: 'error', msg: (e as Error).message }) } }
  if (again && mine === epoch) { again = false; void sync() }
  return ok
}
/** La sesión caducó: se vuelve al inicio de sesión sin borrar lo que aún no se haya sincronizado. */
function expire(msg: string) { epoch++; again = false; me = null; localStorage.removeItem(PASS_KEY); localStorage.removeItem(SES_KEY); set({ kind: 'off', msg, ai: false, me: null }) }
/** Hay progreso en el dispositivo; `anon` indica que nunca tuvo cuenta. */
export const hasLocal = (anon = false) => Object.keys(getState().units).length > 0 && (!anon || !localStorage.getItem(TAG))
/** Salida de emergencia si el servidor no responde. Dura hasta cerrar la pestaña. */
export function enterGuest() { sessionStorage.setItem(GUEST, '1'); set({ guest: true, msg: undefined }) }
function become(next: Me | null) {
  epoch++; again = false; me = next
  localStorage.removeItem(PASS_KEY); localStorage.removeItem(SES_KEY)
  if (next?.key) localStorage.setItem(PASS_KEY, next.key); else if (next) localStorage.setItem(SES_KEY, JSON.stringify(next))
  // El progreso local de otra cuenta nunca se mezcla con el de esta.
  const tag = localStorage.getItem(TAG)
  if (next ? tag && tag !== next.id : tag) wipe()
  if (next) localStorage.setItem(TAG, next.id); else localStorage.removeItem(TAG)
  sessionStorage.removeItem(GUEST)
  set({ kind: next ? 'idle' : 'off', msg: undefined, at: undefined, ai: false, me: next, guest: false })
}
function wipe() { reset(); for (const k of Object.keys(localStorage)) if (k.startsWith('anden.draft.')) localStorage.removeItem(k) }
export async function enter(action: 'login' | 'register', name: string, password: string) { const r = await call<{ id: string; name: string; session: string }>('account', { action, name, password }); become(r); await sync() }
export async function enterOwner(key: string) {
  const next: Me = { id: 'owner', name: 'dueño', key }
  // Se comprueba la clave con un progreso vacío antes de tocar nada en este dispositivo.
  await call('sync', { state: empty() }, next)
  become(next); await sync()
}
/** Guarda, cierra la sesión y deja el dispositivo limpio. Devuelve false si no se pudo guardar antes. */
export async function leave(force = false): Promise<boolean> {
  for (let i = 0; !force && status.kind === 'busy' && i < 60; i++) await new Promise((r) => setTimeout(r, 250))
  if (!force && !(await sync())) return false
  await call('account', { action: 'logout' }).catch(() => {})
  become(null); return true
}
export async function removeAccount(password: string) { await call('account', { action: 'delete', name: me!.name, password }); become(null) }
/** Cambia la contraseña y cierra la sesión en los demás dispositivos. */
export const changePassword = (password: string, next: string) => call('account', { action: 'password', password, next })
export const resetPassword = (name: string, password: string) => call('account', { action: 'reset', name, password })
/** Borra el progreso de este dispositivo sin tocar el servidor. */
export const forget = () => { become(null); wipe() }

let timer: ReturnType<typeof setTimeout> | undefined
export function startSync() {
  void sync()
  onChange(() => { clearTimeout(timer); timer = setTimeout(sync, 8000) })
  document.addEventListener('visibilitychange', () => { if (me) { clearTimeout(timer); void sync() } })
  window.addEventListener('online', () => void sync())
}
export { didSaveFail }

export interface AiReview { score: number; level: string; summary: string; corrected: string; issues: { original: string; better: string; why: string }[]; next: string }
export const aiReview = (task: string, text: string, level: string) => call<AiReview>('ai', { mode: 'review', task, text, level })
export interface AiTurn { reply: string; correction: string; tip: string }
export const aiTalk = (scene: string, level: string, turns: { role: 'user' | 'assistant'; content: string }[]) => call<AiTurn>('ai', { mode: 'talk', scene, level, turns })

export interface Friend { id: string; name: string; avatar: Avatar; level?: string; streak?: number; week?: number; lessons?: number }
export interface FriendList { me: Friend | null; friends: Friend[]; in: Friend[]; out: Friend[] }
export const friends = (action: 'list' | 'request' | 'accept' | 'remove', data: { name?: string; id?: string } = {}) => call<FriendList>('friends', { action, ...data })

/* ---------- Servicios públicos gratuitos (sin clave) ---------- */
const json = async (u: string, init?: RequestInit) => { const r = await fetch(u, { ...init, signal: AbortSignal.timeout(12000) }); if (!r.ok) throw new Error(String(r.status)); return r.json() }

export async function translate(text: string): Promise<string> {
  const r = await json(`https://api.mymemory.translated.net/get?langpair=en|es&q=${encodeURIComponent(text)}`)
  const t = r?.responseData?.translatedText
  if (typeof t !== 'string' || r.quotaFinished) throw new Error('sin traducción')
  return t
}
export interface LtIssue { from: number; to: number; msg: string; fix?: string }
export async function languageTool(text: string, accent: string): Promise<LtIssue[]> {
  const r = await json('https://api.languagetool.org/v2/check', { method: 'POST', body: new URLSearchParams({ text, language: accent, motherTongue: 'es' }) })
  return (r.matches as { offset: number; length: number; message: string; replacements: { value: string }[] }[]).map((m) => ({ from: m.offset, to: m.offset + m.length, msg: m.message, fix: m.replacements[0]?.value }))
}

export interface NewsItem { id: number; title: string; desc: string; author: string; url: string; date: string; mins: number }
const EN = /\b(the|and|to|of|is|in|for|how|you|your|with|what|why|i|a)\b/gi
export async function news(tag: string): Promise<NewsItem[]> {
  const r = (await json(`https://dev.to/api/articles?tag=${encodeURIComponent(tag)}&top=7&per_page=30`)) as { id: number; title: string; description: string; url: string; readable_publish_date: string; reading_time_minutes: number; user: { name: string } }[]
  return r.filter((a) => ((a.title + ' ' + a.description).match(EN)?.length ?? 0) >= 2).slice(0, 16).map((a) => ({ id: a.id, title: a.title, desc: a.description, author: a.user?.name ?? '', url: a.url, date: a.readable_publish_date, mins: a.reading_time_minutes }))
}
export async function article(id: number): Promise<string[]> { return plain((await json('https://dev.to/api/articles/' + id)).body_markdown ?? '') }
/** Markdown → párrafos de texto puro (sin código, imágenes ni HTML). */
export function plain(md: string): string[] {
  return md.replace(/\r/g, '').replace(/^---\n[\s\S]*?\n---\n/, '').replace(/```[\s\S]*?(```|$)/g, '\n\n').replace(/{%[\s\S]*?%}/g, '').replace(/<[^>]+>/g, '').replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^\s*\|.*\|\s*$/gm, '').replace(/^#{1,6}\s*/gm, '').replace(/^\s*(?:[-*+]|\d+\.)\s+/gm, '• ').replace(/^>\s?/gm, '').replace(/[*_`]{1,3}([^*_`\n]+)[*_`]{1,3}/g, '$1')
    .split(/\n\s*\n|\n(?=• )/).map((p) => p.replace(/\s+/g, ' ').trim()).filter((p) => /[a-z]{2}/i.test(p))
}
/** Dificultad aproximada según largo de frases y palabras. */
export function roughLevel(text: string): string {
  const w = text.match(/[a-z']+/gi) ?? [], s = text.match(/[.!?]+/g)?.length || 1
  if (w.length < 20) return 'B1'
  const x = w.length / s + (100 * w.filter((y) => y.length > 6).length) / w.length
  return x < 20 ? 'A2' : x < 34 ? 'B1' : x < 46 ? 'B2' : 'C1'
}

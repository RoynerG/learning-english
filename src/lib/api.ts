import { absorb, didSaveFail, getState, onChange } from './store'
import { isState } from './state'
import { useSyncExternalStore } from 'react'

const PASS_KEY = 'anden.key'
export const getKey = () => localStorage.getItem(PASS_KEY) ?? ''
export type SyncStatus = { kind: 'off' | 'idle' | 'busy' | 'ok' | 'error'; msg?: string; at?: number; ai: boolean }
let status: SyncStatus = { kind: getKey() ? 'idle' : 'off', ai: false }
const subs = new Set<() => void>()
const set = (s: Partial<SyncStatus>) => { status = { ...status, ...s }; subs.forEach((f) => f()) }
export const useSync = () => useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f) } }, () => status)

async function call<T>(path: string, body: unknown): Promise<T> {
  let r: Response
  try { r = await fetch('/api/' + path, { method: 'POST', headers: { 'content-type': 'application/json', 'x-app-key': encodeURIComponent(getKey()) }, body: JSON.stringify(body) }) } catch { throw new Error('Sin conexión. Tu progreso sigue guardado en este dispositivo.') }
  const isJson = r.headers.get('content-type')?.includes('json')
  if (!r.ok) throw new Error((isJson && (await r.json()).error) || (r.status === 404 ? 'El servidor no está disponible en esta copia de la app.' : `El servidor respondió con un error (${r.status}).`))
  if (!isJson) throw new Error('El servidor no está disponible en esta copia de la app.')
  return r.json()
}

let again = false
export async function sync(): Promise<void> {
  if (!getKey()) return
  if (status.kind === 'busy') { again = true; return }
  set({ kind: 'busy' })
  try {
    const r = await call<{ state: unknown; ai: boolean }>('sync', { state: getState() })
    if (!isState(r.state)) throw new Error('El servidor devolvió datos que no se pueden leer.')
    absorb(r.state); set({ kind: 'ok', msg: undefined, at: Date.now(), ai: r.ai })
  } catch (e) { set({ kind: 'error', msg: (e as Error).message }) }
  if (again) { again = false; void sync() }
}
export async function setKey(k: string) { if (k) localStorage.setItem(PASS_KEY, k); else { localStorage.removeItem(PASS_KEY); set({ kind: 'off', ai: false, msg: undefined }) } if (k) await sync() }

let timer: ReturnType<typeof setTimeout> | undefined
export function startSync() {
  void sync()
  onChange(() => { clearTimeout(timer); timer = setTimeout(sync, 8000) })
  document.addEventListener('visibilitychange', () => { if (getKey()) { clearTimeout(timer); void sync() } })
  window.addEventListener('online', () => void sync())
}
export { didSaveFail }

export interface AiReview { score: number; level: string; summary: string; corrected: string; issues: { original: string; better: string; why: string }[]; next: string }
export const aiReview = (task: string, text: string, level: string) => call<AiReview>('ai', { mode: 'review', task, text, level })
export interface AiTurn { reply: string; correction: string; tip: string }
export const aiTalk = (scene: string, level: string, turns: { role: 'user' | 'assistant'; content: string }[]) => call<AiTurn>('ai', { mode: 'talk', scene, level, turns })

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

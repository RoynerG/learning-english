import { useSyncExternalStore } from 'react'
import { createEmptyCard, fsrs, type Card, type Grade } from 'ts-fsrs'
import { UNITS } from './content'
import type { Avatar } from './avatar'
import { empty, isState, merge, setPace, today, type Attempt, type State } from './state'
import { LEVELS, type Exercise, type Level, type Skill, type Word } from './types'

const KEY = 'anden.state', DEV = 'anden.device'
export const uid = () => Array.from(crypto.getRandomValues(new Uint8Array(9)), (b) => b.toString(36).padStart(2, '0')).join('')
const device = (() => { let d = localStorage.getItem(DEV); if (!d) localStorage.setItem(DEV, (d = uid())); return d })()

function load(): State {
  const raw = localStorage.getItem(KEY)
  if (!raw) return empty()
  try { const s = JSON.parse(raw); if (isState(s)) return setPace({ ...s, settings: { ...empty().settings, ...s.settings } }) } catch { /* se conserva la copia dañada abajo */ }
  localStorage.setItem(KEY + '.damaged', raw)
  return empty()
}
let state = load()
let saveFailed = false
const subs = new Set<() => void>()
const emit = () => subs.forEach((f) => f())
const changeSubs = new Set<() => void>()
export const onChange = (f: () => void) => { changeSubs.add(f); return () => { changeSubs.delete(f) } }

function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); saveFailed = false } catch { saveFailed = true }
}
export function update(fn: (s: State) => void, silent = false) {
  const next = structuredClone(state); fn(next); state = next
  persist(); emit(); if (!silent) changeSubs.forEach((f) => f())
}
export const getState = () => state
export const absorb = (other: State) => { state = setPace(merge(state, other)); persist(); emit() }
export const reset = () => { state = empty(); persist(); emit() }
export const didSaveFail = () => saveFailed
window.addEventListener('storage', (e) => { if (e.key === KEY && e.newValue) { try { const s = JSON.parse(e.newValue); if (isState(s)) { state = merge(state, s); emit() } } catch { /* ignorar */ } } })
export const useStore = () => useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f) } }, () => state)

const part = (s: State) => ((s.days[today()] ??= {})[device] ??= { xp: 0, min: 0, sk: {} })
export const addMinute = () => update((s) => { part(s).min += 1 })
export const addXp = (n: number) => update((s) => { part(s).xp += n })

/** Registra una respuesta: suma a la habilidad y mantiene la libreta de errores. */
export function record(ex: Exercise, ok: boolean, given = '') {
  update((s) => {
    const p = part(s), t = (p.sk[ex.skill] ??= [0, 0])
    t[1]++; if (ok) { t[0]++; p.xp += 2 }
    if (ex.kind === 'match') return
    const key = ex.ref + '|' + ex.kind + '|' + ex.prompt.slice(0, 80) + '|' + ex.answer.slice(0, 60), old = s.mistakes[key]
    if (!ok) s.mistakes[key] = { key, at: Date.now(), skill: ex.skill, prompt: ex.prompt, answer: ex.answer, given, why: ex.why, ref: ex.ref, n: (old?.n ?? 0) + 1, fixed: false, options: ex.options }
    else if (old && !old.fixed) s.mistakes[key] = { ...old, fixed: true, at: Date.now() }
  })
}
export const addTally = (skill: Skill, ok: number, total: number, xp: number) => update((s) => { const p = part(s), t = (p.sk[skill] ??= [0, 0]); t[0] += ok; t[1] += total; p.xp += xp })
export const fixMistake = (key: string) => update((s) => { if (s.mistakes[key]) s.mistakes[key] = { ...s.mistakes[key], fixed: true, at: Date.now() } })
export const addAttempt = (a: Omit<Attempt, 'id' | 'at'>) => update((s) => { s.attempts.push({ ...a, id: uid(), at: Date.now() }); if (a.kind === 'level' && a.passed) s.done['examen-' + a.ref.slice(6)] ??= Date.now() })
export const markDone = (id: string) => update((s) => { s.done[id] = Date.now() })

const scheduler = fsrs({ request_retention: 0.9, enable_fuzz: true })
export function addCards(ws: Word[]) {
  update((s) => { for (const w of ws) { const k = w.en.toLowerCase(), old = s.cards[k]; if (!old || old.del) s.cards[k] = { en: w.en, es: w.es, ex: w.ex, src: w.src, at: Date.now(), card: null } } })
}
export const saveAvatar = (a: Avatar) => update((s) => { s.avatar = { ...a, at: Date.now() } })
export const buy = (key: string) => update((s) => { s.done[key] ??= Date.now() })
export const removeCard = (en: string) => update((s) => { const c = s.cards[en.toLowerCase()]; if (c) { c.del = true; c.at = Date.now() } })
const asCard = (c: Card | null, now: Date): Card => (c ? { ...c, due: new Date(c.due), last_review: c.last_review ? new Date(c.last_review) : undefined } : createEmptyCard(now))
export const preview = (en: string) => { const now = new Date(); return scheduler.repeat(asCard(state.cards[en.toLowerCase()].card, now), now) }
export function review(en: string, grade: Grade) {
  update((s) => { const c = s.cards[en.toLowerCase()], now = new Date(); c.card = scheduler.next(asCard(c.card, now), now, grade).card; c.at = Date.now(); const p = part(s); p.xp += 1; const t = (p.sk.vocab ??= [0, 0]); t[1]++; if (grade > 1) t[0]++ })
}
export function dueCards(s: State, now = Date.now()) {
  const live = Object.values(s.cards).filter((c) => !c.del)
  const due = live.filter((c) => c.card && +new Date(c.card.due) <= now).sort((a, b) => +new Date(a.card!.due) - +new Date(b.card!.due))
  // Las nuevas ya vistas hoy descuentan del cupo diario.
  const startedToday = live.filter((c) => c.card && c.card.reps === 1 && c.card.last_review && today(new Date(c.card.last_review)) === today()).length
  const fresh = live.filter((c) => !c.card).sort((a, b) => a.at - b.at).slice(0, Math.max(0, s.settings.newPerDay - startedToday))
  return { due, fresh, total: live.length }
}

export const PASS = 70
export const unitDone = (s: State, id: string) => (s.units[id]?.best ?? 0) >= PASS
/** Primera unidad abierta sin aprobar a partir del nivel de ubicación. No hay ninguna mientras falte un examen de nivel. */
export function nextUnit(s: State) {
  const from = LEVELS.indexOf(s.settings.level ?? 'A1')
  return UNITS.find((u) => LEVELS.indexOf(u.level) >= from && !unitDone(s, u.id) && levelOpen(s, u.level)) ?? (pendingExam(s) ? undefined : UNITS.find((u) => !unitDone(s, u.id) && levelOpen(s, u.level)))
}
export const currentLevel = (s: State): Level => nextUnit(s)?.level ?? pendingExam(s) ?? 'C2'
export const levelPassed = (s: State, l: Level) => !!s.done['examen-' + l] || s.attempts.some((a) => a.ref === 'level-' + l && a.passed)

/* ---------- Candados ---------- */
const startIdx = (s: State) => LEVELS.indexOf(s.settings.level ?? 'A1')
const allUnits = (s: State, l: Level) => UNITS.filter((u) => u.level === l).every((u) => unitDone(s, u.id))
/** Lecciones que ya se pueden examinar: las aprobadas, y todas las de niveles que la prueba de ubicación dio por sabidos. */
export const examUnits = (s: State, l: Level) => UNITS.filter((u) => u.level === l && (LEVELS.indexOf(l) < startIdx(s) || unitDone(s, u.id))).map((u) => u.id)
/** El examen de nivel llega al final, con todas las lecciones hechas. */
export const examOpen = (s: State, l: Level) => LEVELS.indexOf(l) < startIdx(s) || levelPassed(s, l) || allUnits(s, l)
/** Nivel con todas las lecciones hechas y el examen aún sin aprobar. */
export const pendingExam = (s: State) => LEVELS.find((l) => LEVELS.indexOf(l) >= startIdx(s) && !levelPassed(s, l) && allUnits(s, l))
/** Mínimo de lecciones para las pruebas cortas y el examen semanal. */
export const MIN_TEST = 3
/** Abiertos: hasta el nivel de ubicación, y después uno a uno al aprobar el examen del anterior.
    Quien ya aprobó lecciones de un nivel lo conserva abierto. */
export function levelOpen(s: State, l: Level): boolean { const i = LEVELS.indexOf(l); return i <= startIdx(s) || (levelOpen(s, LEVELS[i - 1]) && levelPassed(s, LEVELS[i - 1])) || UNITS.some((u) => u.level === l && unitDone(s, u.id)) }
export const openLevels = (s: State) => LEVELS.filter((l) => levelOpen(s, l))
export function unitOpen(s: State, id: string): boolean {
  const i = UNITS.findIndex((u) => u.id === id), u = UNITS[i], prev = UNITS[i - 1]
  if (!u) return false
  if (s.units[id]) return true
  return levelOpen(s, u.level) && (LEVELS.indexOf(u.level) < startIdx(s) || levelPassed(s, u.level) || prev?.level !== u.level || unitDone(s, prev.id))
}

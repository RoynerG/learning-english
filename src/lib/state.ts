import type { Card } from 'ts-fsrs'
import type { Avatar } from './avatar'
import type { Level, Skill } from './types'

export type Tally = [ok: number, total: number]
export interface DayPart { xp: number; min: number; sk: Partial<Record<Skill, Tally>> }
export interface SavedCard { en: string; es: string; ex?: string; src: string; at: number; card: Card | null; del?: boolean }
export interface Attempt { id: string; at: number; kind: string; ref: string; title: string; score: number; sk: Partial<Record<Skill, Tally>>; passed?: boolean; note?: string }
export interface Mistake { key: string; at: number; skill: Skill; prompt: string; answer: string; given: string; why?: string; ref: string; n: number; fixed: boolean; options?: string[] }
export interface Settings { at: number; name: string; minutes: number; months: number; start: string; level: Level | null; accent: 'en-US' | 'en-GB'; voice: string; rate: number; theme: 'auto' | 'light' | 'dark'; newPerDay: number; sound?: boolean }
export interface State {
  v: 1; settings: Settings
  units: Record<string, { best: number; tries: number; at: number }>
  cards: Record<string, SavedCard>
  attempts: Attempt[]
  mistakes: Record<string, Mistake>
  days: Record<string, Record<string, DayPart>>
  done: Record<string, number>
  avatar?: Avatar
}

export const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const empty = (): State => ({
  v: 1, settings: { at: 0, name: '', minutes: 45, months: 8, start: today(), level: null, accent: 'en-US', voice: '', rate: 0.95, theme: 'auto', newPerDay: 15, sound: true },
  units: {}, cards: {}, attempts: [], mistakes: {}, days: {}, done: {},
})
export const isState = (x: unknown): x is State => {
  const s = x as State
  const obj = (o: unknown) => !!o && typeof o === 'object' && !Array.isArray(o)
  return obj(s) && s.v === 1 && obj(s.settings) && obj(s.units) && obj(s.cards) && Array.isArray(s.attempts) && obj(s.mistakes) && obj(s.days) && obj(s.done)
}

/** Ritmo pedido el 27-12-2026: 45 minutos. Solo pisa ajustes anteriores; cualquier cambio posterior gana. */
export const PACE_AT = Date.UTC(2026, 11, 27, 17, 13)
export const setPace = (s: State): State => (s.settings.at > 0 && s.settings.at < PACE_AT ? { ...s, settings: { ...s.settings, minutes: 45, at: PACE_AT } } : s)

const newest = <T extends { at: number }>(a: Record<string, T>, b: Record<string, T>) => {
  const out = { ...a }
  for (const k in b) if (!out[k] || b[k].at > out[k].at) out[k] = b[k]
  return out
}
/** Une dos copias del progreso sin perder nada. Es conmutativa e idempotente: el orden en que sincronices no importa. */
export function merge(a: State, b: State): State {
  const units = { ...a.units }
  for (const k in b.units) {
    const x = units[k], y = b.units[k]
    units[k] = x ? { best: Math.max(x.best, y.best), tries: Math.max(x.tries, y.tries), at: Math.max(x.at, y.at) } : y
  }
  const days: State['days'] = structuredClone(a.days)
  for (const d in b.days) for (const dev in b.days[d]) {
    const y = b.days[d][dev], x = days[d]?.[dev]
    const sk: DayPart['sk'] = { ...x?.sk }
    for (const s in y.sk) { const k = s as Skill, p = sk[k], q = y.sk[k]!; sk[k] = !p || q[1] > p[1] || (q[1] === p[1] && q[0] > p[0]) ? q : p }
    ;(days[d] ??= {})[dev] = { xp: Math.max(x?.xp ?? 0, y.xp), min: Math.max(x?.min ?? 0, y.min), sk }
  }
  const done = { ...a.done }
  for (const k in b.done) done[k] = Math.max(done[k] ?? 0, b.done[k])
  const av = (b.avatar?.at ?? -1) > (a.avatar?.at ?? -1) ? b.avatar : a.avatar
  const seen = new Map([...a.attempts, ...b.attempts].map((x) => [x.id, x]))
  return {
    v: 1, settings: b.settings.at > a.settings.at ? b.settings : a.settings, units, done, days, ...(av ? { avatar: av } : {}),
    cards: newest(a.cards, b.cards), mistakes: newest(a.mistakes, b.mistakes),
    attempts: [...seen.values()].sort((x, y) => x.at - y.at || (x.id < y.id ? -1 : 1)).slice(-600),
  }
}

/** Hasta este día el reloj también contaba menús: los minutos sin ningún ejercicio no eran estudio. */
const OLD_CLOCK = '2026-12-28'
export function dayTotals(s: State, day: string) {
  const parts = Object.values(s.days[day] ?? {}).filter((p) => p.xp > 0 || day > OLD_CLOCK)
  return { xp: parts.reduce((n, p) => n + p.xp, 0), min: parts.reduce((n, p) => n + p.min, 0) }
}
const active = (s: State, d: string) => dayTotals(s, d).xp > 0
const saved = (s: State, d: string) => !!s.done['rescue-' + d]
/** Días practicados seguidos. Un día rescatado une la racha, pero no suma. */
export function streak(s: State, now = new Date()): number {
  const d = new Date(now); let n = 0
  if (!active(s, today(d))) d.setDate(d.getDate() - 1)
  while (active(s, today(d)) || saved(s, today(d))) { if (active(s, today(d))) n++; d.setDate(d.getDate() - 1) }
  return n
}
export function bestStreak(s: State): number {
  let best = 0
  for (const d of Object.keys(s.days)) if (active(s, d)) { const [y, m, dd] = d.split('-').map(Number); best = Math.max(best, streak(s, new Date(y, m - 1, dd, 12))) }
  return best
}
/** Con más días de ausencia no hay penitencia: se empieza de nuevo, sin deudas acumuladas. */
export const MAX_RESCUE = 3
/** Penitencia pendiente hoy, o null. 1 día: examen corto. 2 o 3 días: examen y una lección nueva aprobada. */
export function rescueStatus(s: State, hasLesson: boolean, now = new Date()) {
  const d = new Date(now), days: string[] = []
  d.setDate(d.getDate() - 1)
  while (days.length <= MAX_RESCUE && !active(s, today(d)) && !saved(s, today(d))) { days.push(today(d)); d.setDate(d.getDate() - 1) }
  if (!days.length || days.length > MAX_RESCUE) return null
  const did = (kind: string) => s.attempts.some((a) => a.kind === kind && a.passed && today(new Date(a.at)) === today(now))
  const needLesson = days.length > 1 && hasLesson, exam = did('rescue'), lesson = did('lesson')
  return { days, needLesson, exam, lesson, complete: exam && (!needLesson || lesson), streak: streak(s, d) }
}
/** Porcentaje de aciertos por habilidad en los últimos N días. */
export function skillStats(s: State, days = 30, now = new Date()): Record<Skill, Tally> {
  const from = new Date(now); from.setDate(from.getDate() - days + 1)
  const min = today(from), out: Record<Skill, Tally> = { reading: [0, 0], listening: [0, 0], speaking: [0, 0], writing: [0, 0], grammar: [0, 0], vocab: [0, 0] }
  for (const d in s.days) if (d >= min) for (const p of Object.values(s.days[d])) for (const k in p.sk) { out[k as Skill][0] += p.sk[k as Skill]![0]; out[k as Skill][1] += p.sk[k as Skill]![1] }
  return out
}

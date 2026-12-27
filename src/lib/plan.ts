import { LEVELS, type Level } from './types'
/** Horas acumuladas orientativas de Cambridge para completar cada nivel (punto alto del rango). */
export const HOURS: Record<Level, number> = { A1: 100, A2: 200, B1: 400, B2: 600, C1: 800, C2: 1200 }
export const baseHours = (from: Level) => { const i = LEVELS.indexOf(from); return i ? HOURS[LEVELS[i - 1]] : 0 }

export function forecast(from: Level, minutes: number, months: number) {
  const hours = Math.round((minutes / 60) * 30.4 * months), total = baseHours(from) + hours
  const reached = LEVELS.filter((l) => HOURS[l] <= total).at(-1) ?? null
  const next = LEVELS.find((l) => HOURS[l] > total) ?? null
  return { hours, total, reached, next }
}
export const minutesFor = (from: Level, target: Level, months: number) => Math.max(0, Math.ceil(((HOURS[target] - baseHours(from)) * 60) / (30.4 * months) / 5) * 5)
/** Meses que faltan para completar un nivel, descontando lo ya estudiado. */
export const monthsTo = (from: Level, target: Level, minutes: number, studied = 0) => Math.max(0, Math.ceil((HOURS[target] - baseHours(from) - studied) / ((minutes / 60) * 30.4)))

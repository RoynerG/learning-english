import { ITEMS, itemKey } from './avatar'
import type { State } from './state'

/* Las monedas no son un contador: se calculan a partir del progreso y de lo comprado.
   Así, al unir dos dispositivos no se duplican ni se pierden. */
export const START_COINS = 50
export const REWARD = { round: 20, exam: 200, song: 10, rescue: 15 }
export function earned(s: State): number {
  let n = START_COINS, xp = 0
  for (const d of Object.values(s.days)) for (const p of Object.values(d)) xp += p.xp
  n += Math.floor(xp / 5)
  const rounds: Record<string, number> = {}
  for (const id in s.units) if (s.units[id].best >= 70) rounds[id] = 1
  for (const k in s.done) {
    if (k.startsWith('vuelta-')) rounds[k.slice(7)] = Math.min(3, Math.max(rounds[k.slice(7)] ?? 0, s.done[k]))
    else if (k.startsWith('examen-')) n += REWARD.exam
    else if (k.startsWith('song-') && !k.startsWith('song-own-')) n += REWARD.song
    else if (k.startsWith('rescue-')) n += REWARD.rescue
  }
  return n + REWARD.round * Object.values(rounds).reduce((a, b) => a + b, 0)
}
export const owns = (s: State, key: string) => ITEMS.some((i) => itemKey(i) === key && i.price === 0) || !!s.done[key]
export const spent = (s: State) => ITEMS.reduce((n, i) => n + (i.price && s.done[itemKey(i)] ? i.price : 0), 0)
export const coins = (s: State) => Math.max(0, earned(s) - spent(s))

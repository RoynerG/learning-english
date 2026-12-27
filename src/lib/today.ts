import { PROMPTS, TALKS } from '../content/extras'
import { DIALOGUES, READINGS, UNITS } from './content'
import { today, type State } from './state'
import { currentLevel, dueCards, nextUnit, unitDone } from './store'
import { LEVELS, type Level } from './types'

export interface Step { id: string; e: string; name: string; sub: string; href: string; min: number; done: boolean }
const isToday = (t?: number) => !!t && today(new Date(t)) === today()
export const ROUNDS = 3
export const roundOf = (s: State, id: string) => s.done['vuelta-' + id] ?? (unitDone(s, id) ? 1 : 0)
function rotate<T extends { id: string; level: Level }>(xs: T[], l: Level, s: State): T {
  const near = xs.filter((x) => x.level === l), pool = near.length ? near : xs.filter((x) => LEVELS.indexOf(x.level) <= LEVELS.indexOf(l))
  return pool.find((x) => isToday(s.done[x.id])) ?? pool.find((x) => !s.done[x.id]) ?? [...pool].sort((a, b) => s.done[a.id] - s.done[b.id])[0]
}
/** Lección ya aprobada que toca reforzar: la más antigua a la que le falten vueltas. */
export const reviewUnit = (s: State) => UNITS.filter((u) => unitDone(s, u.id) && roundOf(s, u.id) < ROUNDS && !isToday(s.units[u.id].at)).sort((a, b) => s.units[a.id].at - s.units[b.id].at)[0]

/** La clase de hoy, en orden: recordar, aprender, practicar y usar. */
export function daySteps(s: State): Step[] {
  const l = currentLevel(s), next = nextUnit(s), d = dueCards(s), pending = d.due.length + d.fresh.length, rev = reviewUnit(s), odd = new Date().getDate() % 2
  const r = rotate(READINGS, l, s), dlg = rotate(DIALOGUES, l, s), talk = rotate(TALKS, l, s), wr = rotate(PROMPTS, l, s), lessonDone = Object.values(s.units).some((u) => isToday(u.at)), cardsToday = Object.values(s.cards).some((c) => c.card?.last_review && isToday(+new Date(c.card.last_review)))
  const steps: (Step | false | undefined)[] = [
    { id: 'cards', e: '🧠', name: 'Recordar', sub: pending ? `${pending} tarjetas` : cardsToday ? 'Al día' : 'Palabras nuevas', href: '#/practicar/tarjetas', min: 10, done: !pending && cardsToday },
    next && { id: 'lesson', e: '🚂', name: 'Aprender', sub: next.title, href: '#/unidad/' + next.id, min: 20, done: lessonDone },
    rev && { id: 'review', e: '🔁', name: 'Reforzar', sub: `${rev.title}, vuelta ${roundOf(s, rev.id) + 1}`, href: '#/unidad/' + rev.id, min: 12, done: false },
    { id: 'gym', e: '💪', name: 'Verbos', sub: '10 frases', href: '#/practicar/verbos', min: 8, done: isToday(s.done.gym) },
    { id: 'pron', e: '👄', name: 'Pronunciar', sub: 'Un sonido', href: '#/practicar/hablar', min: 8, done: isToday(s.done.pron) },
    { id: 'listen', e: '🎧', name: 'Escuchar', sub: dlg.title, href: '#/practicar/escuchar/' + dlg.id, min: 8, done: isToday(s.done[dlg.id]) },
    { id: 'read', e: '📖', name: 'Leer', sub: r.title, href: '#/lectura/' + r.id, min: 10, done: isToday(s.done[r.id]) },
    odd ? { id: 'talk', e: '🎤', name: 'Conversar', sub: talk.title, href: '#/practicar/hablar/' + talk.id, min: 10, done: isToday(s.done[talk.id]) } : { id: 'write', e: '✏️', name: 'Escribir', sub: wr.title, href: '#/practicar/escribir/' + wr.id, min: 15, done: isToday(s.done[wr.id]) },
    { id: 'song', e: '🎵', name: 'Canción', sub: 'Escucha y completa', href: '#/practicar/canciones', min: 6, done: Object.keys(s.done).some((k) => k.startsWith('song-') && isToday(s.done[k])) },
  ]
  const out = steps.filter((x): x is Step => !!x)
  // El primer día aún no hay nada que recordar: se empieza por la lección.
  return d.total || !next ? out : [...out.filter((x) => x.id === 'lesson'), ...out.filter((x) => x.id !== 'lesson')]
}

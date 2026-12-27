import { DECKS, DIALOGUES, READINGS, UNITS, hasWord } from './content'
import { tokens } from './grade'
import { LEVELS, type Dialogue, type Exercise, type Level, type Mcq, type Reading, type Skill, type Unit, type Word } from './types'

export function shuffle<T>(xs: readonly T[], rnd = Math.random): T[] {
  const a = [...xs]
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] }
  return a
}
export const pick = <T,>(xs: readonly T[], n: number) => shuffle(xs).slice(0, n)

export const fromMcq = (m: Mcq, ref: string, skill: Skill, extra: Partial<Exercise> = {}): Exercise =>
  ({ kind: 'mcq', skill, prompt: m.q, options: shuffle(m.options), answer: m.answer, why: m.why, ref, ...extra })

export function vocabMcq(w: Word, pool: readonly Word[], toEn = Math.random() < 0.5): Exercise {
  const key = (x: Word) => (toEn ? x.en : x.es)
  const others = [...new Set(shuffle(pool).filter((x) => x.en.toLowerCase() !== w.en.toLowerCase() && x.es !== w.es).map(key))].filter((x) => x !== key(w)).slice(0, 3)
  return { kind: 'mcq', skill: 'vocab', prompt: toEn ? `¿Cómo se dice «${w.es}»?` : `¿Qué significa «${w.en}»?`, options: shuffle([key(w), ...others]), answer: key(w), why: w.ex ? `Ejemplo: ${w.ex}` : `${w.en} = ${w.es}`, audio: toEn ? undefined : w.en, ref: w.src }
}
export const build = (s: { en: string; es: string }, ref: string, pool: string[]): Exercise => {
  const own = s.en.replace(/[.,!?]/g, '').split(/\s+/)
  const low = new Set(own.map((x) => x.toLowerCase()))
  const extra = pick([...new Set(pool.flatMap((p) => p.replace(/[.,!?]/g, '').split(/\s+/)).map((x) => x.toLowerCase()))].filter((x) => !low.has(x) && x !== 'i'), 2)
  return { kind: 'build', skill: 'grammar', prompt: s.es, options: shuffle([...own, ...extra]), answer: s.en, ref }
}
export const typeIt = (s: { en: string; es: string }, ref: string): Exercise => ({ kind: 'type', skill: 'writing', prompt: s.es, answer: s.en, ref })
export const dictation = (s: { en: string; es: string }, ref: string): Exercise => ({ kind: 'dictation', skill: 'listening', prompt: 'Escribe lo que oyes', audio: s.en, answer: s.en, why: s.es, ref })
export const speakIt = (s: { en: string; es: string }, ref: string): Exercise => ({ kind: 'speak', skill: 'speaking', prompt: s.en, sub: s.es, audio: s.en, answer: s.en, ref })
export const gap = (w: Word): Exercise | null => {
  if (!w.ex || !hasWord(w.ex, w.en)) return null
  const re = new RegExp(`\\b${w.en.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i')
  return { kind: 'gap', skill: 'vocab', prompt: w.ex.replace(re, '____'), sub: w.es, answer: w.ex.match(re)?.[0] ?? w.en, why: w.ex, ref: w.src }
}

/** Lección estilo Duolingo: de reconocer a producir. */
export function lesson(u: Unit): Exercise[] {
  const s = shuffle(u.sentences), all = u.sentences.map((x) => x.en), w = shuffle(u.words), uniq = w.filter((x, i) => w.findIndex((y) => y.es === x.es) === i)
  const match = (ws: Word[]): Exercise => ({ kind: 'match', skill: 'vocab', prompt: 'Une las parejas', pairs: ws.map((x) => [x.en, x.es]), answer: '', ref: u.id })
  const gaps = w.map(gap).filter((x): x is Exercise => !!x).slice(0, 2)
  const q = shuffle(u.quiz).map((m) => fromMcq(m, u.id, 'grammar'))
  return [match(uniq.slice(0, 5)), q[0], build(s[0], u.id, all), q[1], dictation(s[1], u.id), match(uniq.slice(5, 10)), speakIt(s[2], u.id), q[2], build(s[3], u.id, all), ...gaps, q[3], dictation(s[4], u.id), typeIt(s[5], u.id), speakIt(s[6], u.id), q[4], typeIt(s[7], u.id)]
}

const at = <T extends { level: Level }>(xs: readonly T[], l: Level) => xs.filter((x) => x.level === l)
export const readingEx = (r: Reading): Exercise[] => r.quiz.map((m) => fromMcq(m, r.id, 'reading', { passage: r.paras }))
export const dialogueEx = (d: Dialogue): Exercise[] => d.quiz.map((m) => fromMcq(m, d.id, 'listening', { audio: '@' + d.id }))

export interface ExamSpec { id: string; title: string; kind: 'level' | 'weekly' | 'skill'; level: Level; minutes: number; items: Exercise[] }

export function levelExam(level: Level): ExamSpec {
  const us = at(UNITS, level), sents = us.flatMap((u) => u.sentences.map((s) => ({ ...s, ref: u.id }))), ws = us.flatMap((u) => u.words)
  const ss = shuffle(sents)
  return {
    id: 'level-' + level, title: `Examen de nivel ${level}`, kind: 'level', level, minutes: 40,
    items: [
      ...pick(us.flatMap((u) => u.quiz.map((m) => ({ m, id: u.id }))), 10).map(({ m, id }) => fromMcq(m, id, 'grammar')),
      ...pick(ws, 8).map((w) => vocabMcq(w, ws)),
      ...readingEx(pick(at(READINGS, level), 1)[0]),
      ...dialogueEx(pick(at(DIALOGUES, level), 1)[0]),
      ...ss.slice(0, 3).map((s) => dictation(s, s.ref)),
      ...ss.slice(3, 7).map((s) => typeIt(s, s.ref)),
      ...ss.slice(7, 11).map((s) => speakIt(s, s.ref)),
    ],
  }
}
/** Repaso semanal: mezcla el nivel actual con el anterior. */
export function weeklyExam(level: Level, doneUnits: string[]): ExamSpec {
  const prev = LEVELS[Math.max(0, LEVELS.indexOf(level) - 1)]
  const seen = UNITS.filter((u) => doneUnits.includes(u.id))
  const us = seen.length >= 2 ? seen : UNITS.filter((u) => u.level === level || u.level === prev)
  const ws = us.flatMap((u) => u.words), ss = shuffle(us.flatMap((u) => u.sentences.map((s) => ({ ...s, ref: u.id }))))
  return {
    id: 'weekly', title: 'Examen semanal', kind: 'weekly', level, minutes: 20,
    items: [...pick(us.flatMap((u) => u.quiz.map((m) => ({ m, id: u.id }))), 6).map(({ m, id }) => fromMcq(m, id, 'grammar')), ...pick(ws, 5).map((w) => vocabMcq(w, ws)), ...readingEx(pick(at(READINGS, level), 1)[0]).slice(0, 3), ...ss.slice(0, 3).map((s) => dictation(s, s.ref)), ...ss.slice(3, 6).map((s) => typeIt(s, s.ref)), ...ss.slice(6, 9).map((s) => speakIt(s, s.ref))],
  }
}
export function skillExam(skill: Skill, level: Level): ExamSpec {
  const us = at(UNITS, level), ws = us.flatMap((u) => u.words), ss = shuffle(us.flatMap((u) => u.sentences.map((s) => ({ ...s, ref: u.id }))))
  const items: Record<Skill, () => Exercise[]> = {
    grammar: () => pick(us.flatMap((u) => u.quiz.map((m) => fromMcq(m, u.id, 'grammar'))), 15),
    vocab: () => pick(ws, 15).map((w) => vocabMcq(w, ws)),
    reading: () => pick(at(READINGS, level), 2).flatMap(readingEx),
    listening: () => [...pick(at(DIALOGUES, level), 2).flatMap(dialogueEx), ...ss.slice(0, 5).map((s) => dictation(s, s.ref))],
    writing: () => ss.slice(0, 10).map((s) => typeIt(s, s.ref)),
    speaking: () => ss.slice(0, 10).map((s) => speakIt(s, s.ref)),
  }
  return { id: `skill-${skill}-${level}`, title: `Prueba de ${({ reading: 'lectura', listening: 'escucha', speaking: 'habla', writing: 'escritura', grammar: 'gramática', vocab: 'vocabulario' })[skill]} ${level}`, kind: 'skill', level, minutes: 15, items: items[skill]() }
}
/** Ubicación: 5 preguntas por nivel (3 gramática + 2 vocabulario). Se avanza con 4 de 5. */
export function placementBlock(level: Level): Exercise[] {
  const us = pick(at(UNITS, level), 3), ws = at(UNITS, level).flatMap((u) => u.words)
  return [...us.map((u) => fromMcq(pick(u.quiz, 1)[0], u.id, 'grammar')), ...pick(ws, 2).map((w) => vocabMcq(w, ws))]
}
export const PLACEMENT_PASS = 4

/** Tablero de la carrera (estilo Kahoot): siempre 4 opciones. */
export function raceItems(source: string, own: Word[], n = 12): Exercise[] {
  const deck = DECKS.find((d) => d.id === source)
  const ws = source === 'mine' ? own : deck ? deck.words : at(UNITS, source as Level).flatMap((u) => u.words)
  const pool = ws.length >= 8 ? ws : [...ws, ...UNITS.flatMap((u) => u.words)]
  return pick(ws, n).map((w) => vocabMcq(w, pool))
}

/** Huecos para canciones: oculta palabras con contenido, una por verso como máximo. */
export function songGaps(lines: string[], every = 1): { line: string; i: number; word: string }[] {
  const stop = new Set("the a an and or but of to in on at is are was were be am i you he she it we they me my your his her our their this that with for so not oh im its dont".split(' '))
  return lines.flatMap((line, i) => {
    if (i % every) return []
    const c = (line.match(/[A-Za-z']+/g) ?? []).filter((w) => w.length > 2 && !stop.has(w.toLowerCase().replace(/'/g, '')))
    return c.length ? [{ line, i, word: c[Math.floor(Math.random() * c.length)] }] : []
  })
}
export const wordCount = (s: string) => tokens(s).length

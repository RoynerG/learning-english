import { DECKS, DIALOGUES, READINGS, UNITS, hasWord } from './content'
import { tokens } from './grade'
import { UNIT_TENSE, gymSet } from './gym'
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

/** Cada lección tiene tres vueltas: 1 conocer, 2 producir, 3 dominar. */
export function lesson(u: Unit, round = 1): Exercise[] {
  const base = round === 1 ? u.sentences.slice(0, 8) : round === 2 && u.sentences.length >= 16 ? u.sentences.slice(8) : u.sentences
  const s = shuffle(base), all = u.sentences.map((x) => x.en), w = shuffle(u.words), uniq = w.filter((x, i) => w.findIndex((y) => y.es === x.es) === i)
  const S = (i: number) => s[i % s.length]
  const match = (ws: Word[]): Exercise => ({ kind: 'match', skill: 'vocab', prompt: 'Une las parejas', pairs: ws.map((x) => [x.en, x.es]), answer: '', ref: u.id })
  const gaps = w.map(gap).filter((x): x is Exercise => !!x).slice(0, 2)
  const q = shuffle(round === 1 ? u.quiz.slice(0, 5) : u.quiz).map((m) => fromMcq(m, u.id, 'grammar'))
  if (round === 1) return [match(uniq.slice(0, 5)), q[0], build(S(0), u.id, all), q[1], dictation(S(1), u.id), match(uniq.slice(5, 10)), speakIt(S(2), u.id), q[2], build(S(3), u.id, all), ...gaps, q[3], dictation(S(4), u.id), typeIt(S(5), u.id), speakIt(S(6), u.id), q[4], typeIt(S(7), u.id)]
  if (round === 2) return [match(uniq.slice(0, 5)), build(S(0), u.id, all), dictation(S(1), u.id), q[0], typeIt(S(2), u.id), speakIt(S(3), u.id), ...gaps, build(S(4), u.id, all), dictation(S(5), u.id), q[1], typeIt(S(6), u.id), speakIt(S(7), u.id), q[2], typeIt(S(0), u.id), dictation(S(3), u.id), q[3]]
  const t = UNIT_TENSE[u.id]
  return [...(t ? gymSet(t, 4, u.id) : pick(u.words, 4).map((x) => vocabMcq(x, u.words, true))), dictation(S(0), u.id), typeIt(S(1), u.id), speakIt(S(2), u.id), q[0], typeIt(S(3), u.id), dictation(S(4), u.id), speakIt(S(5), u.id), q[1], typeIt(S(6), u.id), speakIt(S(7), u.id), q[2], dictation(S(8), u.id), typeIt(S(9), u.id), q[3]]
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
export function skillExam(skill: Skill, level: Level, only?: string[]): ExamSpec {
  const us = at(UNITS, level).filter((u) => !only || only.includes(u.id)), ws = us.flatMap((u) => u.words), ss = shuffle(us.flatMap((u) => u.sentences.map((s) => ({ ...s, ref: u.id }))))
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

import a1 from '../content/a1'
import a2 from '../content/a2'
import b1 from '../content/b1'
import b2 from '../content/b2'
import c1 from '../content/c1'
import c2 from '../content/c2'
import more1 from '../content/more1'
import more2 from '../content/more2'
import plus1 from '../content/plus1'
import plus2 from '../content/plus2'
import ext1 from '../content/ext1'
import ext2 from '../content/ext2'
import ext3 from '../content/ext3'
import readings2 from '../content/readings2'
import readings3 from '../content/readings3'
import dialogues2 from '../content/dialogues2'
import dialogues3 from '../content/dialogues3'
import { THEMES } from '../content/vocab'
import { THEMES2 } from '../content/vocab2'
import readingsRaw from '../content/readings'
import dialoguesRaw from '../content/dialogues'
import { DECKS as RAW_DECKS } from '../content/decks'
import { SERIES } from '../content/extras'
import type { Dialogue, Level, Mcq, Reading, Unit, Word } from './types'

const blocks = (raw: string) => raw.trim().split(/\n(?=# )/).map((b) => b.split('\n').map((l) => l.trim()).filter(Boolean))
const cut = (s: string) => s.split('|').map((x) => x.trim())

function mcq(line: string): Mcq {
  const p = cut(line.slice(2))
  if (p.length < 4) throw new Error('Pregunta mal formada: ' + line)
  return { q: p[0], answer: p[1], options: p.slice(1, -1), why: p[p.length - 1] }
}
export function words(line: string, src: string): Word[] {
  return line.split(/;|\n/).map((w) => w.trim()).filter(Boolean).map((w) => {
    const i = w.indexOf('=')
    if (i < 0) throw new Error('Palabra mal formada: ' + w)
    const [es, ex] = w.slice(i + 1).split('::').map((x) => x.trim())
    return { en: w.slice(0, i).trim(), es, ex, src }
  })
}

function parseUnits(raw: string): Unit[] {
  return blocks(raw).map((ls) => {
    const [id, title, sub] = cut(ls[0].slice(2))
    const u: Unit = { id, level: id.slice(0, 2).toUpperCase() as Level, title, sub, notes: [], trap: '', words: [], sentences: [], quiz: [] }
    for (const l of ls.slice(1)) {
      if (l.startsWith('@ ')) u.notes.push(l.slice(2))
      else if (l.startsWith('! ')) u.trap = l.slice(2)
      else if (l.startsWith('v: ')) u.words = words(l.slice(3), id)
      else if (l.startsWith('s: ')) { const [en, es] = cut(l.slice(3)); u.sentences.push({ en, es }) }
      else if (l.startsWith('q: ')) u.quiz.push(mcq(l))
      else throw new Error('Línea desconocida: ' + l)
    }
    for (const w of u.words) w.ex = u.sentences.find((s) => hasWord(s.en, w.en))?.en
    return u
  })
}
export const hasWord = (text: string, w: string) => new RegExp(`(^|[^a-z])${w.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^a-z]|$)`).test(text.toLowerCase())

const more = new Map([more1, more2].flatMap(blocks).map((ls) => [ls[0].slice(2).trim(), ls.slice(1)]))
export const UNITS = [a1, a2, b1, b2, c1, c2, plus1, plus2, ext1, ext2, ext3].flatMap(parseUnits).sort((a, b) => a.id < b.id ? -1 : 1)
for (const u of UNITS) for (const l of more.get(u.id) ?? []) {
  if (l.startsWith('s: ')) { const [en, es] = cut(l.slice(3)); u.sentences.push({ en, es }) } else u.quiz.push(mcq(l))
}
export const unitById = (id: string) => UNITS.find((u) => u.id === id)

export const READINGS: Reading[] = [readingsRaw, readings2, readings3].flatMap(blocks).map((ls) => {
  const [id, level, cat, title] = cut(ls[0].slice(2))
  const r: Reading = { id, level: level as Level, cat, title, paras: [], words: [], quiz: [] }
  for (const l of ls.slice(1)) {
    if (l.startsWith('v: ')) r.words = words(l.slice(3), id)
    else if (l.startsWith('q: ')) r.quiz.push(mcq(l))
    else r.paras.push(l)
  }
  for (const w of r.words) w.ex = r.paras.join(' ').match(/[^.!?]+[.!?]+/g)?.find((s) => hasWord(s, w.en))?.trim()
  return r
})

export const DIALOGUES: Dialogue[] = [dialoguesRaw, dialogues2, dialogues3].flatMap(blocks).map((ls) => {
  const [id, level, title] = cut(ls[0].slice(2))
  const d: Dialogue = { id, level: level as Level, title, lines: [], quiz: [] }
  for (const l of ls.slice(1)) {
    if (l.startsWith('q: ')) d.quiz.push(mcq(l))
    else d.lines.push({ who: l[0] as 'A' | 'B', text: l.slice(3) })
  }
  return d
}).sort((a, b) => a.level.localeCompare(b.level))

export const DECKS = [...RAW_DECKS, ...THEMES, ...THEMES2].map((d) => ({ id: d.id, name: d.name, level: d.level as Level, words: words(d.raw, d.id) }))

export const GLOSSARY = new Map<string, Word>()
for (const w of [...UNITS.flatMap((u) => u.words), ...READINGS.flatMap((r) => r.words), ...DECKS.flatMap((d) => d.words), ...SERIES.flatMap((s) => words(s.vocab, 'series'))])
  if (!GLOSSARY.has(w.en.toLowerCase())) GLOSSARY.set(w.en.toLowerCase(), w)

/** Busca una palabra tal cual o por su forma base probable. */
export function lookup(raw: string): Word | undefined {
  const w = raw.toLowerCase().replace(/’/g, "'").replace(/'s$/, '')
  const tries = [w, w.replace(/ies$/, 'y'), w.replace(/es$/, ''), w.replace(/s$/, ''), w.replace(/ied$/, 'y'), w.replace(/ed$/, ''), w.replace(/d$/, ''), w.replace(/ing$/, ''), w.replace(/ing$/, 'e'), w.replace(/(.)\1(ed|ing)$/, '$1'), w.replace(/ly$/, '')]
  for (const t of tries) { const hit = GLOSSARY.get(t); if (hit) return hit }
}

/** Todas las formas inglesas que aparecen en el contenido: sirve para distinguir una errata de otra palabra real. */
export const LEXICON = new Set(
  [...UNITS.flatMap((u) => [...u.sentences.map((s) => s.en), ...u.words.map((w) => w.en)]), ...READINGS.flatMap((r) => r.paras), ...DIALOGUES.flatMap((d) => d.lines.map((l) => l.text))]
    .join(' ').toLowerCase().match(/[a-z]+/g) ?? [],
)

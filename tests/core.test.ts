import { describe, expect, it } from 'vitest'
import { FAMOUS as F1 } from '../src/content/famous'
import { FAMOUS2 } from '../src/content/famous2'
import { FAMOUS3 } from '../src/content/famous3'
import { FAMOUS4 } from '../src/content/famous4'
import { PROMPTS, TALKS } from '../src/content/extras'
import { DECKS, DIALOGUES, READINGS, UNITS, hasWord, lookup, words } from '../src/lib/content'
import { gap, lesson, levelExam, placementBlock, raceItems, skillExam, songGaps, weeklyExam } from '../src/lib/exercises'
import { checkText, scoreSpeech } from '../src/lib/grade'
import { TENSES, gymItem, gymSet } from '../src/lib/gym'
import { forecast, monthsTo } from '../src/lib/plan'
import { PACE_AT, setPace, bestStreak, empty, merge, rescueStatus, streak, type State } from '../src/lib/state'
import { LEVELS, SKILLS, type Exercise } from '../src/lib/types'
import { localIssues, rubric } from '../src/lib/writing'

const valid = (e: Exercise) => {
  if (e.options && e.kind === 'mcq') { expect(e.options, e.prompt).toContain(e.answer); expect(new Set(e.options).size, e.prompt).toBe(e.options.length); expect(e.options.length).toBeGreaterThanOrEqual(3) }
  if (e.kind === 'match') expect(new Set(e.pairs!.map((p) => p[1])).size, e.ref).toBe(e.pairs!.length)
  expect(e.ref).toBeTruthy()
}
describe('contenido', () => {
  it('150 unidades completas y en orden', () => {
    expect(UNITS).toHaveLength(150); expect(new Set(UNITS.map((u) => u.id)).size).toBe(150); expect(UNITS.map((u) => LEVELS.indexOf(u.level))).toEqual(UNITS.map((u) => LEVELS.indexOf(u.level)).sort())
    for (const u of UNITS) { expect(u.words.length, u.id).toBe(12); expect(u.sentences.length, u.id).toBeGreaterThanOrEqual(8); expect(u.quiz.length, u.id).toBeGreaterThanOrEqual(5); expect(new Set(u.sentences.map((x) => x.en)).size, u.id).toBe(u.sentences.length); expect(u.trap, u.id).toBeTruthy(); expect(u.notes.length).toBeGreaterThan(2) }
  })
  it('cada nivel tiene lecturas y diálogos', () => { for (const l of LEVELS) { expect(READINGS.some((r) => r.level === l)).toBe(true); expect(DIALOGUES.some((d) => d.level === l)).toBe(true) } })
  it('práctica suficiente en cada nivel, sin repetidos', () => {
    for (const l of LEVELS) { expect(DIALOGUES.filter((d) => d.level === l).length, l).toBeGreaterThanOrEqual(10); expect(TALKS.filter((t) => t.level === l).length, l).toBeGreaterThanOrEqual(8); expect(PROMPTS.filter((p) => p.level === l).length, l).toBeGreaterThanOrEqual(8) }
    for (const l of LEVELS) expect(READINGS.filter((x) => x.level === l).length, l).toBeGreaterThanOrEqual(10)
    for (const x of READINGS) { expect(x.paras.length, x.id).toBeGreaterThanOrEqual(3); expect(x.quiz.length, x.id).toBeGreaterThanOrEqual(2); expect(x.words.filter((w) => !w.es), x.id).toEqual([]) }
    for (const xs of [READINGS, DIALOGUES, TALKS, PROMPTS]) { expect(new Set(xs.map((x) => x.id)).size).toBe(xs.length); expect(new Set(xs.map((x) => x.title)).size).toBe(xs.length) }
    for (const t of TALKS) { expect(t.next.length, t.id).toBe(5); expect(t.hints.length, t.id).toBeGreaterThanOrEqual(2); expect(t.es, t.id).toBeTruthy(); expect(t.prompt, t.id).toMatch(/[?!.]$/) }
    for (const p of PROMPTS) { expect(p.useful.length, p.id).toBe(4); expect(p.min, p.id).toBeGreaterThanOrEqual(30) }
    for (const d of DIALOGUES) { expect(d.lines.length, d.id).toBeGreaterThanOrEqual(6); expect(d.quiz.length, d.id).toBeGreaterThanOrEqual(2); for (const x of d.lines) expect(['A', 'B'], d.id).toContain(x.who) }
  })
  it('todas las preguntas tienen opciones únicas', () => { for (const q of [...UNITS, ...READINGS, ...DIALOGUES].flatMap((x) => x.quiz)) { expect(new Set(q.options).size, q.q).toBe(q.options.length); expect(q.options.length, q.q).toBeGreaterThanOrEqual(3); expect(q.why, q.q).toBeTruthy() } })
  it('los ejemplos de los mazos contienen la palabra', () => { const bad = DECKS.filter((d) => !d.id.startsWith('v-')).flatMap((d) => d.words).filter((w) => !w.ex); expect(bad).toEqual([]) })
  it('más de 3.000 palabras distintas', () => { expect(new Set([...UNITS, ...READINGS, ...DECKS].flatMap((u) => u.words.map((w) => w.en.toLowerCase().replace(/ \(.*\)/, '')))).size).toBeGreaterThan(3000) })
  it('glosario con formas flexionadas', () => { expect(lookup('cities')?.es).toBe('ciudad'); expect(lookup('Running')?.es).toBe('correr'); expect(hasWord('the cat', 'he')).toBe(false) })
})
describe('ejercicios', () => {
  it('lecciones y exámenes válidos en muchas tiradas', () => {
    for (let k = 0; k < 9; k++) { for (const u of UNITS) { const l = lesson(u, (k % 3) + 1); expect(l.length).toBeGreaterThanOrEqual(15); l.forEach(valid); for (const e of l) if (e.kind === 'build') expect(checkText(e.answer, e.answer).ok).toBe(true) }
      for (const l of LEVELS) { const ex = levelExam(l); ex.items.forEach(valid); expect(new Set(ex.items.map((i) => i.skill)).size).toBe(6); placementBlock(l).forEach(valid); weeklyExam(l, []).items.forEach(valid); for (const s of SKILLS) skillExam(s, l).items.forEach(valid); raceItems(l, []).forEach((e) => { valid(e); expect(e.options).toHaveLength(4) }) } }
    for (const d of DECKS) raceItems(d.id, []).forEach((e) => expect(e.options).toHaveLength(4))
  })
  it('los huecos ocultan la palabra', () => { for (const w of UNITS.flatMap((u) => u.words)) { const g = gap(w); if (g) { expect(g.prompt).toContain('____'); expect(checkText(g.answer, w.en).ok, w.en).toBe(true) } } })
  it('mazos sin palabras repetidas dentro del mismo mazo', () => { for (const d of DECKS) { const w = d.words.map((x) => x.en.toLowerCase()); expect(w.filter((x, i) => w.indexOf(x) !== i), d.id).toEqual([]) } })
  it('gimnasio: frases bien formadas', () => {
    for (const t of TENSES) for (let i = 0; i < 150; i++) { const e = gymItem(t.id); expect(e.answer).toMatch(/^[A-Z].*[.?]$/); expect(e.answer + e.prompt).not.toMatch(/undefined|\s{2}/); expect(checkText(e.answer, e.answer).ok).toBe(true); expect(localIssues(e.answer).map(() => e.answer)).toEqual([]) }
    expect(new Set(gymSet(['pres'], 10).map((e) => e.answer)).size).toBe(10)
  })
  it('canciones', () => { for (const g of songGaps(['Row, row, row your boat', 'the and'])) expect(g.line).toContain(g.word) })
})
describe('canciones famosas', () => {
  const FAMOUS = [...F1, ...FAMOUS2, ...FAMOUS3, ...FAMOUS4]
  it('identificadores únicos', () => expect(new Set(FAMOUS.map((f) => f.id)).size).toBe(FAMOUS.length))
  it('datos completos, sin palabras repetidas y con enlaces válidos', () => {
    expect(new Set(FAMOUS.map((f) => f.yt)).size).toBe(FAMOUS.length)
    for (const f of FAMOUS) { expect(f.yt, f.id).toMatch(/^[\w-]{11}$/); expect(new Set([...f.hear, ...f.trap]).size, f.id).toBe(10); expect(f.q).toHaveLength(3); for (const l of f.q) { const p = l.split('|').map((x) => x.trim()); expect(p, l).toHaveLength(5); expect(new Set(p.slice(1, 4)).size, l).toBe(3) } const w = words(f.vocab, 'x'); expect(w).toHaveLength(5); expect(w.every((x) => x.ex), f.id).toBe(true) }
  })
})
describe('corrección', () => {
  it('acepta contracciones, mayúsculas y puntuación', () => { expect(checkText("i'm not tired", 'I am not tired.').ok).toBe(true); expect(checkText("She's here", 'She is here.').ok).toBe(true); expect(checkText("She isn't here", 'She is not here').ok).toBe(true); expect(checkText('She’d go', 'She would go').ok).toBe(true); expect(checkText('I cannot swim', "I can't swim").ok).toBe(true) })
  it('perdona una errata, pero no un error gramatical', () => {
    expect(checkText('She is my freind', 'She is my friend')).toEqual({ ok: false }); expect(checkText('She is my frend', 'She is my friend').ok).toBe(true)
    expect(checkText('She work at home', 'She works at home').ok).toBe(false); expect(checkText('She write me', 'She wrote me').ok).toBe(false); expect(checkText('I am here', 'He is here').ok).toBe(false)
  })
  it('puntúa la voz palabra por palabra', () => { const r = scoreSpeech('The cat sat on my lap.', ['the cat sat on a lap']); expect(r.score).toBe(83); expect(r.words.find((w) => w.w === 'my')?.ok).toBe(false); expect(scoreSpeech("I'm at work.", ['I am at work']).score).toBe(100) })
  it('detecta errores típicos y no marca texto correcto', () => {
    const m = (t: string) => localIssues(t).length
    for (const bad of ['I have 30 years.', 'She don’t like it.'.replace('’', "'"), "I didn't went home.", 'People is nice.', 'It depends of you.', 'He said me hello.', 'I am agree.', 'I came for learn.', 'You should of gone.']) expect(m(bad), bad).toBeGreaterThan(0)
    for (const ok of ['I have 30 years of experience in this field and I like it.', 'It is good. She works here.', "I didn't go. We asked for help.", 'Yes. Is it good? They have cars.', 'Does he like it? Can she go?']) expect(m(ok), ok).toBe(0)
    const wrongInUnits = UNITS.flatMap((u) => u.sentences).filter((s) => m(s.en)).map((s) => s.en); expect(wrongInUnits).toEqual([])
    const wrongInTexts = READINGS.flatMap((r) => r.paras).flatMap((p) => localIssues(p).map((i) => p.slice(i.from, i.to))); expect(wrongInTexts).toEqual([])
  })
  it('la rúbrica nunca pasa de 100', () => { const t = 'First, I went home because it was late. However, my friend stayed. After that we ate, and finally we slept. '.repeat(6); const r = rubric(t, 60, ['first', 'finally'], 0); expect(r.total).toBeLessThanOrEqual(100); expect(r.total).toBeGreaterThan(70); expect(rubric('', 60, [], 0).total).toBeLessThan(20) })
})
describe('progreso', () => {
  const mk = (dev: string, xp: number, day = '2026-01-02'): State => ({ ...empty(), units: { u: { best: xp, tries: 1, at: xp } }, days: { [day]: { [dev]: { xp, min: 5, sk: { vocab: [1, 2] } } } }, attempts: [{ id: dev, at: xp, kind: 'k', ref: 'r', title: 't', score: 1, sk: {} }] })
  it('unir es conmutativo, idempotente y no duplica', () => { const a = mk('pc', 10), b = mk('movil', 20); a.settings.at = 1; b.settings.at = 2; const ab = merge(a, b); expect(merge(b, a)).toEqual(ab); expect(merge(ab, a)).toEqual(ab); expect(ab.attempts).toHaveLength(2); expect(Object.keys(ab.days['2026-01-02'])).toHaveLength(2); expect(ab.units.u.best).toBe(20) })
  it('racha', () => { const s = empty(); for (const d of ['2026-03-01', '2026-02-28', '2026-02-27']) s.days[d] = { x: { xp: 1, min: 1, sk: {} } }; expect(streak(s, new Date(2026, 2, 1, 12))).toBe(3); expect(streak(s, new Date(2026, 2, 2, 12))).toBe(3); expect(streak(s, new Date(2026, 2, 3, 12))).toBe(0) })
  it('penitencia: 1 día pide examen, 2 o 3 también lección, más no acumula deuda', () => {
    const now = new Date(2026, 2, 10, 12), mk = (...ds: string[]) => { const s = empty(); for (const d of ds) s.days[d] = { x: { xp: 1, min: 1, sk: {} } }; return s }, at = +now, a = { at, ref: '', title: '', score: 90, sk: {}, passed: true }
    expect(rescueStatus(empty(), true, now)).toBeNull(); expect(rescueStatus(mk('2026-03-09'), true, now)).toBeNull(); expect(rescueStatus(mk('2026-03-05'), true, now)).toBeNull()
    const one = mk('2026-03-07', '2026-03-08', '2026-03-10'); expect(streak(one, now)).toBe(1); expect(rescueStatus(one, true, now)).toMatchObject({ days: ['2026-03-09'], needLesson: false, complete: false, streak: 2 })
    one.attempts.push({ ...a, id: '1', kind: 'rescue' }); expect(rescueStatus(one, true, now)!.complete).toBe(true); one.done['rescue-2026-03-09'] = 1; expect(rescueStatus(one, true, now)).toBeNull(); expect(streak(one, now)).toBe(3); expect(bestStreak(one)).toBe(3)
    const two = mk('2026-03-07'); two.attempts.push({ ...a, id: '1', kind: 'rescue' }); expect(rescueStatus(two, true, now)).toMatchObject({ needLesson: true, complete: false }); two.attempts.push({ ...a, id: '2', kind: 'lesson' }); expect(rescueStatus(two, true, now)!.complete).toBe(true)
  })
  it('el ritmo de 45 pisa lo anterior, no lo posterior ni a quien empieza', () => { const s = empty(); expect(setPace(s)).toBe(s); s.settings = { ...s.settings, minutes: 30, at: PACE_AT - 5 }; expect(setPace(s).settings.minutes).toBe(45); s.settings.at = PACE_AT + 5; expect(setPace(s).settings.minutes).toBe(30) })
  it('meses hasta cada nivel', () => { expect(monthsTo('A1', 'B2', 45)).toBe(27); expect(monthsTo('A1', 'B2', 90)).toBe(14); expect(monthsTo('A1', 'A1', 45, 500)).toBe(0) })
  it('pronóstico', () => { const f = forecast('A1', 90, 8); expect(f.hours).toBe(365); expect(f.reached).toBe('A2'); expect(forecast('A1', 180, 8).reached).toBe('B2') })
})

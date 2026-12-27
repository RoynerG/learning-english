import raw from '../content/verbs'
import type { Exercise, Level } from './types'

interface Verb { base: string; s3: string; past: string; part: string; ing: string; pres: string[]; pret: string[]; esPart: string; esGer: string; esInf: string; esFut: string; comps: [string, string][] }
const VERBS: Verb[] = raw.trim().split('\n').map((l) => {
  const f = l.split('|').map((x) => x.trim())
  if (f.length !== 12) throw new Error('Verbo mal formado: ' + l)
  return { base: f[0], s3: f[1], past: f[2], part: f[3], ing: f[4], pres: f[5].split(','), pret: f[6].split(','), esPart: f[7], esGer: f[8], esInf: f[9], esFut: f[10], comps: f[11].split(';').map((c) => c.split('=') as [string, string]) }
})
const SUBJ = [['I', 'Yo', 0], ['You', 'Tú', 1], ['He', 'Él', 2], ['She', 'Ella', 2], ['We', 'Nosotros', 3], ['They', 'Ellos', 4]] as const
type Form = '+' | '-' | '?'
const ESTAR = ['estoy', 'estás', 'está', 'estamos', 'están'], ESTABA = ['estaba', 'estabas', 'estaba', 'estábamos', 'estaban'], IR = ['voy', 'vas', 'va', 'vamos', 'van'], HE = ['he', 'has', 'ha', 'hemos', 'han'], HABIA = ['había', 'habías', 'había', 'habíamos', 'habían'], PUEDO = ['puedo', 'puedes', 'puede', 'podemos', 'pueden'], TENGO = ['tengo', 'tienes', 'tiene', 'tenemos', 'tienen'], DEBERIA = ['debería', 'deberías', 'debería', 'deberíamos', 'deberían'], SOLIA = ['solía', 'solías', 'solía', 'solíamos', 'solían'], FUT = ['é', 'ás', 'á', 'emos', 'án'], COND = ['ía', 'ías', 'ía', 'íamos', 'ían']
const be = (p: number, past = false) => (past ? (p === 0 || p === 2 ? 'was' : 'were') : p === 0 ? 'am' : p === 2 ? 'is' : 'are')
/** [auxiliar, auxiliar negativo, resto]; sin auxiliar en afirmativa si `plain` trae la forma conjugada. */
interface Tense { id: string; name: string; level: Level; long?: boolean; en: (v: Verb, p: number) => { aux: string; neg: string; rest: string; plain?: string }; es: (v: Verb, p: number) => string }
const have = (p: number) => (p === 2 ? 'has' : 'have')
export const TENSES: Tense[] = [
  { id: 'pres', name: 'Presente simple', level: 'A1', en: (v, p) => ({ aux: p === 2 ? 'does' : 'do', neg: p === 2 ? "doesn't" : "don't", rest: v.base, plain: p === 2 ? v.s3 : v.base }), es: (v, p) => v.pres[p] },
  { id: 'can', name: 'Can (poder)', level: 'A1', en: (v) => ({ aux: 'can', neg: "can't", rest: v.base }), es: (v, p) => `${PUEDO[p]} ${v.esInf}` },
  { id: 'cont', name: 'Presente continuo', level: 'A1', long: true, en: (v, p) => ({ aux: be(p), neg: be(p) + ' not', rest: v.ing }), es: (v, p) => `${ESTAR[p]} ${v.esGer}` },
  { id: 'past', name: 'Pasado simple', level: 'A2', en: (v) => ({ aux: 'did', neg: "didn't", rest: v.base, plain: v.past }), es: (v, p) => v.pret[p] },
  { id: 'going', name: 'Futuro con going to', level: 'A2', en: (v, p) => ({ aux: be(p), neg: be(p) + ' not', rest: 'going to ' + v.base }), es: (v, p) => `${IR[p]} a ${v.esInf}` },
  { id: 'will', name: 'Futuro con will', level: 'A2', en: (v) => ({ aux: 'will', neg: "won't", rest: v.base }), es: (v, p) => v.esFut + FUT[p] },
  { id: 'have', name: 'Have to (tener que)', level: 'A2', en: (v, p) => ({ aux: p === 2 ? 'does' : 'do', neg: p === 2 ? "doesn't" : "don't", rest: 'have to ' + v.base, plain: `${have(p)} to ${v.base}` }), es: (v, p) => `${TENGO[p]} que ${v.esInf}` },
  { id: 'should', name: 'Should (debería)', level: 'A2', en: (v) => ({ aux: 'should', neg: "shouldn't", rest: v.base }), es: (v, p) => `${DEBERIA[p]} ${v.esInf}` },
  { id: 'pcont', name: 'Pasado continuo', level: 'A2', long: true, en: (v, p) => ({ aux: be(p, true), neg: be(p, true) + ' not', rest: v.ing }), es: (v, p) => `${ESTABA[p]} ${v.esGer}` },
  { id: 'perf', name: 'Present perfect', level: 'B1', en: (v, p) => ({ aux: have(p), neg: have(p) + ' not', rest: v.part }), es: (v, p) => `${HE[p]} ${v.esPart}` },
  { id: 'pfcont', name: 'Present perfect continuo', level: 'B1', long: true, en: (v, p) => ({ aux: have(p), neg: have(p) + ' not', rest: 'been ' + v.ing }), es: (v, p) => `${HE[p]} estado ${v.esGer}` },
  { id: 'would', name: 'Would (condicional)', level: 'B1', en: (v) => ({ aux: 'would', neg: "wouldn't", rest: v.base }), es: (v, p) => v.esFut + COND[p] },
  { id: 'used', name: 'Used to (solía)', level: 'B1', long: true, en: (v) => ({ aux: 'did', neg: "didn't", rest: 'use to ' + v.base, plain: 'used to ' + v.base }), es: (v, p) => `${SOLIA[p]} ${v.esInf}` },
  { id: 'pperf', name: 'Pasado perfecto', level: 'B2', en: (v) => ({ aux: 'had', neg: 'had not', rest: v.part }), es: (v, p) => `${HABIA[p]} ${v.esPart}` },
  { id: 'shouldh', name: 'Should have (debería haber)', level: 'B2', en: (v) => ({ aux: 'should', neg: "shouldn't", rest: 'have ' + v.part }), es: (v, p) => `${DEBERIA[p]} haber ${v.esPart}` },
  { id: 'wouldh', name: 'Would have (habría)', level: 'B2', en: (v) => ({ aux: 'would', neg: "wouldn't", rest: 'have ' + v.part }), es: (v, p) => `${['habría', 'habrías', 'habría', 'habríamos', 'habrían'][p]} ${v.esPart}` },
]
/** Lecciones que trabajan un tiempo verbal concreto. */
export const UNIT_TENSE: Record<string, string[]> = { 'a1-04': ['pres'], 'a1-05': ['pres'], 'a1-07': ['can'], 'a1-08': ['pres'], 'a1-09': ['cont'], 'a1-15': ['pres', 'cont'], 'a2-01': ['past'], 'a2-02': ['past'], 'a2-03': ['past'], 'a2-04': ['going', 'will'], 'a2-07': ['have', 'should'], 'a2-08': ['pcont'], 'a2-09': ['perf'], 'a2-11': ['will'], 'b1-01': ['perf', 'past'], 'b1-02': ['pfcont'], 'b1-03': ['will'], 'b1-04': ['would'], 'b1-10': ['used'], 'b2-01': ['wouldh'], 'b2-02': ['pperf'], 'b2-07': ['shouldh'] }

const SHORT = new Set(['break', 'lose', 'find', 'see', 'choose', 'open', 'close', 'bring'])
const any = <T,>(xs: readonly T[]) => xs[Math.floor(Math.random() * xs.length)]
const cap = (s: string) => s[0].toUpperCase() + s.slice(1)
export function gymItem(tense: string, form?: Form, ref = 'gym'): Exercise {
  const t = TENSES.find((x) => x.id === tense)!, v = any(t.long ? VERBS.filter((x) => !SHORT.has(x.base)) : VERBS), [S, ES, p] = any(SUBJ), [cEn, cEs] = any(v.comps), f = form ?? any(['+', '+', '-', '-', '?'] as const), a = t.en(v, p), es = t.es(v, p), s = S === 'I' ? 'I' : S.toLowerCase()
  const en = f === '+' ? `${S} ${a.plain ?? `${a.aux} ${a.rest}`} ${cEn}.` : f === '-' ? `${S} ${a.neg} ${a.rest} ${cEn}.` : `${cap(a.aux)} ${s} ${a.rest} ${cEn}?`
  return { kind: 'type', skill: 'grammar', prompt: f === '?' ? `¿${ES} ${es} ${cEs}?` : `${ES} ${f === '-' ? 'no ' : ''}${es} ${cEs}.`, sub: `${t.name.toLowerCase()} con «${v.base}»`, answer: en, why: `${v.base} – ${v.past} – ${v.part}`, ref }
}
export function gymSet(tenses: string[], n = 10, ref?: string): Exercise[] {
  const out = new Map<string, Exercise>()
  for (let i = 0; out.size < n && i < n * 30; i++) { const e = gymItem(tenses[i % tenses.length], undefined, ref); out.set(e.answer, e) }
  return [...out.values()]
}

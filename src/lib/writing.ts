import { tokens } from './grade'

export interface Issue { from: number; to: number; msg: string; fix?: string }
/** Errores muy frecuentes de hispanohablantes. Funciona sin conexión. */
const RULES: [RegExp, string, string?][] = [
  [/\bi have (\d+|[a-z]+ty|twenty|thirty)([- ][a-z]+)? years\b(?! (of|ago|to|left|in|working))/gi, 'La edad va con «to be»: I am 30 years old.'],
  [/(?<=^|[.!?,;]\s*|\b(?:because|but|and|if|when|think)\s+)(he|she|it) (don't|have|do|go|want|need|like|work|live|say|know)\b/gi, 'Con he / she / it el presente lleva -s (doesn’t, has, goes…).'],
  [/\b(didn't|did not|doesn't|does not|don't) (went|saw|had|has|did|came|bought|took|made|was|were|got|said|thought|knew|worked|wanted|goes|works|likes)\b/gi, 'Después de did / does / do, el verbo va en forma base.'],
  [/\b(can|could|will|would|should|must|might) to\b/gi, 'Los modales van sin «to»: can go, should see.'],
  [/\bfor (learn|improve|study|work|make|have|get|be|see|go|do)\b/gi, 'La finalidad se expresa con «to» + verbo: to learn.'],
  [/\bpeople is\b/gi, '«People» es plural.', 'people are'],
  [/\b(informations|advices|furnitures|homeworks|equipments|softwares|knowledges)\b/gi, 'Es un nombre incontable: no lleva -s.'],
  [/\bdepend(s)? of\b/gi, 'Se dice «depend on».', 'depend$1 on'],
  [/\bdespite of\b/gi, '«Despite» no lleva «of».', 'despite'],
  [/\bmore (better|worse|easier|bigger|smaller|faster|cheaper)\b/gi, 'No combines «more» con -er.', '$1'],
  [/\b(said) (me|him|us|them)\b/gi, 'Usa «told» + persona, o «said to».', 'told $2'],
  [/\bi am agree\b|\bi'm agree\b/gi, '«Agree» ya es un verbo.', 'I agree'],
  [/\b(should|could|would|must|might) of\b/gi, 'Es «have», no «of».', '$1 have'],
  [/\bif i would\b/gi, 'Tras «if» usa pasado: If I had…'],
  [/\bi think that yes\b/gi, 'Se dice «I think so».', 'I think so'],
  [/\b(interested in|good at|thinking about|instead of|before|without) (learn|work|study|make|go|do|use|read|write|improve|play)\b/gi, 'Tras una preposición, el verbo lleva -ing.'],
  [/\bbecause (is|are|was|were)\b/gi, 'Falta el sujeto: because it is…', 'because it $1'],
  [/\bmarried with\b/gi, 'Se dice «married to».', 'married to'],
  [/\bi\b(?! ?\.)/g, '«I» siempre va en mayúscula.', 'I'],
  [/(^|[.!?]\s+)(is|are|was) (?!it\b|he\b|she\b|this\b|that\b|there\b|you\b|they\b|we\b|the\b|a\b|my\b|your\b|his\b|her\b|our\b|their\b|any\b)[a-z]+[^?]*?\./gim, 'Puede faltar el sujeto (It is…, There is…).'],
]
export function localIssues(text: string): Issue[] {
  const out: Issue[] = []
  for (const [re, msg, fix] of RULES) for (const m of text.matchAll(re)) out.push({ from: m.index, to: m.index + m[0].length, msg, fix: fix && m[0].replace(new RegExp(re.source, re.flags.replace('g', '')), fix) })
  return out.sort((a, b) => a.from - b.from)
}
const LINKERS = 'because,so,but,however,although,though,therefore,first,then,after that,finally,for example,for instance,also,in addition,moreover,while,whereas,despite,as a result,in conclusion,on the other hand,when,if,unless,since,until,nevertheless'.split(',')

export interface Rubric { total: number; parts: { name: string; score: number; max: number; tip: string }[]; words: number }
/** Nota orientativa basada en rasgos medibles. No juzga ideas ni estilo. */
export function rubric(text: string, min: number, useful: string[], errors: number): Rubric {
  const t = tokens(text), n = t.length, low = ' ' + text.toLowerCase().replace(/[’]/g, "'").replace(/[^a-z' ]+/g, ' ').replace(/\s+/g, ' ') + ' '
  const links = LINKERS.filter((l) => low.includes(` ${l} `)).length, used = useful.filter((u) => low.includes(` ${u.toLowerCase()} `)).length
  const uniq = n ? new Set(t).size / Math.min(n, 100 + n * 0.3) : 0, per100 = n ? (errors * 100) / n : 0
  const len = Math.min(1, n / min)
  const parts = [
    { name: 'Extensión', max: 25, score: Math.round(25 * len), tip: n < min ? `Faltan ${min - n} palabras.` : 'Cumples la extensión.' },
    { name: 'Corrección', max: 40, score: Math.round(40 * len * Math.max(0, 1 - per100 / 12)), tip: errors ? `${errors} posible${errors > 1 ? 's' : ''} error${errors > 1 ? 'es' : ''} detectado${errors > 1 ? 's' : ''}.` : 'No se detectaron errores.' },
    { name: 'Conectores', max: 20, score: Math.round(20 * Math.min(1, (links / 4) * 0.6 + (used / Math.max(1, useful.length)) * 0.4)), tip: `${links} conectores y ${used} de ${useful.length} expresiones sugeridas.` },
    { name: 'Variedad', max: 15, score: Math.round(15 * len * Math.min(1, uniq / 0.6)), tip: uniq < 0.45 ? 'Repites muchas palabras. Busca sinónimos.' : 'Buena variedad de palabras.' },
  ]
  return { total: parts.reduce((s, p) => s + p.score, 0), parts, words: n }
}

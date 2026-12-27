import { LEXICON } from './content'

const NUM: Record<string, string> = Object.fromEntries('zero one two three four five six seven eight nine ten eleven twelve'.split(' ').map((w, i) => [String(i), w]))
const SPELL: Record<string, string> = { colour: 'color', favourite: 'favorite', neighbour: 'neighbor', behaviour: 'behavior', apologised: 'apologized', realise: 'realize', cancelled: 'canceled', travelling: 'traveling', okay: 'ok', gonna: 'going to', wanna: 'want to', kinda: 'kind of', mum: 'mom', cannot: 'can not' }

/** Convierte una frase en tokens comparables: sin puntuación, con contracciones abiertas. */
export function tokens(s: string): string[] {
  return s.toLowerCase().replace(/[’`´]/g, "'")
    .replace(/\bwon't\b/g, 'will not').replace(/\bcan't\b/g, 'can not').replace(/\bshan't\b/g, 'shall not').replace(/n't\b/g, ' not')
    .replace(/'m\b/g, ' am').replace(/'re\b/g, ' are').replace(/'ll\b/g, ' will').replace(/'ve\b/g, ' have').replace(/'(s|d)\b/g, " '$1")
    .replace(/[^a-z0-9' ]+/g, ' ').split(/\s+/).map((t) => (t === "'s" || t === "'d" ? t : t.replace(/'/g, ''))).filter(Boolean)
    .map((t) => NUM[t] ?? SPELL[t] ?? t).join(' ').split(' ').filter(Boolean)
}
const LOOSE: Record<string, string[]> = { "'s": ['is', 'has', 'us'], "'d": ['would', 'had'] }
export const sameToken = (a: string, b: string) => a === b || !!LOOSE[a]?.includes(b) || !!LOOSE[b]?.includes(a)

export function lev(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const next = [i]
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
    row = next
  }
  return row[b.length]
}

/** Alinea dos listas de tokens (LCS) y dice qué palabras esperadas aparecieron en orden. */
export function align(expected: string[], got: string[]): boolean[] {
  const n = expected.length, m = got.length
  const t = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0))
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--)
    t[i][j] = sameToken(expected[i], got[j]) ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1])
  const hit = new Array<boolean>(n).fill(false)
  for (let i = 0, j = 0; i < n && j < m;) {
    if (sameToken(expected[i], got[j])) { hit[i] = true; i++; j++ } else if (t[i + 1][j] >= t[i][j + 1]) i++; else j++
  }
  return hit
}

export type Verdict = { ok: boolean; typo?: string }
/** Compara una respuesta escrita. Perdona UNA errata si no forma otra palabra inglesa conocida ni cambia la terminación. */
export function checkText(given: string, expected: string): Verdict {
  const g = tokens(given), e = tokens(expected)
  if (g.length !== e.length) return { ok: false }
  const bad = e.map((t, i) => i).filter((i) => !sameToken(e[i], g[i]))
  if (!bad.length) return { ok: true }
  if (bad.length > 1) return { ok: false }
  const a = e[bad[0]], b = g[bad[0]]
  if (a.length < 5 || lev(a, b) > 1 || LEXICON.has(b) || a.startsWith(b) || b.startsWith(a)) return { ok: false }
  return { ok: true, typo: a }
}

export interface SpeechResult { score: number; words: { w: string; ok: boolean }[]; heard: string }
export function scoreSpeech(expected: string, alternatives: string[]): SpeechResult {
  // Cada palabra visible puede ocupar varios tokens (I'm → i am).
  const shown = expected.split(/\s+/).filter((w) => /[a-z0-9]/i.test(w))
  let best: SpeechResult = { score: 0, words: shown.map((w) => ({ w, ok: false })), heard: alternatives[0] ?? '' }
  for (const alt of alternatives) {
    const per = shown.map(tokens), hit = align(per.flat(), tokens(alt))
    let k = 0
    const ws = shown.map((w, i) => ({ w, ok: per[i].map(() => hit[k++]).every(Boolean) }))
    const score = Math.round((100 * ws.filter((x) => x.ok).length) / ws.length)
    if (score > best.score) best = { score, words: ws, heard: alt }
  }
  return best
}

export function gradeName(score: number): string {
  return score >= 90 ? 'Sobresaliente' : score >= 80 ? 'Notable' : score >= 70 ? 'Aprobado' : score >= 50 ? 'Casi: a reforzar' : 'Por repasar'
}

import { gradeName } from '../lib/grade'
import { unitById, READINGS } from '../lib/content'
import { SKILLS, SKILL_NAME } from '../lib/types'
import { Meter } from './bits'
import { percent, tally, type Result } from './Player'

export const refName = (r: string) => unitById(r)?.title ?? READINGS.find((x) => x.id === r)?.title
export const refLink = (r: string) => (unitById(r) ? '#/unidad/' + r : READINGS.some((x) => x.id === r) ? '#/lectura/' + r : null)

/** Resultado con nota, desglose por habilidad y qué repasar. */
export function Report({ results, title, verdict, children }: { results: Result[]; title: string; verdict?: string; children?: React.ReactNode }) {
  const score = percent(results), t = tally(results), bad = results.filter((r) => r.ok === false), skipped = results.filter((r) => r.ok === null).length
  const weak = Object.entries(bad.reduce<Record<string, number>>((m, r) => { m[r.ex.ref] = (m[r.ex.ref] ?? 0) + 1; return m }, {})).filter(([r]) => refName(r) && refLink(r)).sort((a, b) => b[1] - a[1]).slice(0, 4)
  return <div className="player">
    <h1>{title}</h1>
    <div className="card stack"><div className="row"><span className="big-num num">{score}</span><div><strong>{gradeName(score)}</strong><p className="soft small">sobre 100{verdict ? ` • ${verdict}` : ''}</p></div></div>
      <div className="bars">{SKILLS.filter((s) => t[s]).map((s) => <div key={s}><span>{SKILL_NAME[s]}</span><Meter label={SKILL_NAME[s]} v={(100 * t[s]![0]) / t[s]![1]} /><span className="num soft">{t[s]![0]} de {t[s]![1]}</span></div>)}</div>
      {skipped > 0 && <p className="soft small">{skipped} ejercicio{skipped > 1 ? 's' : ''} de voz sin responder: no cuentan en la nota.</p>}</div>
    {weak.length > 0 && <div className="card stack tight"><h2>Qué repasar</h2><ul className="list">{weak.map(([r, n]) => <li key={r} className="row between"><a href={refLink(r)!}>{refName(r)}</a><span className="soft small">{n} fallo{n > 1 ? 's' : ''}</span></li>)}</ul></div>}
    {bad.length > 0 && <details className="card"><summary><strong>Ver mis {bad.length} fallos</strong></summary><ul className="list" style={{ marginTop: '1rem' }}>{bad.map((r, i) => <li key={i} className="stack tight"><span>{r.ex.kind === 'dictation' ? 'Dictado' : r.ex.prompt}</span>{r.given && <span className="small">Tu respuesta: <s>{r.given}</s></span>}<span className="small">Correcta: <strong>{r.ex.answer}</strong></span>{r.ex.why && <span className="soft small">{r.ex.why}</span>}</li>)}</ul></details>}
    <div className="row">{children}</div>
  </div>
}

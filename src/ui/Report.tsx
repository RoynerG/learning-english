import { gradeName } from '../lib/grade'
import { unitById, READINGS } from '../lib/content'
import { daySteps } from '../lib/today'
import { useStore } from '../lib/store'
import { SKILLS, SKILL_NAME } from '../lib/types'
import { useEffect } from 'react'
import { Meter } from './bits'
import { confetti, sfx } from './fx'
import { CountUp, Toto } from './Toto'
import { Coin } from '../pages/Profile'
import { coinGain, percent, tally, type Result } from './Player'

export const refName = (r: string) => unitById(r)?.title ?? READINGS.find((x) => x.id === r)?.title
export const refLink = (r: string) => (unitById(r) ? '#/unidad/' + r : READINGS.some((x) => x.id === r) ? '#/lectura/' + r : null)

/** Resultado con nota, desglose por habilidad y qué repasar. */
export function Report({ results, title, verdict, sticker, children }: { results: Result[]; title: string; verdict?: string; sticker?: string; children?: React.ReactNode }) {
  const score = percent(results), t = tally(results), bad = results.filter((r) => r.ok === false), skipped = results.filter((r) => r.ok === null).length
  const weak = Object.entries(bad.reduce<Record<string, number>>((m, r) => { m[r.ex.ref] = (m[r.ex.ref] ?? 0) + 1; return m }, {})).filter(([r]) => refName(r) && refLink(r)).sort((a, b) => b[1] - a[1]).slice(0, 4)
  useEffect(() => { if (score >= 70) { sfx('win'); confetti(80) } }, [score])
  const store = useStore(), gain = coinGain(), step = daySteps(store).find((x) => !x.done)
  const stars = score >= 90 ? 3 : score >= 70 ? 2 : score >= 50 ? 1 : 0
  return <div className="player">
    <div className="stack tight" style={{ justifyItems: 'center', textAlign: 'center' }}>{sticker ? <span className="popin" style={{ fontSize: '5rem', lineHeight: 1.1 }} role="img" aria-label="Sello nuevo">{sticker}</span> : <Toto size={130} mood={score >= 70 ? 'wow' : score >= 50 ? 'happy' : 'sad'} />}<h1>{title}</h1>{gain > 0 && <p className="popin row"><b>+</b><Coin n={gain} /></p>}<div className="stars" role="img" aria-label={`${stars} de 3 estrellas`}>{[1, 2, 3].map((n) => <i key={n} className={n <= stars ? 'on' : ''}>⭐</i>)}</div><div className="row" style={{ justifyContent: 'center' }}>{children}{step && <a className="btn" href={step.href}>Seguir mi día: {step.name.toLowerCase()}</a>}</div></div>
    <div className="card stack"><div className="row"><span className="big-num num"><CountUp to={score} /></span><div><strong>{gradeName(score)}</strong><p className="soft small">sobre 100{verdict ? ` • ${verdict}` : ''}</p></div></div>
      <div className="bars">{SKILLS.filter((s) => t[s]).map((s) => <div key={s}><span>{SKILL_NAME[s]}</span><Meter label={SKILL_NAME[s]} v={(100 * t[s]![0]) / t[s]![1]} /><span className="num soft">{t[s]![0]} de {t[s]![1]}</span></div>)}</div>
      {skipped > 0 && <p className="soft small">{skipped} ejercicio{skipped > 1 ? 's' : ''} de voz sin responder: no cuentan en la nota.</p>}</div>
    {weak.length > 0 && <div className="card stack tight"><h2>Qué repasar</h2><ul className="list">{weak.map(([r, n]) => <li key={r} className="row between"><a href={refLink(r)!}>{refName(r)}</a><span className="soft small">{n} fallo{n > 1 ? 's' : ''}</span></li>)}</ul></div>}
    {bad.length > 0 && <details className="card"><summary><strong>Ver mis {bad.length} fallos</strong></summary><ul className="list" style={{ marginTop: '1rem' }}>{bad.map((r, i) => <li key={i} className="stack tight"><span>{r.ex.kind === 'dictation' ? 'Dictado' : r.ex.prompt}</span>{r.given && <span className="small">Tu respuesta: <s>{r.given}</s></span>}<span className="small">Correcta: <strong>{r.ex.answer}</strong></span>{r.ex.why && <span className="soft small">{r.ex.why}</span>}</li>)}</ul></details>}
  </div>
}

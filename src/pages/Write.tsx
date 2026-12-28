import { useEffect, useState } from 'react'
import { PROMPTS } from '../content/extras'
import { aiReview, languageTool, useSync, type AiReview } from '../lib/api'
import { tokens } from '../lib/grade'
import { addAttempt, addTally, levelOpen, markDone, useStore } from '../lib/store'
import { useStudy } from '../lib/study'
import { localIssues, rubric, type Issue, type Rubric } from '../lib/writing'
import { Badge, Head, Meter, Say } from '../ui/bits'
import { Locked, MoreLocked } from '../ui/Lock'

export function Write({ id }: { id?: string }) {
  const s = useStore(), p = PROMPTS.find((x) => x.id === id)
  if (p && !levelOpen(s, p.level)) return <Locked level={p.level} back="#/practicar/escribir" />
  if (p) return <Editor key={p.id} p={p} />
  return <div className="stack"><Head back="#/practicar" title="Escribir" /><div className="grid">{PROMPTS.filter((x) => levelOpen(s, x.level)).map((x) => <a key={x.id} className="card tile" href={'#/practicar/escribir/' + x.id}><span className="row between"><Badge l={x.level} />{s.done[x.id] && <span className="small soft">Hecho ✓</span>}</span><h3>{x.title}</h3><span className="soft small">Desde {x.min} palabras</span></a>)}</div><MoreLocked items={PROMPTS} what="temas" /></div>
}
function Editor({ p }: { p: (typeof PROMPTS)[number] }) {
  useStudy()
  const K = 'anden.draft.' + p.id, accent = useStore().settings.accent, ai = useSync().ai, [t, setT] = useState(() => localStorage.getItem(K) ?? ''), [busy, setBusy] = useState(false), [res, setRes] = useState<{ text: string; issues: Issue[]; r?: Rubric; ai?: AiReview; warn?: string } | null>(null), n = tokens(t).length
  useEffect(() => { try { localStorage.setItem(K, t) } catch { /* sin espacio */ } }, [K, t])
  const check = async () => {
    setBusy(true); const text = t.trim(); let warn: string | undefined, a: AiReview | undefined, issues = localIssues(text)
    if (ai) try { a = await aiReview(p.task, text, p.level) } catch (e) { warn = (e as Error).message }
    if (!a) try { const lt = await languageTool(text, accent); issues = [...lt, ...issues.filter((x) => !lt.some((y) => x.from < y.to && y.from < x.to))].sort((x, y) => x.from - y.from) } catch { warn = 'No se pudo usar el corrector en línea. Solo se buscaron los errores más frecuentes.' }
    const r = a ? undefined : rubric(text, p.min, p.useful, issues.length), score = Math.max(0, Math.min(100, Math.round(a?.score ?? r!.total)))
    setRes({ text, issues, r, ai: a, warn }); setBusy(false); markDone(p.id); addTally('writing', Math.round(score / 20), 5, 20); addAttempt({ kind: 'writing', ref: p.id, title: `Redacción: ${p.title}`, score, sk: { writing: [Math.round(score / 20), 5] } })
  }
  const score = res && Math.round(res.ai?.score ?? res.r!.total)
  return <div className="stack"><Head back="#/practicar/escribir" title={p.title} sub={<><Badge l={p.level} /> {p.task}</>} /><p className="soft small">Intenta usar: <span lang="en">{p.useful.join(', ')}</span></p>
    <textarea className="field" lang="en" aria-label="Tu texto en inglés" spellCheck={false} value={t} maxLength={8000} onChange={(e) => setT(e.target.value)} /><div className="row between"><span className="num soft">{n} de {p.min} palabras</span><button className="btn go big" disabled={busy || n < 10} onClick={check}>{busy ? 'Revisando…' : 'Revisar y poner nota'}</button></div>
    {res && <section className="card stack" aria-live="polite"><div className="row"><span className="big-num num">{score}</span><p className="soft small">{res.ai ? `Nivel demostrado: ${res.ai.level}. Evaluado por IA.` : 'Nota orientativa: mide extensión, errores, conectores y variedad, no las ideas.'}</p></div>{res.warn && <p className="note">{res.warn}</p>}
      {res.ai ? <><p>{res.ai.summary}</p><ul className="list">{res.ai.issues.map((x, i) => <li key={i}><s lang="en">{x.original}</s> → <strong lang="en">{x.better}</strong><br /><span className="soft small">{x.why}</span></li>)}</ul><div><h3>Versión corregida</h3><p lang="en" style={{ whiteSpace: 'pre-wrap' }}>{res.ai.corrected}</p><Say text={res.ai.corrected} /></div><p className="note">{res.ai.next}</p></>
        : <><div className="bars">{res.r!.parts.map((x) => <div key={x.name}><span>{x.name}</span><Meter label={x.name} v={(100 * x.score) / x.max} /><span className="num soft small">{x.score} de {x.max}</span></div>)}</div><ul className="small soft">{res.r!.parts.map((x) => <li key={x.name}>{x.tip}</li>)}</ul><Marked text={res.text} issues={res.issues} />{res.issues.length > 0 && <ol className="list">{res.issues.map((x, i) => <li key={i}><s lang="en">{res.text.slice(x.from, x.to)}</s>{x.fix && <> → <strong lang="en">{x.fix}</strong></>}<br /><span className="soft small">{x.msg}</span></li>)}</ol>}</>}</section>}</div>
}
function Marked({ text, issues }: { text: string; issues: Issue[] }) {
  const out: React.ReactNode[] = []; let at = 0
  issues.forEach((x, i) => { if (x.from < at) return; out.push(text.slice(at, x.from), <span key={i} className="mark" title={x.msg}>{text.slice(x.from, x.to)}</span>); at = x.to }); out.push(text.slice(at))
  return <p lang="en" style={{ whiteSpace: 'pre-wrap', lineHeight: 1.8 }}>{out}</p>
}

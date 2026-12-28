import { ArrowRight, Check, Mic, Square, Volume2, X } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { DIALOGUES } from '../lib/content'
import { shuffle } from '../lib/exercises'
import { checkText, scoreSpeech, type SpeechResult } from '../lib/grade'
import { canRecognize, listen, speak, speakDialogue, stopSpeaking } from '../lib/speech'
import { coins } from '../lib/coins'
import { getState, record } from '../lib/store'
import { useStudy } from '../lib/study'
import type { Exercise, Skill } from '../lib/types'
import { Rich, Say } from './bits'
import { confetti, sfx } from './fx'
import { Toto } from './Toto'
import type { Tally } from '../lib/state'

let mark = 0
/** Monedas al empezar, para enseñar al final cuántas se ganaron. */
export const markCoins = () => { mark = coins(getState()) }
export const coinGain = () => Math.max(0, coins(getState()) - mark)
export interface Result { ex: Exercise; ok: boolean | null; given: string }
export const tally = (rs: Result[]) => { const t: Partial<Record<Skill, Tally>> = {}; for (const r of rs) if (r.ok !== null) { const x = (t[r.ex.skill] ??= [0, 0]); x[1]++; if (r.ok) x[0]++ } return t }
export const percent = (rs: Result[]) => { const v = rs.filter((r) => r.ok !== null); return v.length ? Math.round((100 * v.filter((r) => r.ok).length) / v.length) : 0 }

type Ans = { ok: boolean | null; given: string; note?: string }

export function Player({ items, exam, minutes, title, onFinish, onExit }: { items: Exercise[]; exam?: boolean; minutes?: number; title: string; onFinish: (r: Result[]) => void; onExit: () => void }) {
  useStudy()
  const [queue, setQueue] = useState(items), [i, setI] = useState(0), [ans, setAns] = useState<Ans | null>(null), [left, setLeft] = useState((minutes ?? 0) * 60)
  const combo = useRef(0), results = useRef<Result[]>([]), ended = useRef(false), ex = queue[i]
  const finish = useCallback(() => { if (ended.current) return; ended.current = true; stopSpeaking(); if (exam) for (const r of results.current) if (r.ok !== null) record(r.ex, r.ok, r.given); onFinish(results.current) }, [exam, onFinish])
  useEffect(() => { markCoins(); return () => stopSpeaking() }, [])
  useEffect(() => {
    if (!minutes) return
    const end = Date.now() + minutes * 60000
    const t = setInterval(() => { const s = Math.max(0, Math.round((end - Date.now()) / 1000)); setLeft(s); if (!s) { clearInterval(t); for (const q of items.slice(results.current.length)) results.current.push({ ex: q, ok: false, given: '(sin responder)' }); finish() } }, 1000)
    return () => clearInterval(t)
  }, [minutes, items, finish])

  const next = useCallback(() => { setAns(null); if (i + 1 >= queue.length) finish(); else setI(i + 1) }, [i, queue.length, finish])
  const answer = (a: Ans) => {
    if (ans || ended.current) return
    if (i < items.length) results.current.push({ ex, ok: a.ok, given: a.given })
    if (exam) { sfx('pop'); next(); return }
    if (a.ok) { combo.current++; sfx('ok'); if (combo.current % 5 === 0) { confetti(36); a = { ...a, note: `¡${combo.current} seguidas!` } } } else if (a.ok === false) { combo.current = 0; sfx('no') }
    if (a.ok !== null) record(ex, a.ok, a.given)
    if (a.ok === false && i < items.length) setQueue((q) => [...q, ex])
    setAns(a)
  }
  const accept = () => { const r = results.current.at(-1); if (r && r.ex === ex) r.ok = true; record(ex, true); setQueue((q) => (i < items.length ? q.slice(0, -1) : q)); setAns({ ...ans!, ok: true }) }

  return <div className={'player' + (ex.passage ? ' wide' : '')}>
    <div className="row"><button className="btn icon quiet" aria-label="Salir" onClick={() => { if (!results.current.length || confirm(exam ? '¿Salir del examen? Se perderán tus respuestas.' : '¿Salir de la lección?')) onExit() }}><X /></button>
      <div className="ride grow" role="progressbar" aria-label={title} aria-valuenow={i} aria-valuemax={queue.length}><div className="meter"><i style={{ width: `${(100 * i) / queue.length}%` }} /></div><span style={{ position: 'absolute', inset: '0 1.4rem' }}><RideToto at={(100 * i) / queue.length} mood={ans ? (ans.ok ? 'wow' : 'sad') : 'happy'} /></span></div>
      <span className="num soft small">{minutes ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : `${i + 1}/${queue.length}`}</span></div>
    {!exam && i >= items.length && <p className="note small">Repaso de una respuesta que fallaste.</p>}
    <div key={i} className="enter"><Item ex={ex} done={ans} onAnswer={answer} /></div>
    {ans && <Feedback ex={ex} ans={ans} next={next} accept={accept} />}
  </div>
}

function RideToto({ at, mood }: { at: number; mood: 'happy' | 'wow' | 'sad' }) { return <span style={{ position: 'absolute', left: `${at}%`, bottom: 0, transition: 'left 0.6s cubic-bezier(.34,1.56,.64,1)' }}><Toto size={44} mood={mood} /></span> }
const YAY = ['¡Correcto!', '¡Muy bien!', '¡Genial!', '¡Eso es!', '¡Perfecto!']
function Feedback({ ex, ans, next, accept }: { ex: Exercise; ans: Ans; next: () => void; accept: () => void }) {
  const b = useRef<HTMLButtonElement>(null)
  useEffect(() => { b.current?.focus() }, [])
  const showAnswer = ans.ok === false && ex.kind !== 'mcq' && ex.kind !== 'speak' && ex.kind !== 'match'
  const [yay] = useState(() => YAY[Math.floor(Math.random() * YAY.length)])
  return <div className={`note fb ${ans.ok ? 'ok popin' : ans.ok === false ? 'no enter' : ''}`} role="status"><Toto size={76} mood={ans.ok ? 'wow' : ans.ok === false ? 'sad' : 'happy'} /><div className="stack tight">
    <strong>{ans.ok ? yay : ans.ok === false ? 'Todavía no' : 'Omitido, no cuenta para tu nota'}</strong>
    {showAnswer && <p lang="en">{ex.answer}</p>}{ans.note && <p>{ans.note}</p>}{ex.why && <p><Rich t={ex.why} /></p>}
    <div className="row"><button ref={b} className="btn go" onClick={next}>Continuar<ArrowRight size={18} /></button>{ex.kind !== 'speak' && ex.kind !== 'match' && <Say text={ex.audio && !ex.audio.startsWith('@') ? ex.audio : /[a-z]/i.test(ex.answer) && ex.kind !== 'mcq' ? ex.answer : ex.prompt.includes('___') ? ex.prompt.replace(/_{2,}/, ex.answer) : ex.answer} />}
      {ans.ok === false && ex.kind === 'type' && <button className="btn quiet" onClick={accept}>Mi respuesta también vale</button>}</div>
  </div></div>
}

function Item({ ex, done, onAnswer }: { ex: Exercise; done: Ans | null; onAnswer: (a: Ans) => void }) {
  const instr = { mcq: 'Elige la respuesta correcta', build: 'Ordena las palabras en inglés', type: 'Escribe en inglés', dictation: 'Escribe lo que oyes', speak: 'Lee en voz alta', gap: 'Completa el hueco', match: 'Une las parejas' }[ex.kind]
  return <section className="stack" aria-label={instr}>
    <p className="soft">{instr}</p>
    {ex.passage && <div className="card passage"><div className="prose" lang="en">{ex.passage.map((p, i) => <p key={i}>{p}</p>)}</div></div>}
    {ex.audio && ex.kind !== 'speak' && <Audio src={ex.audio} auto={ex.kind === 'dictation'} />}
    {ex.kind === 'mcq' && <><p className="ask">{ex.prompt}</p><Options ex={ex} done={done} onAnswer={onAnswer} /></>}
    {ex.kind === 'build' && <><p className="ask">{ex.prompt}</p><Build ex={ex} done={done} onAnswer={onAnswer} /></>}
    {(ex.kind === 'type' || ex.kind === 'dictation' || ex.kind === 'gap') && <><p className="ask" lang={ex.kind === 'gap' ? 'en' : 'es'}>{ex.kind === 'dictation' ? '' : ex.prompt}</p>{ex.sub && <p className="soft">Pista: {ex.sub}</p>}<Typed ex={ex} done={done} onAnswer={onAnswer} /></>}
    {ex.kind === 'speak' && <><SpeakBox target={ex.answer} sub={ex.sub} locked={!!done} onResult={(r) => onAnswer(r ? { ok: r.score >= 70, given: r.heard, note: `Se entendió el ${r.score} % de las palabras.` } : { ok: null, given: '' })} /></>}
    {ex.kind === 'match' && <Match pairs={ex.pairs!} onDone={(miss) => onAnswer({ ok: miss <= 1, given: '', note: miss ? `${miss} intento${miss > 1 ? 's' : ''} fallido${miss > 1 ? 's' : ''}.` : undefined })} />}
  </section>
}
export function Audio({ src, auto }: { src: string; auto?: boolean }) {
  const d = src.startsWith('@') ? DIALOGUES.find((x) => x.id === src.slice(1)) : undefined
  const play = (slow = false) => (d ? speakDialogue(d.lines, undefined, slow) : speak(src, slow))
  useEffect(() => { if (auto) void speak(src) }, [auto, src])
  return <div className="row"><button className="btn big" onClick={() => play()}><Volume2 />{d ? 'Escuchar el diálogo' : 'Escuchar'}</button><button className="btn" onClick={() => play(true)}>Despacio</button></div>
}
function Options({ ex, done, onAnswer }: { ex: Exercise; done: Ans | null; onAnswer: (a: Ans) => void }) {
  useEffect(() => { const k = (e: KeyboardEvent) => { const n = Number(e.key) - 1; if (!done && ex.options![n] !== undefined) { e.preventDefault(); onAnswer({ ok: ex.options![n] === ex.answer, given: ex.options![n] }) } }; addEventListener('keydown', k); return () => removeEventListener('keydown', k) })
  return <div className="opts">{ex.options!.map((o) => <button key={o} className={`opt ${done ? (o === ex.answer ? 'ok' : o === done.given ? 'no' : '') : ''}`} disabled={!!done} onClick={() => onAnswer({ ok: o === ex.answer, given: o })}>{o}</button>)}</div>
}
function Build({ ex, done, onAnswer }: { ex: Exercise; done: Ans | null; onAnswer: (a: Ans) => void }) {
  const [sel, setSel] = useState<number[]>([]), o = ex.options!
  return <><div className="slots" lang="en">{sel.map((k) => <button key={k} className="chip" disabled={!!done} style={{ opacity: 1 }} onClick={() => setSel(sel.filter((x) => x !== k))}>{o[k]}</button>)}</div>
    <div className="chips" lang="en">{o.map((w, k) => <button key={k} className="chip" disabled={sel.includes(k) || !!done} onClick={() => setSel([...sel, k])}>{w}</button>)}</div>
    {!done && <button className="btn go big" disabled={!sel.length} onClick={() => { const g = sel.map((k) => o[k]).join(' '); onAnswer({ ok: checkText(g, ex.answer).ok, given: g }) }}>Comprobar</button>}</>
}
function Typed({ ex, done, onAnswer }: { ex: Exercise; done: Ans | null; onAnswer: (a: Ans) => void }) {
  const [t, setT] = useState('')
  return <form className="stack" onSubmit={(e) => { e.preventDefault(); if (!t.trim() || done) return; const v = checkText(t, ex.answer); onAnswer({ ok: v.ok, given: t.trim(), note: v.typo && `Cuida la ortografía: ${v.typo}` }) }}>
    <input className="field" lang="en" autoFocus autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} aria-label="Tu respuesta" value={t} onChange={(e) => setT(e.target.value)} readOnly={!!done} />
    {!done && <button className="btn go big" disabled={!t.trim()}>Comprobar</button>}</form>
}
function Match({ pairs, onDone }: { pairs: [string, string][]; onDone: (miss: number) => void }) {
  const right = useMemo(() => shuffle(pairs.map((p) => p[1])), [pairs]), [l, setL] = useState<string | null>(null), [r, setR] = useState<string | null>(null), [hit, setHit] = useState<string[]>([]), miss = useRef(0), [bad, setBad] = useState(false)
  const tryPair = (a: string | null, b: string | null) => {
    setL(a); setR(b); setBad(false)
    if (!a || !b) return
    if (pairs.some((p) => p[0] === a && p[1] === b)) { const h = [...hit, a, b]; setHit(h); sfx('pop'); if (h.length === pairs.length * 2) onDone(miss.current) } else { miss.current++; setBad(true) }
    setL(null); setR(null)
  }
  return <><div className="two"><div className="opts" lang="en">{pairs.map(([a]) => <button key={a} className={`opt ${hit.includes(a) ? 'ok' : ''}`} disabled={hit.includes(a)} aria-pressed={l === a} onClick={() => { void speak(a); tryPair(a, r) }}>{a}</button>)}</div>
    <div className="opts">{right.map((b) => <button key={b} className={`opt ${hit.includes(b) ? 'ok' : ''}`} disabled={hit.includes(b)} aria-pressed={r === b} onClick={() => tryPair(l, b)}>{b}</button>)}</div></div>{bad && <p className="note no" role="status">Esa pareja no es. Prueba otra.</p>}</>
}

/** Lee la frase, la reconoce y marca palabra por palabra lo que se entendió. */
export function SpeakBox({ target, sub, locked, onResult }: { target: string; sub?: string; locked?: boolean; onResult: (r: SpeechResult | null) => void }) {
  const [live, setLive] = useState(false), [partial, setPartial] = useState(''), [res, setRes] = useState<SpeechResult | null>(null), [err, setErr] = useState(''), h = useRef<{ stop: () => void } | null>(null)
  useEffect(() => () => h.current?.stop(), [])
  const start = async () => { setErr(''); setRes(null); setPartial(''); setLive(true); const s = listen(setPartial); h.current = s; try { setRes(scoreSpeech(target, await s.result)) } catch (e) { setErr((e as Error).message) } setLive(false) }
  return <div className="stack">
    <p className="ask said" lang="en">{res ? res.words.map((w, i) => <span key={i} className={w.ok ? 'y' : 'n'}>{w.w} </span>) : target}</p>{sub && <p className="soft">{sub}</p>}
    <div className="row"><Say text={target} /><Say text={target} slow />
      {canRecognize() && !locked && <button className={`btn big ${live ? 'live' : 'go'}`} onClick={() => (live ? h.current?.stop() : start())}>{live ? <><Square size={18} />Parar</> : <><Mic />{res ? 'Repetir' : 'Hablar'}</>}</button>}</div>
    {live && <p className="soft" role="status">{partial || 'Escuchando…'}</p>}
    {!canRecognize() && <p className="note">Este navegador no reconoce voz. Usa Chrome, Edge o Safari para recibir nota.</p>}
    {err && <p className="note no" role="alert">{err}</p>}
    {res && !locked && <div className="row"><strong className="num">{res.score} %</strong><button className="btn go" onClick={() => onResult(res)}><Check size={18} />Usar este intento</button></div>}
    {!res && !live && !locked && <button className="btn quiet" onClick={() => onResult(null)}>Ahora no puedo hablar</button>}
  </div>
}

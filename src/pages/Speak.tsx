import { Mic, Square } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { SOUNDS as BASE_SOUNDS, TALKS } from '../content/extras'
import { MORE_SOUNDS, RHYTHM, STRESS, TWISTERS } from '../content/speech'
import { aiTalk, useSync, type AiTurn } from '../lib/api'
import { UNITS } from '../lib/content'
import { shuffle } from '../lib/exercises'
import { tokens } from '../lib/grade'
import { canRecognize, canRecord, listen, recorder, speak } from '../lib/speech'
import { addTally, currentLevel, levelOpen, markDone, useStore } from '../lib/store'
import { useStudy } from '../lib/study'
import { localIssues } from '../lib/writing'
import type { Level } from '../lib/types'
import { Badge, Head, Say, Tabs } from '../ui/bits'
import { LevelTabs, Locked, MoreLocked } from '../ui/Lock'
import { SpeakBox } from '../ui/Player'

const SOUNDS = [...BASE_SOUNDS, ...MORE_SOUNDS]
export function Speak({ id }: { id?: string }) {
  const [tab, setTab] = useState<'sound' | 'rhythm' | 'twist' | 'shadow' | 'talk'>(id ? 'talk' : 'sound')
  return <div className="stack"><Head back="#/practicar" title="Hablar" sub="La nota mide qué palabras se entendieron. Para afinar un sonido, compárate con el modelo." /><Tabs value={tab} set={setTab} items={[['sound', 'Sonidos'], ['rhythm', 'Ritmo y acento'], ['twist', 'Trabalenguas'], ['shadow', 'Imitar frases'], ['talk', 'Conversación']]} />{tab === 'sound' ? <Sounds /> : tab === 'rhythm' ? <Rhythm /> : tab === 'twist' ? <Twist /> : tab === 'shadow' ? <Shadow /> : <Talks id={id} />}</div>
}
function Sounds() {
  const s = useStore(), [i, setI] = useState<number | null>(null), [quiz, setQuiz] = useState<{ say: string; opts: string[] } | null>(null), [msg, setMsg] = useState(''), [n, setN] = useState(0)
  useStudy(i !== null)
  if (i === null) return <div className="grid">{SOUNDS.map((x, k) => <button key={x.id} className="card tile" onClick={() => setI(k)}><strong style={{ fontSize: '1.25rem' }}>{x.ipa}</strong><h3>{x.name}</h3>{s.done['snd-' + x.id] && <span className="small soft">Practicado ✓</span>}</button>)}</div>
  const x = SOUNDS[i], ask = () => { const p = x.pairs[Math.floor(Math.random() * x.pairs.length)], w = p[Math.random() < 0.5 ? 0 : 1]; setMsg(''); setQuiz({ say: w, opts: [...p] }); void speak(w) }
  return <div className="stack"><button className="btn quiet" style={{ justifySelf: 'start' }} onClick={() => { setI(null); setQuiz(null); setMsg('') }}>← Todos los sonidos</button><section className="card stack"><h2>{x.ipa} {x.name}</h2><p>{x.tip}</p><ul className="list">{x.pairs.map(([a, b]) => <li key={a} className="row"><Say text={a} label={a} /><Say text={b} label={b} /></li>)}</ul></section>
    <section className="card stack"><h2>¿Cuál oyes?</h2><div className="row"><button className="btn go" onClick={ask}>{quiz ? 'Otra palabra' : 'Empezar'}</button>{quiz && <Say text={quiz.say} />}</div>{quiz && <div className="two" lang="en">{quiz.opts.map((o) => <button key={o} className="opt" disabled={!!msg} onClick={() => { const ok = o === quiz.say; addTally('listening', ok ? 1 : 0, 1, ok ? 2 : 0); setMsg(ok ? 'Correcto' : `Era «${quiz.say}»`) }}>{o}</button>)}</div>}{msg && <p role="status">{msg}</p>}</section>
    <section className="card stack"><h2>Dilo tú</h2><SpeakBox key={x.id + n} target={x.phrases[n % x.phrases.length]} onResult={(r) => { if (r) { addTally('speaking', r.score >= 70 ? 1 : 0, 1, 3); markDone('snd-' + x.id); markDone('pron') } setN(n + 1) }} /><Compare /></section></div>
}
function Rhythm() {
  useStudy()
  return <div className="stack">{RHYTHM.map((r) => <section key={r.title} className="card stack tight"><h2>{r.title}</h2><p>{r.tip}</p><ul className="list">{r.lines.map(([t, h], i) => <li key={i} className="row"><Say text={t} /><Say text={t} slow /><span className="grow"><b lang="en">{t}</b><br /><span className="soft">{h}</span></span></li>)}</ul></section>)}
    <h2>¿Dónde va el acento?</h2>{STRESS.map((g) => <section key={g.rule} className="card stack tight"><h3>{g.rule}</h3><p>{g.tip}</p><ul className="list">{g.words.map(([w, h]) => <li key={w} className="row"><Say text={w} /><span className="grow"><b lang="en">{w}</b><br /><span className="soft">{h}</span></span></li>)}</ul></section>)}</div>
}
function Twist() {
  useStudy()
  const s = useStore(), [i, setI] = useState(0), open = TWISTERS.filter((x) => levelOpen(s, x.level)), t = open[i % open.length]
  return <section className="card stack"><div className="row"><Badge l={t.level} /><span className="soft">{t.focus}</span></div><p className="soft">Primero despacio y claro. Luego cada vez más rápido.</p><SpeakBox key={i} target={t.text} onResult={(r) => { if (r) { addTally('speaking', r.score >= 70 ? 1 : 0, 1, 4); markDone('pron') } setI(i + 1) }} /><Compare key={'t' + i} /><MoreLocked items={TWISTERS} what="trabalenguas" /></section>
}
/** Grabadora: escucha tu propia voz junto al modelo. */
function Compare() {
  const [url, setUrl] = useState(''), [rec, setRec] = useState<Awaited<ReturnType<typeof recorder>> | null>(null), [err, setErr] = useState(''), live = useRef(rec); live.current = rec
  useEffect(() => () => { void live.current?.stop() }, []); useEffect(() => () => { if (url) URL.revokeObjectURL(url) }, [url])
  if (!canRecord()) return null
  return <div className="stack tight"><div className="row"><button className={`btn ${rec ? 'live' : ''}`} onClick={async () => { setErr(''); if (rec) { setUrl(await rec.stop()); setRec(null) } else try { setRec(await recorder()) } catch { setErr('No hay permiso para usar el micrófono.') } }}>{rec ? <><Square size={18} />Parar grabación</> : <><Mic size={18} />Grabarme para comparar</>}</button>{url && <audio controls src={url} />}</div>{err && <p className="note no">{err}</p>}</div>
}
function Shadow() {
  useStudy()
  const s = useStore(), [level, setLevel] = useState<Level>(currentLevel(s)), [list, setList] = useState(() => shuffle(UNITS.filter((u) => u.level === currentLevel(s)).flatMap((u) => u.sentences))), [n, setN] = useState(0), x = list[n % list.length]
  return <div className="stack"><LevelTabs value={level} set={(l) => { setLevel(l); setN(0); setList(shuffle(UNITS.filter((u) => u.level === l).flatMap((u) => u.sentences))) }} /><section className="card stack"><p className="soft">Escucha, y repite imitando el ritmo y la entonación.</p><SpeakBox key={x.en} target={x.en} sub={x.es} onResult={(r) => { if (r) addTally('speaking', r.score >= 70 ? 1 : 0, 1, 3); setN(n + 1) }} /><Compare key={'c' + n} /></section></div>
}
function Talks({ id }: { id?: string }) {
  const s = useStore(), [open, setOpen] = useState(id), t = TALKS.find((x) => x.id === open)
  if (t && !levelOpen(s, t.level)) return <Locked level={t.level} back="#/practicar/hablar" />
  if (t) return <Talk key={t.id} t={t} back={() => setOpen(undefined)} />
  return <div className="stack"><div className="grid">{TALKS.filter((x) => levelOpen(s, x.level)).map((x) => <button key={x.id} className="card tile" onClick={() => setOpen(x.id)}><span className="row between"><Badge l={x.level} />{s.done[x.id] && <span className="small soft">Hecho ✓</span>}</span><h3 lang="en">{x.title}</h3></button>)}</div><MoreLocked items={TALKS} what="conversaciones" /></div>
}
type Turn = { role: 'user' | 'assistant'; content: string; fix?: AiTurn; notes?: string[] }
const FOLLOW = ['Interesting. Can you give me an example?', 'Why do you think that is?', 'What happened next?', 'And how did you feel about it?', 'What would you do differently?', 'Can you explain that in more detail?']
function Talk({ t, back }: { t: (typeof TALKS)[number]; back: () => void }) {
  useStudy()
  const ai = useSync().ai, [turns, setTurns] = useState<Turn[]>([{ role: 'assistant', content: t.prompt }]), [live, setLive] = useState(false), [part, setPart] = useState(''), [txt, setTxt] = useState(''), [err, setErr] = useState(''), [busy, setBusy] = useState(false), h = useRef<{ stop: () => void } | null>(null), alive = useRef(true)
  useEffect(() => { alive.current = true; void speak(t.prompt); return () => { alive.current = false; h.current?.stop() } }, [t.prompt])
  const mine = turns.filter((x) => x.role === 'user'), nWords = mine.reduce((n, x) => n + tokens(x.content).length, 0)
  const send = async (content: string) => {
    if (!content.trim() || busy) return
    const notes = localIssues(content).filter((x) => x.fix !== 'I').map((x) => x.msg), hist: Turn[] = [...turns, { role: 'user', content, notes }]
    setTurns(hist); setTxt(''); setErr(''); addTally('speaking', notes.length ? 0 : 1, 1, 5); if (mine.length + 1 >= 3) markDone(t.id)
    let reply = FOLLOW[mine.length % FOLLOW.length]
    if (ai) { setBusy(true); try { const r = await aiTalk(`${t.title}. Tu primera frase, ya dicha, fue: "${t.prompt}"`, t.level, hist.slice(1).slice(-21).map(({ role, content }) => ({ role, content }))); if (!alive.current) return; hist[hist.length - 1].fix = r; reply = r.reply } catch (e) { if (!alive.current) return; setErr((e as Error).message + ' Seguimos con preguntas guiadas.') } setBusy(false) }
    setTurns([...hist, { role: 'assistant', content: reply }]); void speak(reply)
  }
  const talk = async () => { setErr(''); setPart(''); setLive(true); const l = listen(setPart, true); h.current = l; try { const r = await l.result; if (alive.current) { setLive(false); await send(r[0]) } } catch (e) { setErr((e as Error).message) } setLive(false) }
  return <div className="stack"><button className="btn quiet" style={{ justifySelf: 'start' }} onClick={back}>← Todas las conversaciones</button><div className="row"><Badge l={t.level} /><h2 lang="en">{t.title}</h2></div><p className="soft">{ai ? 'Conversación con IA: responde a lo que dices y corrige cada turno.' : 'Conversación guiada: preguntas fijas y avisos de errores frecuentes. Con la IA activada, las respuestas se adaptan a ti.'}</p>
    <div className="card stack" aria-live="polite">{turns.map((x, i) => <div key={i} className="stack tight"><div className={`bubble ${x.role === 'user' ? 'me' : ''}`} lang="en">{x.content}</div>{x.fix?.correction && <p className="small">Mejor: <strong lang="en">{x.fix.correction}</strong> <span className="soft">{x.fix.tip}</span></p>}{!x.fix && x.notes?.map((n, k) => <p key={k} className="small soft">{n}</p>)}</div>)}{live && <div className="bubble me" lang="en">{part || '…'}</div>}{busy && <p className="soft">Pensando…</p>}</div>
    <p className="soft small">Ideas: <span lang="en">{t.hints.join('  ')}</span></p>{err && <p className="note no" role="alert">{err}</p>}
    <div className="row">{canRecognize() && <button className={`btn big ${live ? 'live' : 'go'}`} disabled={busy} onClick={() => (live ? h.current?.stop() : talk())}>{live ? <><Square size={18} />Terminé</> : <><Mic />Responder</>}</button>}<form className="row grow" onSubmit={(e) => { e.preventDefault(); void send(txt) }}><input className="field grow" lang="en" aria-label="Escribir respuesta" placeholder="O escribe tu respuesta" value={txt} onChange={(e) => setTxt(e.target.value)} /><button className="btn" disabled={!txt.trim() || busy}>Enviar</button></form></div>
    {mine.length > 0 && <p className="soft num">{mine.length} respuesta{mine.length > 1 ? 's' : ''} • {nWords} palabras{mine.length >= 3 ? ' • conversación completada' : ' • completa 3 para terminar'}</p>}</div>
}

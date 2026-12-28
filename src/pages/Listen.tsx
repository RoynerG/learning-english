import { useMemo, useState } from 'react'
import { DIALOGUES, UNITS } from '../lib/content'
import { dialogueEx, dictation, pick } from '../lib/exercises'
import { speakDialogue, stopSpeaking } from '../lib/speech'
import { addAttempt, currentLevel, levelOpen, markDone, useStore } from '../lib/store'
import { useStudy } from '../lib/study'
import type { Exercise, Level } from '../lib/types'
import { Badge, Head, TapText, go } from '../ui/bits'
import { LevelTabs, Locked, MoreLocked } from '../ui/Lock'
import { Player, percent, tally, type Result } from '../ui/Player'
import { Report } from '../ui/Report'

export function Listen({ id }: { id?: string }) {
  const s = useStore(), d = DIALOGUES.find((x) => x.id === id), [level, setLevel] = useState<Level>(currentLevel(s)), [dict, setDict] = useState<Exercise[] | null>(null), [res, setRes] = useState<Result[] | null>(null)
  if (d && !levelOpen(s, d.level)) return <Locked level={d.level} back="#/practicar/escuchar" />
  if (d) return <DialoguePage key={d.id} id={d.id} />
  if (dict && res) return <Report results={res} title={`Dictado ${level}`}><button className="btn go" onClick={() => { setDict(null); setRes(null) }}>Volver a escuchar</button></Report>
  if (dict) return <Player items={dict} title="Dictado" onExit={() => setDict(null)} onFinish={(rs) => { setRes(rs); addAttempt({ kind: 'dictation', ref: 'dictation', title: `Dictado ${level}`, score: percent(rs), sk: tally(rs) }) }} />
  return <div className="stack" style={{ gap: '1.5rem' }}><Head back="#/practicar" title="Escuchar" /><section className="card stack"><h2>Dictado</h2><p>Ocho frases. Escribe exactamente lo que oyes.</p><LevelTabs value={level} set={setLevel} /><div><button className="btn go" onClick={() => setDict(pick(UNITS.filter((u) => u.level === level).flatMap((u) => u.sentences.map((x) => dictation(x, u.id))), 8))}>Empezar dictado {level}</button></div></section>
    <section className="stack tight"><h2>Diálogos</h2><div className="grid">{DIALOGUES.filter((x) => levelOpen(s, x.level)).map((x) => <a key={x.id} className="card tile" href={'#/practicar/escuchar/' + x.id}><span className="row between"><Badge l={x.level} />{s.done[x.id] && <span className="small soft">Hecho ✓</span>}</span><h3>{x.title}</h3></a>)}</div><MoreLocked items={DIALOGUES} what="diálogos" /></section></div>
}
function DialoguePage({ id }: { id: string }) {
  const d = DIALOGUES.find((x) => x.id === id)!, items = useMemo(() => dialogueEx(d), [d]), [line, setLine] = useState(-1), [text, setText] = useState(false), [q, setQ] = useState(false), [res, setRes] = useState<Result[] | null>(null)
  useStudy(!res)
  if (res) return <Report results={res} title={d.title}><button className="btn go" onClick={() => go('/practicar/escuchar')}>Más diálogos</button><button className="btn" onClick={() => { setRes(null); setQ(false); setText(true) }}>Ver transcripción</button></Report>
  if (q) return <Player items={items} title={d.title} onExit={() => setQ(false)} onFinish={(rs) => { setRes(rs); markDone(d.id); addAttempt({ kind: 'listening', ref: d.id, title: d.title, score: percent(rs), sk: tally(rs) }) }} />
  return <div className="stack"><Head back="#/practicar/escuchar" title={d.title} sub={<><Badge l={d.level} /> Escúchalo dos veces antes de mirar el texto.</>} />
    <div className="row"><button className="btn go big" onClick={() => void speakDialogue(d.lines, setLine)}>Escuchar</button><button className="btn big" onClick={() => void speakDialogue(d.lines, setLine, true)}>Despacio</button><button className="btn quiet" onClick={() => { stopSpeaking(); setLine(-1) }}>Parar</button></div>{line >= 0 && <p className="soft" role="status">Frase {line + 1} de {d.lines.length}</p>}
    <div className="row"><button className="btn" onClick={() => setQ(true)}>Responder preguntas</button><button className="btn" onClick={() => setText(!text)}>{text ? 'Ocultar transcripción' : 'Ver transcripción'}</button></div>{text && <div className="card"><TapText paras={d.lines.map((l) => `${l.who}: ${l.text}`)} /></div>}</div>
}

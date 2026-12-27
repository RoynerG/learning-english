import { useState } from 'react'
import { shuffle } from '../lib/exercises'
import { fixMistake, useStore } from '../lib/store'
import type { Mistake } from '../lib/state'
import { SKILL_NAME, type Exercise } from '../lib/types'
import { READINGS } from '../lib/content'
import { Head } from '../ui/bits'
import { Player, type Result } from '../ui/Player'
import { Report } from '../ui/Report'

export function toEx(m: Mistake): Exercise {
  const kind = m.key.split('|')[1] as Exercise['kind']
  return { kind, skill: m.skill, prompt: m.prompt, answer: m.answer, why: m.why, ref: m.ref, options: m.options && shuffle(m.options), audio: kind === 'dictation' || kind === 'speak' ? m.answer : m.ref.startsWith('d') && m.skill === 'listening' ? '@' + m.ref : undefined, passage: m.skill === 'reading' ? READINGS.find((r) => r.id === m.ref)?.paras : undefined }
}
export function Mistakes() {
  const s = useStore(), ms = Object.values(s.mistakes).filter((m) => !m.fixed).sort((a, b) => b.n - a.n || a.at - b.at), [run, setRun] = useState<Exercise[] | null>(null), [res, setRes] = useState<Result[] | null>(null)
  if (run && res) return <Report results={res} title="Repaso de errores"><button className="btn go" onClick={() => { setRun(null); setRes(null) }}>Ver lo que queda</button></Report>
  if (run) return <Player items={run} title="Repaso de errores" onExit={() => setRun(null)} onFinish={setRes} />
  return <div className="stack"><Head back="#/practicar" title="Mis errores" sub="Lo que fallas en cualquier parte de la app llega aquí. Al acertarlo, sale de la lista." />
    {ms.length ? <><div><button className="btn go big" onClick={() => setRun(ms.slice(0, 15).map(toEx))}>Corregir {Math.min(15, ms.length)} ahora</button></div><ul className="card list">{ms.slice(0, 60).map((m) => <li key={m.key} className="stack tight"><span className="soft small">{SKILL_NAME[m.skill]}{m.n > 1 ? ` • ${m.n} veces` : ''}</span><span>{m.key.includes('|dictation|') ? 'Dictado' : m.prompt}</span>{m.given && <span className="small">Tu respuesta: <s>{m.given}</s></span>}<span className="small">Correcta: <strong>{m.answer}</strong></span>{m.why && <span className="soft small">{m.why}</span>}<div><button className="btn quiet" onClick={() => fixMistake(m.key)}>Ya lo sé</button></div></li>)}</ul></> : <p className="card">¡Todo curado! No tienes errores pendientes.</p>}</div>
}

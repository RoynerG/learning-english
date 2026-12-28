import { useState } from 'react'
import { TENSES, gymSet } from '../lib/gym'
import { addAttempt, currentLevel, levelOpen, markDone, useStore } from '../lib/store'
import { LEVELS, type Exercise } from '../lib/types'
import { Badge, Head } from '../ui/bits'
import { MoreLocked } from '../ui/Lock'
import { Player, percent, tally, type Result } from '../ui/Player'
import { Report } from '../ui/Report'

export function Gym() {
  const s = useStore(), max = LEVELS.indexOf(currentLevel(s)), mine = TENSES.filter((t) => LEVELS.indexOf(t.level) <= max).map((t) => t.id), [run, setRun] = useState<{ ids: string[]; items: Exercise[] } | null>(null), [res, setRes] = useState<Result[] | null>(null)
  const go = (ids: string[]) => { setRes(null); setRun({ ids, items: gymSet(ids) }) }
  if (run && res) return <Report results={res} title="Gimnasio de verbos"><button className="btn go big" onClick={() => go(run.ids)}>Otras 10 frases</button><button className="btn" onClick={() => { setRun(null); setRes(null) }}>Cambiar tiempo</button></Report>
  if (run) return <Player key={run.items[0].answer} items={run.items} title="Gimnasio de verbos" onExit={() => setRun(null)} onFinish={(rs) => { setRes(rs); markDone('gym'); addAttempt({ kind: 'gym', ref: 'gym', title: 'Gimnasio de verbos', score: percent(rs), sk: tally(rs) }) }} />
  return <div className="stack" style={{ gap: '1.5rem' }}><Head back="#/practicar" title="Gimnasio de verbos" sub="Traduce frases que nunca se acaban. Es lo que más ayuda a hablar sin pensar." />
    <button className="btn go big" onClick={() => go(mine)}>Mezcla de mi nivel</button>
    <div className="grid">{TENSES.filter((t) => levelOpen(s, t.level)).map((t) => <button key={t.id} className="card tile" onClick={() => go([t.id])}><span><Badge l={t.level} /></span><h3>{t.name}</h3></button>)}</div><MoreLocked items={TENSES} what="tiempos verbales" /></div>
}

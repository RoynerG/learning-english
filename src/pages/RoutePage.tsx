import { Check, Star } from 'lucide-react'
import { useMemo, useState } from 'react'
import { UNITS, unitById } from '../lib/content'
import { lesson } from '../lib/exercises'
import { PASS, addAttempt, addCards, addXp, levelPassed, nextUnit, unitDone, update, useStore } from '../lib/store'
import { LEVELS } from '../lib/types'
import { Badge, Head, Rich, Say, go } from '../ui/bits'
import { Player, percent, tally, type Result } from '../ui/Player'
import { Report } from '../ui/Report'
import { CAN } from './Welcome'

export function RoutePage() {
  const s = useStore(), here = nextUnit(s)?.id
  return <div className="stack" style={{ gap: '1.5rem' }}><Head title="Tu ruta" sub="50 estaciones en seis líneas. Puedes entrar en cualquiera." />
    {LEVELS.map((l) => { const us = UNITS.filter((u) => u.level === l), n = us.filter((u) => unitDone(s, u.id)).length, ex = levelPassed(s, l)
      return <section key={l} className={`card stack l${l}`}><div className="row"><Badge l={l} /><p className="grow">{CAN[l]}</p><span className="num soft">{n} de {us.length}</span></div>
        <div className="track">{us.map((u) => { const d = unitDone(s, u.id); return <a key={u.id} href={'#/unidad/' + u.id} className={`stop ${d ? 'done' : ''} ${u.id === here ? 'here' : ''}`}><i>{d && <Check size={14} strokeWidth={4} />}</i><span className="grow"><b>{u.title}</b><br /><span className="soft small" lang="en">{u.sub}</span></span>{s.units[u.id] ? <span className="num small">{s.units[u.id].best}</span> : u.id === here ? <span className="small">Estás aquí</span> : null}</a> })}
          <a href="#/examenes" className={`stop end ${ex ? 'done' : ''}`}><i>{ex ? <Check size={14} strokeWidth={4} /> : <Star size={13} />}</i><b className="grow">Examen {l}</b>{ex && <span className="small">Aprobado</span>}</a></div></section> })}
  </div>
}

export function UnitPage({ id }: { id: string }) {
  const u = unitById(id), s = useStore(), [run, setRun] = useState(0), [res, setRes] = useState<Result[] | null>(null)
  const items = useMemo(() => (u && run ? lesson(u) : []), [u, run])
  if (!u) return <Head title="Esa lección no existe" back="#/ruta" />
  const i = UNITS.indexOf(u), after = UNITS[i + 1]
  if (res) { const sc = percent(res); return <Report results={res} title={u.title} verdict={sc >= PASS ? 'estación completada' : `necesitas ${PASS} para completarla`}>{sc >= PASS && after && <button className="btn go" onClick={() => go('/unidad/' + after.id)}>Siguiente: {after.title}</button>}<button className="btn" onClick={() => { setRes(null); setRun(run + 1) }}>Repetir</button><a className="btn" href="#/">Volver a Hoy</a></Report> }
  if (run) return <Player key={run} items={items} title={u.title} onExit={() => setRun(0)} onFinish={(rs) => {
    const sc = percent(rs); setRes(rs); addXp(10); addCards(u.words)
    update((x) => { const o = x.units[u.id]; x.units[u.id] = { best: Math.max(o?.best ?? 0, sc), tries: (o?.tries ?? 0) + 1, at: Date.now() } }); addAttempt({ kind: 'lesson', ref: u.id, title: u.title, score: sc, sk: tally(rs), passed: sc >= PASS })
  }} />
  return <div className="stack" style={{ gap: '1.5rem' }}><Head back="#/ruta" title={u.title} sub={<><Badge l={u.level} /> <span lang="en">{u.sub}</span></>} right={s.units[u.id] && <span className="num soft">Mejor nota: {s.units[u.id].best}</span>} />
    <section className="card stack"><h2>La clase</h2><ul className="stack tight">{u.notes.map((n, k) => <li key={k}><Rich t={n} /></li>)}</ul><div className="note"><strong>Error típico. </strong><Rich t={u.trap} /></div></section>
    <button className="btn go big" onClick={() => setRun(1)}>Practicar y obtener nota</button>
    <section className="card stack"><h2>Frases modelo</h2><ul className="list">{u.sentences.map((x) => <li key={x.en} className="row"><Say text={x.en} /><span className="grow"><b lang="en">{x.en}</b><br /><span className="soft">{x.es}</span></span></li>)}</ul></section>
    <section className="card stack"><div className="row between"><h2>Vocabulario</h2><button className="btn" onClick={() => addCards(u.words)} disabled={u.words.every((w) => s.cards[w.en.toLowerCase()] && !s.cards[w.en.toLowerCase()].del)}>Añadir a mis tarjetas</button></div><ul className="grid">{u.words.map((w) => <li key={w.en} className="row"><Say text={w.en} /><span><b lang="en">{w.en}</b><br /><span className="soft">{w.es}</span></span></li>)}</ul></section></div>
}

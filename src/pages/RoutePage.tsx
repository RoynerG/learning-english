import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { UNITS, unitById } from '../lib/content'
import { lesson } from '../lib/exercises'
import { speak } from '../lib/speech'
import { PASS, addAttempt, addCards, addXp, levelPassed, nextUnit, unitDone, update, useStore } from '../lib/store'
import { LEVELS, type Unit } from '../lib/types'
import { Badge, Head, Rich, Say, go } from '../ui/bits'
import { sfx } from '../ui/fx'
import { Player, percent, tally, type Result } from '../ui/Player'
import { Report } from '../ui/Report'
import { STICKERS, Toto } from '../ui/Toto'

const H = 104, off = (i: number) => Math.round(44 - 44 * Math.cos(i * 0.95))
export function RoutePage() {
  const s = useStore(), here = nextUnit(s)?.id, ref = useRef<HTMLAnchorElement>(null)
  useEffect(() => { ref.current?.scrollIntoView({ block: 'center' }) }, [])
  return <div className="stack" style={{ gap: '1.5rem' }}><Head title="Tu ruta" sub="Aprueba una estación y gana su sello." />
    {LEVELS.map((l) => { const us = UNITS.filter((u) => u.level === l), n = us.filter((u) => unitDone(s, u.id)).length, ex = levelPassed(s, l), k = us.length, pts = Array.from({ length: k + 1 }, (_, i) => [off(i) + 34, i * H + H / 2])
      return <section key={l} className={`card stack l${l}`}><div className="row between"><Badge l={l} /><b className="num soft">{n} de {k}</b></div>
        <div className="path"><svg className="line" width="180" height={(k + 1) * H} aria-hidden="true"><path d={pts.map(([x, y], i) => (i ? `C${pts[i - 1][0]} ${y - H / 2} ${x} ${y - H / 2} ${x} ${y}` : `M${x} ${y}`)).join('')} fill="none" stroke="color-mix(in oklab, var(--L) 40%, var(--card))" strokeWidth="9" strokeLinecap="round" strokeDasharray="1 17" /></svg>
          {us.map((u, i) => { const d = unitDone(s, u.id), h = u.id === here; return <a key={u.id} ref={h ? ref : undefined} href={'#/unidad/' + u.id} className={`stop ${h ? 'here' : d ? 'done' : 'far'}`} style={{ paddingLeft: off(i) }}>{h && <span className="mini"><Toto size={62} /></span>}<i>{h ? '' : STICKERS[UNITS.indexOf(u)]}</i><span className="grow"><h3>{u.title}</h3>{s.units[u.id] && <span className="small soft num">Tu nota: {s.units[u.id].best}</span>}</span></a> })}
          <a href="#/examenes" className={`stop ${ex ? 'done' : 'far'}`} style={{ paddingLeft: off(k) }}><i>🏁</i><h3>Examen {l}{ex ? ', ¡aprobado!' : ''}</h3></a></div></section> })}
  </div>
}

/** La explicación, una idea cada vez, contada por Toto. */
function Class({ u }: { u: Unit }) {
  const steps = [...u.notes, `**¡Ojo!** ${u.trap}`], [i, setI] = useState(0), last = i === steps.length - 1, to = (n: number) => { sfx('pop'); setI(n) }
  return <section className="stack"><div className="talker"><Toto size={112} mood={last ? 'wow' : 'happy'} look /><div className="talk-bubble" aria-live="polite"><p key={i} className="enter"><Rich t={steps[i]} /></p></div></div>
    <div className="row between"><button className="btn icon" aria-label="Idea anterior" disabled={!i} onClick={() => to(i - 1)}><ArrowLeft /></button><span className="dots" aria-label={`Idea ${i + 1} de ${steps.length}`}>{steps.map((_, k) => <i key={k} className={k === i ? 'on' : ''} />)}</span><button className="btn icon" aria-label="Idea siguiente" disabled={last} onClick={() => to(i + 1)}><ArrowRight /></button></div></section>
}
function Flips({ u }: { u: Unit }) {
  const [on, setOn] = useState<string[]>([])
  return <div className="chips">{u.words.map((w) => { const f = on.includes(w.en); return <button key={w.en} className="chip flip" aria-pressed={f} onClick={() => { if (!f) void speak(w.en); setOn(f ? on.filter((x) => x !== w.en) : [...on, w.en]) }}><span key={String(f)} className="popin" style={{ display: 'inline-block' }} lang={f ? 'es' : 'en'}>{f ? w.es : w.en}</span></button> })}</div>
}
export function UnitPage({ id }: { id: string }) {
  const u = unitById(id), [run, setRun] = useState(0), [res, setRes] = useState<Result[] | null>(null)
  const items = useMemo(() => (u && run ? lesson(u) : []), [u, run])
  if (!u) return <Head title="Esa lección no existe" back="#/ruta" />
  const i = UNITS.indexOf(u), after = UNITS[i + 1]
  if (res) { const sc = percent(res), ok = sc >= PASS; return <Report results={res} title={ok ? '¡Estación completada!' : sc >= 50 ? '¡Casi!' : '¡Vamos otra vez!'} verdict={ok ? undefined : `necesitas ${PASS} para el sello`} sticker={ok ? STICKERS[i] : undefined}>{ok && after && <button className="btn go big" onClick={() => go('/unidad/' + after.id)}>Siguiente parada</button>}<button className={`btn ${ok ? '' : 'go big'}`} onClick={() => { setRes(null); setRun(run + 1) }}>Repetir</button><a className="btn" href="#/">Inicio</a></Report> }
  if (run) return <Player key={run} items={items} title={u.title} onExit={() => setRun(0)} onFinish={(rs) => {
    const sc = percent(rs); setRes(rs); addXp(10); addCards(u.words)
    update((x) => { const o = x.units[u.id]; x.units[u.id] = { best: Math.max(o?.best ?? 0, sc), tries: (o?.tries ?? 0) + 1, at: Date.now() } }); addAttempt({ kind: 'lesson', ref: u.id, title: u.title, score: sc, sk: tally(rs), passed: sc >= PASS })
  }} />
  return <div className="stack" style={{ gap: '1.5rem' }}><Head back="#/ruta" title={u.title} sub={<><Badge l={u.level} /> <span lang="en">{u.sub}</span></>} />
    <Class u={u} /><button className="btn go big" onClick={() => setRun(1)}>¡A practicar!</button>
    <section className="stack tight"><h2>Toca una palabra</h2><Flips u={u} /></section>
    <details className="card"><summary>Frases de ejemplo</summary><ul className="list" style={{ marginTop: '1rem' }}>{u.sentences.map((x) => <li key={x.en} className="row"><Say text={x.en} /><span className="grow"><b lang="en">{x.en}</b><br /><span className="soft">{x.es}</span></span></li>)}</ul></details></div>
}

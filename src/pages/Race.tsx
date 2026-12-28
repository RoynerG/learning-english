import { useCallback, useEffect, useRef, useState } from 'react'
import { DECKS } from '../lib/content'
import { raceItems } from '../lib/exercises'
import { addAttempt, addXp, currentLevel, levelOpen, openLevels, record, useStore } from '../lib/store'
import { useStudy } from '../lib/study'
import { Head, Meter } from '../ui/bits'
import { confetti, sfx } from '../ui/fx'
import { percent, tally, type Result } from '../ui/Player'
import { Report } from '../ui/Report'

const SECS = 15
export function Race() {
  const s = useStore(), [src, setSrc] = useState<string>(currentLevel(s)), [items, setItems] = useState<ReturnType<typeof raceItems>>([]), [i, setI] = useState(0), [pts, setPts] = useState(0), [combo, setCombo] = useState(0), [pick, setPick] = useState<string | null>(null), [left, setLeft] = useState(SECS), [end, setEnd] = useState(false), res = useRef<Result[]>([]), t0 = useRef(0)
  const mine = Object.values(s.cards).filter((c) => !c.del), best = Math.max(0, ...s.attempts.filter((a) => a.kind === 'race').map((a) => Number(a.note) || 0)), prev = useRef(0), ex = items[i], on = items.length > 0 && !end
  useStudy(on)
  const choose = useCallback((o: string) => {
    if (pick !== null || !ex) return
    const ok = o === ex.answer, t = Math.min(SECS, (performance.now() - t0.current) / 1000), c = ok ? combo + 1 : 0
    setPick(o); setCombo(c); sfx(ok ? 'ok' : 'no'); if (ok && c % 4 === 0) confetti(30); if (ok) setPts((p) => p + Math.round(1000 * (1 - t / SECS / 2)) + Math.min(c - 1, 5) * 100)
    res.current.push({ ex, ok, given: o || '(sin tiempo)' }); record(ex, ok, o || '(sin tiempo)')
  }, [pick, ex, combo])
  useEffect(() => { if (!on || pick !== null) return; t0.current = performance.now(); setLeft(SECS); const t = setInterval(() => setLeft(Math.max(0, SECS - (performance.now() - t0.current) / 1000)), 100); return () => clearInterval(t) }, [on, i, pick === null])
  useEffect(() => { if (on && pick === null && left <= 0) choose('') }, [left, on, pick, choose])
  useEffect(() => { if (pick === null) return; const t = setTimeout(() => { if (i + 1 < items.length) { setPick(null); setLeft(SECS); setI(i + 1) } else setEnd(true) }, pick === ex?.answer ? 900 : 2200); return () => clearTimeout(t) }, [pick])
  useEffect(() => { if (!end) return; addXp(10); addAttempt({ kind: 'race', ref: 'race', title: 'Carrera', score: percent(res.current), sk: tally(res.current), note: String(pts) }) }, [end])
  useEffect(() => { const k = (e: KeyboardEvent) => { const o = ex?.options?.[+e.key - 1]; if (on && o) choose(o) }; addEventListener('keydown', k); return () => removeEventListener('keydown', k) })
  const start = () => { prev.current = best; res.current = []; setPts(0); setCombo(0); setI(0); setPick(null); setLeft(SECS); setEnd(false); setItems(raceItems(src, mine)) }
  if (end) return <Report results={res.current} title={`${pts.toLocaleString('es')} puntos`} verdict={pts > prev.current ? 'nuevo récord' : `tu récord es ${prev.current.toLocaleString('es')}`}><button className="btn go" onClick={start}>Otra carrera</button><button className="btn" onClick={() => { setItems([]); setEnd(false) }}>Cambiar tema</button></Report>
  if (on) return <div className="player wide"><div className="row between num"><button className="btn quiet" onClick={() => setItems([])}>← Salir</button><span>{i + 1} de {items.length}</span><strong>{pts.toLocaleString('es')} puntos</strong></div><Meter v={(100 * left) / SECS} label="Tiempo restante" color="var(--go)" /><p className="ask" style={{ textAlign: 'center', padding: '1.5rem 0' }}>{ex.prompt}</p>
    <div className="race">{ex.options!.map((o, k) => <button key={o} disabled={pick !== null} className={pick === null ? '' : o === ex.answer ? 'hit' : 'dim'} onClick={() => choose(o)}><span aria-hidden="true">{'▲◆●■'[k]}</span>{o}</button>)}</div><p role="status" style={{ textAlign: 'center' }}>{pick !== null && (pick === ex.answer ? (combo > 1 ? `¡${combo} seguidas!` : '¡Correcto!') : `Era «${ex.answer}»`)}</p></div>
  return <div className="stack"><Head back="#/practicar" title="Carrera" sub={`12 preguntas, ${SECS} segundos cada una. Cuanto más rápido aciertas, más puntos.`} /><label>Tema<select className="field" value={src} onChange={(e) => setSrc(e.target.value)}><optgroup label="Por nivel">{openLevels(s).map((l) => <option key={l} value={l}>Vocabulario {l}</option>)}</optgroup><optgroup label="Por tema">{DECKS.filter((d) => levelOpen(s, d.level)).map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</optgroup>{mine.length >= 4 && <option value="mine">Mis tarjetas</option>}</select></label>{best > 0 && <p className="num">Tu récord: {best.toLocaleString('es')} puntos</p>}<div><button className="btn go big" onClick={start}>Empezar carrera</button></div></div>
}

import { Check } from 'lucide-react'
import { useEffect, useState } from 'react'
import { UNITS } from '../lib/content'
import { pick, weeklyExam } from '../lib/exercises'
import { rescueStatus } from '../lib/state'
import { PASS, addAttempt, addXp, currentLevel, getState, nextUnit, unitDone, update, useStore } from '../lib/store'
import type { Exercise } from '../lib/types'
import { Head } from '../ui/bits'
import { confetti, sfx } from '../ui/fx'
import { Player, percent, tally, type Result } from '../ui/Player'
import { Report } from '../ui/Report'
import { Toto } from '../ui/Toto'
import { toEx } from './Mistakes'

/** Ocho preguntas: primero tus errores pendientes, después repaso. Sin voz, para poder hacerlo en cualquier sitio. */
function questions(): Exercise[] {
  const s = getState(), bad = Object.values(s.mistakes).filter((m) => !m.fixed && m.skill !== 'speaking' && !m.key.includes('|match|')).sort((a, b) => b.n - a.n).slice(0, 4).map(toEx)
  const rest = weeklyExam(currentLevel(s), UNITS.filter((u) => unitDone(s, u.id)).map((u) => u.id)).items.filter((e) => e.skill !== 'speaking' && !bad.some((b) => b.prompt === e.prompt && b.answer === e.answer))
  return [...bad, ...pick(rest, 8 - bad.length)]
}
/** Aviso de Hoy: solo aparece si faltaste y la racha aún se puede salvar. Al cumplir, marca los días como rescatados. */
export function RescueCard() {
  const s = useStore(), r = rescueStatus(s, !!nextUnit(s)), [won, setWon] = useState(false), n = r?.days.length ?? 0
  useEffect(() => { if (r?.complete) { update((x) => { for (const d of r.days) x.done['rescue-' + d] = Date.now() }); setWon(true); sfx('win'); confetti(90) } }, [r?.complete])
  if (won) return <section className="card row popin" role="status"><Toto size={90} mood="wow" /><div className="grow"><h2>¡Racha salvada!</h2><p>Toto vuelve a tener carbón. Buen trabajo.</p></div></section>
  if (!r) return null
  const next = nextUnit(s), steps: [boolean, string, string][] = [[r.exam, `Aprueba el examen de rescate: 8 preguntas, ${PASS} o más`, '#/practicar/rescate'], ...(r.needLesson && next ? [[r.lesson, `Aprende algo nuevo: ${next.title}`, '#/unidad/' + next.id] as [boolean, string, string]] : [])]
  return <section className="card stack" style={{ background: 'var(--sun)', border: 0 }}><div className="row"><Toto size={90} mood="sad" /><div className="grow"><h2>Toto se quedó sin carbón</h2><p>Faltaste {n === 1 ? 'un día' : `${n} días`}. Cumple hoy la penitencia y salvas tu racha de {r.streak} {r.streak === 1 ? 'día' : 'días'}.</p></div></div>
    {steps.map(([ok, t, h]) => <a key={h} href={h} className="btn" style={{ justifyContent: 'flex-start', textAlign: 'left' }}>{ok ? <Check size={20} strokeWidth={3} color="var(--ok)" aria-label="Hecho" /> : <span aria-hidden="true">⛏️</span>}{t}</a>)}</section>
}
export function Rescue() {
  const [items, setItems] = useState(questions), [res, setRes] = useState<Result[] | null>(null)
  if (res) { const ok = percent(res) >= PASS; return <Report results={res} title={ok ? '¡Examen superado!' : '¡Otra vez, tú puedes!'} verdict={ok ? undefined : `necesitas ${PASS}, sin límite de intentos`}>{!ok && <button className="btn go big" onClick={() => { setItems(questions()); setRes(null) }}>Reintentar</button>}<a className={`btn ${ok ? 'go big' : ''}`} href="#/">Inicio</a></Report> }
  if (!items.length) return <Head title="Examen de rescate" back="#/" />
  return <Player key={items[0].prompt + items.length} exam items={items} title="Examen de rescate" onExit={() => { location.hash = '/' }} onFinish={(rs) => { setRes(rs); addXp(10); addAttempt({ kind: 'rescue', ref: 'rescue', title: 'Examen de rescate', score: percent(rs), sk: tally(rs), passed: percent(rs) >= PASS }) }} />
}

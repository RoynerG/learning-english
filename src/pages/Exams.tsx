import { useState } from 'react'
import { levelExam, skillExam, weeklyExam, type ExamSpec } from '../lib/exercises'
import { gradeName } from '../lib/grade'
import { PASS, addAttempt, addXp, currentLevel, levelPassed, unitDone, update, useStore } from '../lib/store'
import { UNITS } from '../lib/content'
import { LEVELS, SKILLS, SKILL_NAME, type Level } from '../lib/types'
import { Badge, Head } from '../ui/bits'
import { Player, percent, tally, type Result } from '../ui/Player'
import { Report } from '../ui/Report'
import { Placement } from './Welcome'

/** Aprobar un nivel exige 70 en total y al menos 50 en cada habilidad evaluada. */
export const examPassed = (rs: Result[]) => percent(rs) >= PASS && Object.values(tally(rs)).every((t) => t![0] / t![1] >= 0.5)
export function Exams() {
  const s = useStore(), cur = currentLevel(s), [level, setLevel] = useState<Level>(cur), [ex, setEx] = useState<ExamSpec | null>(null), [res, setRes] = useState<Result[] | null>(null), [place, setPlace] = useState<'' | 'run' | Level>('')
  if (place === 'run') return <Placement onExit={() => setPlace('')} onDone={setPlace} />
  if (place) return <div className="player"><h1>Tu ubicación: {place}</h1><p>Puedes mover tu punto de partida a {place}. Las lecciones que ya completaste se conservan.</p><div className="row"><button className="btn go" onClick={() => { update((x) => { x.settings = { ...x.settings, level: place, at: Date.now() } }); setPlace('') }}>Usar {place}</button><button className="btn" onClick={() => setPlace('')}>Dejarlo como está</button></div></div>
  if (ex && res) { const spoke = res.some((r) => r.ex.skill === 'speaking' && r.ok !== null), ok = examPassed(res); return <Report results={res} title={ex.title} verdict={ex.kind !== 'level' ? undefined : ok ? `aprobado${spoke ? '' : ', sin evaluar el habla'}` : 'necesitas 70 en total y 50 en cada habilidad'}><button className="btn go" onClick={() => { setEx(null); setRes(null) }}>Volver a exámenes</button></Report> }
  if (ex) return <Player exam key={ex.id} items={ex.items} minutes={ex.minutes} title={ex.title} onExit={() => setEx(null)} onFinish={(rs) => { setRes(rs); addXp(ex.kind === 'level' ? 50 : 20); addAttempt({ kind: ex.kind, ref: ex.id, title: ex.title, score: percent(rs), sk: tally(rs), passed: ex.kind === 'level' ? examPassed(rs) : percent(rs) >= PASS }) }} />
  const hist = s.attempts.filter((a) => a.kind !== 'lesson').slice(-20).reverse(), done = UNITS.filter((u) => u.level === level && unitDone(s, u.id)).length, total = UNITS.filter((u) => u.level === level).length
  return <div className="stack" style={{ gap: '1.5rem' }}><Head title="Exámenes" sub="Aquí no hay pistas ni corrección hasta el final. Las preguntas cambian en cada intento." />
    <div className="tabs">{LEVELS.map((l) => <button key={l} aria-pressed={l === level} onClick={() => setLevel(l)}>{l}{levelPassed(s, l) ? ' ✓' : ''}</button>)}</div>
    <section className={`card stack l${level}`}><div className="row"><Badge l={level} /><span className="soft">Unos 32 ejercicios • 40 minutos</span></div><h2>Examen de nivel {level}</h2><p>Gramática, vocabulario, lectura, escucha, escritura y habla. Apruebas con 70 en total y al menos 50 en cada habilidad.</p>{done < total && <p className="soft">Has completado {done} de {total} lecciones de {level}. Puedes presentarte igualmente.</p>}<div className="row"><button className="btn go big" onClick={() => setEx(levelExam(level))}>Empezar examen {level}</button></div></section>
    <section className="grid"><button className="card tile" onClick={() => setEx(weeklyExam(cur, UNITS.filter((u) => unitDone(s, u.id)).map((u) => u.id)))}><h3>Examen semanal</h3><span className="soft">Mezcla lo que ya completaste. 20 minutos.</span></button><button className="card tile" onClick={() => setPlace('run')}><h3>Prueba de ubicación</h3><span className="soft">Comprueba en qué nivel estás hoy.</span></button></section>
    <section className="stack tight"><h2>Pruebas cortas de {level}</h2><div className="toys">{SKILLS.map((k, i) => <button key={k} className={`toy t${i}`} onClick={() => setEx(skillExam(k, level))}><span className="e" aria-hidden="true">{['📖', '🎧', '🎤', '✏️', '🧩', '🔤'][i]}</span><h3>{SKILL_NAME[k]}</h3></button>)}</div></section>
    <section className="card stack"><h2>Tus notas</h2>{hist.length ? <div className="scroll"><table><thead><tr><th>Prueba</th><th>Fecha</th><th>Nota</th></tr></thead><tbody>{hist.map((a) => <tr key={a.id}><td>{a.title}</td><td className="soft">{new Date(a.at).toLocaleDateString('es', { day: 'numeric', month: 'short' })}</td><td className="num"><strong>{a.score}</strong> <span className="soft small">{gradeName(a.score)}</span></td></tr>)}</tbody></table></div> : <p className="soft">Aún no tienes notas. Empieza por una prueba corta de habilidad.</p>}</section>
  </div>
}

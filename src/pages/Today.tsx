import { Check, Settings } from 'lucide-react'
import { PROMPTS, TALKS } from '../content/extras'
import { DIALOGUES, READINGS, UNITS } from '../lib/content'
import { forecast } from '../lib/plan'
import { dayTotals, streak, today, type State } from '../lib/state'
import { currentLevel, dueCards, levelPassed, nextUnit, unitDone, useStore } from '../lib/store'
import { LEVELS, type Level } from '../lib/types'
import { RescueCard } from './Rescue'
import { Badge, Meter } from '../ui/bits'
import { Scene } from '../ui/Toto'

const isToday = (t?: number) => !!t && today(new Date(t)) === today()
function rotate<T extends { id: string; level: Level }>(xs: T[], l: Level, s: State): T {
  const near = xs.filter((x) => x.level === l), pool = near.length ? near : xs.filter((x) => LEVELS.indexOf(x.level) <= LEVELS.indexOf(l))
  return pool.find((x) => isToday(s.done[x.id])) ?? pool.find((x) => !s.done[x.id]) ?? pool[new Date().getDate() % pool.length]
}
export function Today() {
  const s = useStore(), l = currentLevel(s), next = nextUnit(s), d = dueCards(s), t = dayTotals(s, today()), st = streak(s), goal = s.settings.minutes, pending = d.due.length + d.fresh.length
  const r = rotate(READINGS, l, s), dlg = rotate(DIALOGUES, l, s), talk = rotate(TALKS, l, s), wr = rotate(PROMPTS, l, s), f = forecast(s.settings.level!, goal, s.settings.months)
  const wk = s.attempts.filter((a) => a.ref === 'weekly').at(-1), weekly = Object.keys(s.units).length > 1 && (!wk || Date.now() - wk.at > 6 * 864e5)
  const exam = LEVELS.find((x) => !levelPassed(s, x) && UNITS.filter((u) => u.level === x).every((u) => unitDone(s, u.id)))
  const toys: [string, string, string, string, boolean][] = [
    ['🧠', 'Tarjetas', pending ? `${pending} por repasar` : d.total ? 'Al día' : 'Tras tu lección', '#/practicar/tarjetas', !pending && d.total > 0],
    ['🎧', 'Escuchar', dlg.title, '#/practicar/escuchar/' + dlg.id, isToday(s.done[dlg.id])], ['📖', 'Leer', r.title, '#/lectura/' + r.id, isToday(s.done[r.id])],
    ['🎤', 'Hablar', talk.title, '#/practicar/hablar/' + talk.id, isToday(s.done[talk.id])], ['✏️', 'Escribir', wr.title, '#/practicar/escribir/' + wr.id, isToday(s.done[wr.id])],
    ...(weekly ? [['🏅', 'Examen semanal', '20 minutos', '#/examenes', false] as [string, string, string, string, boolean]] : []),
  ]
  return <div className="stack" style={{ gap: '1.5rem' }}>
    <Scene mood={t.min >= goal ? 'wow' : 'happy'}>
      <div className="row"><Badge l={exam ?? next?.level ?? 'C2'} /><b>{exam ? 'Toca examen' : next ? 'Próxima parada' : 'Final de línea'}</b></div>
      <h1>{exam ? `Examen ${exam}` : next?.title ?? '¡Completaste la ruta!'}</h1>
      <a className="btn go big" href={exam || !next ? '#/examenes' : '#/unidad/' + next.id}>¡Vamos!</a>
    </Scene>
    <RescueCard />
    <section className="stack tight"><div className="row between"><h2>Tu día</h2><span className="row small num"><b>{st > 0 ? `🔥 ${st} ${st > 1 ? 'días' : 'día'}` : ''}</b><b>⭐ {t.xp}</b><span>{t.min} de {goal} min</span><a href="#/ajustes" className="btn icon quiet" aria-label="Ajustes"><Settings size={22} /></a></span></div><Meter v={(100 * t.min) / goal} label="Meta de minutos" />
    <div className="toys">{toys.map(([e, n, sub, h, ok], i) => <a key={n} href={h} className={`toy t${i} enter`} style={{ animationDelay: `${i * 60}ms` }}><span className="e" aria-hidden="true">{e}</span><h3>{n}</h3><span className="small">{sub}</span>{ok && <span className="tick popin" aria-label="Hecho"><Check size={17} strokeWidth={3.5} /></span>}</a>)}</div></section>
    <details className="card"><summary>¿Hasta dónde llego en {s.settings.months} meses?</summary><p style={{ marginTop: '0.6rem' }}>Con {goal} minutos al día sumas unas {f.hours} horas. Según las horas orientativas de Cambridge, eso te deja {f.reached ? <>con <strong>{f.reached}</strong> completo{f.next ? <> y avanzando en {f.next}</> : null}</> : 'avanzando en A1'}. Es una estimación. <a href="#/ajustes">Cambiar mi ritmo</a></p></details>
  </div>
}

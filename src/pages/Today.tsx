import { Check, Flame } from 'lucide-react'
import { DIALOGUES, READINGS, UNITS } from '../lib/content'
import { PROMPTS, TALKS } from '../content/extras'
import { forecast } from '../lib/plan'
import { dayTotals, streak, today, type State } from '../lib/state'
import { currentLevel, dueCards, levelPassed, nextUnit, unitDone, useStore } from '../lib/store'
import { LEVELS, type Level } from '../lib/types'
import { Badge, Meter } from '../ui/bits'

const isToday = (t?: number) => !!t && today(new Date(t)) === today()
const upTo = (l: Level) => LEVELS.slice(0, LEVELS.indexOf(l) + 1)
function rotate<T extends { id: string; level: Level }>(xs: T[], l: Level, s: State, pre = ''): T {
  const near = xs.filter((x) => x.level === l), pool = near.length ? near : xs.filter((x) => upTo(l).includes(x.level))
  return pool.find((x) => isToday(s.done[pre + x.id])) ?? pool.find((x) => !s.done[pre + x.id]) ?? pool[new Date().getDate() % pool.length]
}
export function Today() {
  const s = useStore(), l = currentLevel(s), next = nextUnit(s), d = dueCards(s), t = dayTotals(s, today()), st = streak(s), goal = s.settings.minutes, pending = d.due.length + d.fresh.length
  const r = rotate(READINGS, l, s), dlg = rotate(DIALOGUES, l, s), talk = rotate(TALKS, l, s), wr = rotate(PROMPTS, l, s), f = forecast(s.settings.level!, goal, s.settings.months)
  const lessonToday = Object.values(s.units).some((u) => isToday(u.at)), wk = s.attempts.filter((a) => a.ref === 'weekly').at(-1), weekly = Object.keys(s.units).length > 1 && (!wk || Date.now() - wk.at > 6 * 864e5)
  const examReady = LEVELS.find((x) => !levelPassed(s, x) && UNITS.filter((u) => u.level === x).every((u) => unitDone(s, u.id)))
  const tasks: [boolean, string, string, string][] = [
    [!pending && d.total > 0, pending ? `Repasar ${pending} tarjeta${pending > 1 ? 's' : ''}` : d.total ? 'Tarjetas al día' : 'Tarjetas: llegan con tu primera lección', 'Memoria a largo plazo', '#/practicar/tarjetas'],
    ...(next ? [[lessonToday, `Lección: ${next.title}`, 'Gramática, vocabulario y producción', '#/unidad/' + next.id] as [boolean, string, string, string]] : []),
    [isToday(s.done[dlg.id]), `Escuchar: ${dlg.title}`, 'Diálogo con preguntas', '#/practicar/escuchar/' + dlg.id],
    [isToday(s.done[r.id]), `Leer: ${r.title}`, r.cat, '#/lectura/' + r.id],
    [isToday(s.done[talk.id]), `Hablar: ${talk.title}`, 'Responde en voz alta', '#/practicar/hablar/' + talk.id],
    [isToday(s.done[wr.id]), `Escribir: ${wr.title}`, `${wr.min} palabras o más`, '#/practicar/escribir/' + wr.id],
  ]
  return <div className="stack" style={{ gap: '1.5rem' }}>
    <section className={`sign l${next?.level ?? 'C2'}`}>
      <div className="row between"><div className="row"><Badge l={next?.level ?? 'C2'} /><span className="soft">{next ? 'Próxima estación' : 'Final de línea'}</span></div>{st > 0 && <span className="row num" style={{ gap: '0.35rem' }}><Flame size={20} color="#ffc72c" />{st} {st > 1 ? 'días seguidos' : 'día'}</span>}</div>
      <div><h1>{next?.title ?? 'Completaste las 50 estaciones'}</h1><p className="soft" lang="en">{next?.sub}</p></div>
      <div className="row"><a className="btn go big" href={examReady ? '#/examenes' : next ? '#/unidad/' + next.id : '#/examenes'}>{examReady ? `Hacer el examen ${examReady}` : next ? 'Empezar lección' : 'Ir a exámenes'}</a></div>
    </section>
    <section className="card stack"><div className="row between"><h2>Tu día</h2><span className="num soft">{t.min} de {goal} min • {t.xp} puntos</span></div><Meter v={(100 * t.min) / goal} label="Meta de minutos" color="var(--ok)" />
      <ul className="list">{tasks.map(([ok, n, sub, h]) => <li key={h}><a className="task" href={h}><span className={`dot ${ok ? 'on' : ''}`}>{ok && <Check size={16} strokeWidth={3} />}</span><span className="grow"><b>{n}</b><br /><span className="soft small">{sub}{ok ? ' • hecho' : ''}</span></span></a></li>)}</ul>
      {weekly && <a className="btn" href="#/examenes">Toca examen semanal</a>}</section>
    <section className="card stack tight"><h2>Hacia dónde vas</h2><p>Con {goal} minutos al día durante {s.settings.months} meses sumas unas {f.hours} horas. Según las horas orientativas de Cambridge, eso te deja {f.reached ? <>con <strong>{f.reached}</strong> completo{f.next ? <> y avanzando en {f.next}</> : null}</> : 'avanzando en A1'}.</p><p className="soft small">Es una estimación: el resultado depende de tu constancia y de cuánto uses el inglés fuera de la app. <a href="#/ajustes">Cambiar mi ritmo</a></p></section>
  </div>
}

import { Check, Settings } from 'lucide-react'
import { useSync } from '../lib/api'
import { UNITS } from '../lib/content'
import { dayTotals, streak, today } from '../lib/state'
import { levelPassed, nextUnit, unitDone, useStore } from '../lib/store'
import { daySteps } from '../lib/today'
import { LEVELS } from '../lib/types'
import { newAvatar } from '../lib/avatar'
import { AvatarPic } from '../ui/Avatar'
import { Goal } from '../ui/Goal'
import { coins } from '../lib/coins'
import { Coin } from './Profile'
import { RescueCard } from './Rescue'
import { Badge, Meter } from '../ui/bits'
import { Scene } from '../ui/Toto'

export function Today() {
  const sy = useSync(), s = useStore(), next = nextUnit(s), t = dayTotals(s, today()), st = streak(s), goal = s.settings.minutes
  const steps = daySteps(s), todo = steps.find((x) => !x.done), nDone = steps.filter((x) => x.done).length
  const wk = s.attempts.filter((a) => a.ref === 'weekly').at(-1), weekly = Object.keys(s.units).length > 1 && (!wk || Date.now() - wk.at > 6 * 864e5)
  const exam = LEVELS.find((x) => !levelPassed(s, x) && UNITS.filter((u) => u.level === x).every((u) => unitDone(s, u.id)))
  return <div className="stack" style={{ gap: '1.5rem' }}>
    <Scene mood={t.min >= goal ? 'wow' : 'happy'}>
      <div className="row"><Badge l={exam ?? next?.level ?? 'C2'} /><b>{exam ? 'Toca examen' : todo ? `Paso ${nDone + 1} de ${steps.length} • ${todo.min} min` : '¡Clase completa!'}</b></div>
      <h1>{exam ? `Examen ${exam}` : todo ? `${todo.name}: ${todo.sub}` : 'Hoy lo hiciste todo'}</h1>
      <a className="btn go big" href={exam ? '#/examenes' : todo?.href ?? '#/practicar'}>{exam || todo ? '¡Vamos!' : 'Practicar más'}</a>
    </Scene>
    <RescueCard />
    {!s.avatar && <a href="#/perfil" className="card row" style={{ textDecoration: 'none' }}><AvatarPic a={newAvatar()} size={64} bust /><span className="grow"><b>Crea tu personaje</b><br /><span className="soft small">Vístelo con las monedas que ya ganaste.</span></span></a>}
    {!sy.me && Object.keys(s.units).length > 0 && <a href="#/cuenta" className="card row" style={{ textDecoration: 'none' }}><span style={{ fontSize: '2rem' }} aria-hidden="true">💾</span><span className="grow"><b>Crea tu cuenta gratis</b><br /><span className="soft small">Así no pierdes tu progreso si cambias de dispositivo.</span></span></a>}
    <section className="stack tight"><div className="row between"><h2>Tu día</h2><span className="row small num"><b>{st > 0 ? `🔥 ${st} ${st > 1 ? 'días' : 'día'}` : ''}</b><b>⭐ {t.xp}</b><a href="#/perfil/tienda" style={{ textDecoration: 'none' }}><Coin n={coins(s)} /></a><span>{t.min} de {goal} min</span><a href="#/ajustes" className="btn icon quiet" aria-label="Ajustes"><Settings size={22} /></a></span></div><Meter v={(100 * t.min) / goal} label="Meta de minutos" />
    <div className="toys">{steps.map((x, i) => <a key={x.id} href={x.href} className={`toy t${i % 6} enter`} style={{ animationDelay: `${i * 50}ms`, outline: x === todo ? '3px solid var(--go)' : undefined }}><span className="e" aria-hidden="true">{x.e}</span><h3>{x.name}</h3><span className="small">{x.sub}</span>{x.done && <span className="tick popin" aria-label="Hecho"><Check size={17} strokeWidth={3.5} /></span>}</a>)}{weekly && <a href="#/examenes" className="toy t3"><span className="e" aria-hidden="true">🏅</span><h3>Examen semanal</h3><span className="small">20 minutos</span></a>}</div></section>
    <Goal />
  </div>
}

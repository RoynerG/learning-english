import { HOURS, monthsTo } from '../lib/plan'
import { dayTotals } from '../lib/state'
import { update, useStore } from '../lib/store'
import { LEVELS, type Level } from '../lib/types'

const WHAT: [Level, string, string][] = [['A1', '🐣', 'Te presentas y dices lo básico'], ['A2', '🛒', 'Compras, viajas y cuentas tu día'], ['B1', '💬', 'Conversas, con pausas y errores'], ['B2', '🚀', 'Hablas con fluidez'], ['C1', '🎓', 'Hablas con soltura de cualquier tema'], ['C2', '👑', 'Nivel casi nativo']]
const say = (m: number) => (m < 1 ? 'menos de 1 mes' : m < 12 ? `${m} ${m === 1 ? 'mes' : 'meses'}` : ((y, r) => `${y} ${y === 1 ? 'año' : 'años'}${r ? ` y ${r} ${r === 1 ? 'mes' : 'meses'}` : ''}`)(Math.floor(m / 12), m % 12))
/** Responde en llano: con X minutos al día, ¿cuándo hablaré inglés? */
export function Goal() {
  const s = useStore(), { minutes, level } = s.settings, studied = Object.keys(s.days).reduce((n, d) => n + dayTotals(s, d).min, 0) / 60
  const rows = WHAT.filter(([l]) => LEVELS.indexOf(l) >= LEVELS.indexOf(level!) && HOURS[l])
  return <section className="card stack"><h2>¿Cuándo hablaré inglés?</h2>
    {LEVELS.indexOf(level!) <= 3 && <p>Con <strong>{minutes} minutos al día</strong> hablarás con fluidez en unos <strong>{say(monthsTo(level!, 'B2', minutes, studied))}</strong>. Si sumas otros {minutes} minutos de series, música o charla, en <strong>{say(monthsTo(level!, 'B2', minutes * 2, studied))}</strong>.</p>}
    <p className="soft small">¿Y con otro ritmo?</p>
    <div className="tabs">{[...new Set([15, 30, 45, 60, 90, 120, 180, minutes])].sort((a, b) => a - b).map((m) => <button key={m} aria-pressed={m === minutes} onClick={() => update((x) => { x.settings = { ...x.settings, minutes: m, at: Date.now() } })}>{m} min</button>)}</div>
    <ul className="list">{rows.map(([l, e, t]) => <li key={l} className="row" style={l === 'B2' ? { fontWeight: 700 } : undefined}><span style={{ fontSize: '1.8rem' }} aria-hidden="true">{e}</span><span className="grow">{t}<br /><span className="soft small" style={{ fontWeight: 500 }}>Nivel {l}</span></span><span className="num" style={{ textAlign: 'right' }}>{say(monthsTo(level!, l, minutes, studied))}<br /><span className="soft small" style={{ fontWeight: 500 }}>o {say(monthsTo(level!, l, minutes * 2, studied))} con extra</span></span></li>)}</ul>
    <p className="soft small">«Con extra» son esos otros {minutes} minutos fuera de la app. Son estimaciones según las horas orientativas de Cambridge.</p></section>
}

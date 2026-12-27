import { UNITS } from '../lib/content'
import { bestStreak, dayTotals, skillStats, streak, today } from '../lib/state'
import { dueCards, levelPassed, unitDone, useStore } from '../lib/store'
import { LEVELS, SKILLS, SKILL_NAME, type Skill } from '../lib/types'
import { Badge, Head, Meter } from '../ui/bits'
import { ROUNDS, roundOf } from '../lib/today'
import { stickerOf } from '../ui/Toto'
import { refLink, refName } from '../ui/Report'

const DO: Record<Skill, [string, string]> = { reading: ['Haz una lectura con preguntas', '#/practicar/leer'], listening: ['Haz dictados y diálogos', '#/practicar/escuchar'], speaking: ['Practica sonidos y frases', '#/practicar/hablar'], writing: ['Escribe un texto corto', '#/practicar/escribir'], grammar: ['Repasa tus errores', '#/practicar/errores'], vocab: ['Repasa tus tarjetas', '#/practicar/tarjetas'] }
export function Progress() {
  const s = useStore(), st = skillStats(s), rated = SKILLS.filter((k) => st[k][1] >= 5), weak = [...rated].sort((a, b) => st[a][0] / st[a][1] - st[b][0] / st[b][1])[0], unseen = SKILLS.filter((k) => st[k][1] < 5)
  const all = Object.keys(s.days).reduce((n, d) => { const t = dayTotals(s, d); return { min: n.min + t.min, xp: n.xp + t.xp } }, { min: 0, xp: 0 }), cards = dueCards(s)
  const known = Object.values(s.cards).filter((c) => !c.del && c.card && c.card.stability >= 21).length, open = Object.values(s.mistakes).filter((m) => !m.fixed)
  const topics = Object.entries(open.reduce<Record<string, number>>((m, x) => { m[x.ref] = (m[x.ref] ?? 0) + x.n; return m }, {})).filter(([r]) => refLink(r)).sort((a, b) => b[1] - a[1]).slice(0, 5)
  const best = bestStreak(s)
  const start = new Date(); start.setDate(start.getDate() - ((start.getDay() + 6) % 7) - 77)
  const weeks = Array.from({ length: 12 }, (_, w) => Array.from({ length: 7 }, (_, d) => { const x = new Date(start); x.setDate(x.getDate() + w * 7 + d); return x }))
  const facts: [string, string | number][] = [['Horas de estudio', (all.min / 60).toFixed(1).replace('.', ',')], ['Racha actual', `${streak(s)} ${streak(s) === 1 ? 'día' : 'días'}`], ['Estaciones completadas', `${UNITS.filter((u) => unitDone(s, u.id)).length} de ${UNITS.length}`], ['Vueltas de lección', `${UNITS.reduce((n, u) => n + roundOf(s, u.id), 0)} de ${UNITS.length * ROUNDS}`], ['Palabras dominadas', `${known} de ${cards.total}`]]
  return <div className="stack" style={{ gap: '1.5rem' }}><Head title="Tu progreso" />
    <dl className="grid" style={{ margin: 0, gridTemplateColumns: 'repeat(auto-fit, minmax(10rem, 1fr))' }}>{facts.map(([k, v]) => <div key={k} className="card"><dd className="num" style={{ margin: 0, fontSize: '1.6rem', fontWeight: 800 }}>{v}</dd><dt className="soft small">{k}</dt></div>)}</dl>
    <section className="card stack"><div><h2>Medallas de racha</h2><p className="soft small">Tu récord: {best} {best === 1 ? 'día' : 'días'}. Las medallas no se pierden.</p></div><ul className="album">{[3, 7, 14, 30, 60, 100, 150, 200, 240].map((m, i) => <li key={m} className={best >= m ? 'on popin' : ''} aria-label={`${m} días: ${best >= m ? 'conseguida' : 'pendiente'}`} title={`${m} días`}>{best >= m ? ['🥉', '🥈', '🥇', '🏅', '🎖️', '🏆', '💎', '🌟', '👑'][i] : m}</li>)}</ul></section>
    <section className="card stack"><h2>Tu álbum de sellos</h2><ul className="album">{UNITS.map((u, i) => { const on = unitDone(s, u.id); return <li key={u.id} className={on ? 'on popin' : ''} title={u.title} aria-label={`${u.title}: ${on ? 'conseguido' : 'pendiente'}`}>{on ? stickerOf(u.id) : i + 1}</li> })}</ul></section>
    <section className="card stack"><div><h2>Aciertos por habilidad</h2><p className="soft small">Últimos 30 días</p></div><div className="bars">{SKILLS.map((k) => <div key={k}><span>{SKILL_NAME[k]}</span><Meter label={SKILL_NAME[k]} v={st[k][1] ? (100 * st[k][0]) / st[k][1] : 0} /><span className="num soft small">{st[k][1] ? `${Math.round((100 * st[k][0]) / st[k][1])} % de ${st[k][1]}` : 'sin datos'}</span></div>)}</div>
      {weak ? <div className="note row between"><span>Tu punto más débil es <strong>{SKILL_NAME[weak].toLowerCase()}</strong>.</span><a className="btn" href={DO[weak][1]}>{DO[weak][0]}</a></div> : <p className="soft">Responde al menos cinco ejercicios de una habilidad para saber en qué mejorar.</p>}
      {weak && unseen.length > 0 && <p className="soft small">Aún sin datos suficientes: {unseen.map((k) => SKILL_NAME[k].toLowerCase()).join(', ')}.</p>}</section>
    {topics.length > 0 && <section className="card stack"><div className="row between"><h2>Temas que más fallas</h2><a className="btn" href="#/practicar/errores">Repasar errores</a></div><ul className="list">{topics.map(([r, n]) => <li key={r} className="row between"><a href={refLink(r)!}>{refName(r)}</a><span className="num soft small">{n} {n === 1 ? 'fallo' : 'fallos'}</span></li>)}</ul></section>}
    <section className="card stack"><div><h2>Constancia</h2><p className="soft small">Últimas 12 semanas. Más intenso significa más cerca de tu meta diaria.</p></div><div className="days">{weeks.map((w, i) => <ul key={i}>{w.map((d) => { const k = today(d), t = dayTotals(s, k), f = Math.min(1, t.min / s.settings.minutes), label = `${d.toLocaleDateString('es', { day: 'numeric', month: 'long' })}: ${t.min} min`; return <li key={k} title={label} aria-label={label} style={d > new Date() ? { visibility: 'hidden' } : t.xp || t.min ? { background: `color-mix(in oklab, var(--bar) ${Math.round(25 + 75 * f)}%, var(--track))` } : undefined} /> })}</ul>)}</div></section>
    <section className="card stack"><h2>Niveles</h2><div className="bars">{LEVELS.map((l) => { const us = UNITS.filter((u) => u.level === l), n = us.filter((u) => unitDone(s, u.id)).length; return <div key={l} className={'l' + l}><span><Badge l={l} /></span><Meter label={'Nivel ' + l} v={(100 * n) / us.length} color="var(--L)" /><span className="num soft small">{n} de {us.length}{levelPassed(s, l) ? ' • examen ✓' : ''}</span></div> })}</div></section>
  </div>
}

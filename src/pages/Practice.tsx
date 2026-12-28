import { CHANNELS, SERIES } from '../content/extras'
import { words } from '../lib/content'
import { addCards, dueCards, levelOpen, markDone, useStore } from '../lib/store'
import { Badge, Head, Say } from '../ui/bits'
import { MoreLocked } from '../ui/Lock'
import { Cards } from './Cards'
import { Race } from './Race'
import { ReadHub } from './Read'
import { Listen } from './Listen'
import { Speak } from './Speak'
import { Write } from './Write'
import { Songs } from './Songs'
import { Gym } from './Gym'
import { Rescue } from './Rescue'
import { Mistakes } from './Mistakes'

export function Practice({ section, arg }: { section?: string; arg?: string }) {
  const s = useStore(), d = dueCards(s), open = Object.values(s.mistakes).filter((m) => !m.fixed).length
  switch (section) { case 'tarjetas': return <Cards />; case 'carrera': return <Race />; case 'leer': return <ReadHub />; case 'escuchar': return <Listen id={arg} />; case 'hablar': return <Speak id={arg} />; case 'escribir': return <Write id={arg} />; case 'canciones': return <Songs />; case 'series': return <Series />; case 'verbos': return <Gym />; case 'rescate': return <Rescue />; case 'errores': return <Mistakes />; case 'canales': return <Channels /> }
  const T = [['tarjetas', 'Tarjetas', `${d.due.length + d.fresh.length} por repasar hoy`, '🧠'], ['carrera', 'Carrera', '¡Contra el reloj!', '🏁'], ['verbos', 'Verbos', 'Frases infinitas', '💪'], ['hablar', 'Hablar', 'Pronunciación y charlas', '🎤'], ['escuchar', 'Escuchar', 'Diálogos y dictados', '🎧'], ['leer', 'Leer', 'Historias, tech e IA', '📖'], ['escribir', 'Escribir', 'Con corrección', '✏️'], ['canciones', 'Canciones', 'Completa la letra', '🎵'], ['series', 'Series', 'Qué ver según tu nivel', '🍿'], ['errores', 'Mis errores', open ? `${open} por corregir` : 'Nada pendiente', '🩹'], ['canales', 'Profes y canales', 'En video', '🧑‍🏫']] as const
  return <div className="stack" style={{ gap: '1.5rem' }}><Head title="¿A qué jugamos?" /><div className="toys">{T.map(([k, n, t, e], i) => <a key={k} href={'#/practicar/' + k} className={`toy t${i % 6} enter`} style={{ animationDelay: `${i * 40}ms` }}><span className="e" aria-hidden="true">{e}</span><h2>{n}</h2><span className="small">{t}</span></a>)}</div></div>
}
function Series() {
  const s = useStore()
  return <div className="stack"><Head back="#/practicar" title="Series" sub="Elige una de tu nivel y repite el mismo episodio tres veces." />
    <ol className="card stack tight"><li><strong>1.</strong> Con subtítulos en español, para conocer la historia.</li><li><strong>2.</strong> Con subtítulos en inglés, guardando palabras.</li><li><strong>3.</strong> Sin subtítulos. Elige una escena de un minuto e imítala en voz alta.</li></ol>
    <div className="grid">{SERIES.filter((x) => levelOpen(s, x.level)).map((x) => { const ws = words(x.vocab, 'series'); return <article key={x.title} className="card stack tight"><div className="row"><Badge l={x.level} /><span className="soft small">{x.accent} • {x.topic}</span></div><h2>{x.title}</h2><p>{x.why}</p><ul className="small stack tight">{ws.map((w) => <li key={w.en}><b lang="en">{w.en}</b>: {w.es}</li>)}</ul>
      <div className="row"><button className="btn" disabled={ws.every((w) => s.cards[w.en.toLowerCase()] && !s.cards[w.en.toLowerCase()].del)} onClick={() => addCards(ws)}>Guardar palabras</button><a className="btn" target="_blank" rel="noreferrer" href={`https://www.youtube.com/results?search_query=${encodeURIComponent(x.title + ' scene english subtitles')}`}>Ver escenas</a><button className="btn quiet" onClick={() => markDone('serie-' + x.title)}>{s.done['serie-' + x.title] ? 'Vista ✓' : 'Marcar como vista'}</button></div></article> })}</div><MoreLocked items={SERIES} what="series" /></div>
}
const Channels = () => <div className="stack"><Head back="#/practicar" title="Profes y canales" sub="Se abren fuera de la app." /><ul className="card list">{CHANNELS.map((c) => <li key={c.name}><a href={c.url} target="_blank" rel="noreferrer"><b>{c.name}</b></a><br /><span className="soft">{c.for}</span></li>)}</ul><p className="soft">¿Cómo suena una palabra? <Say text="pronunciation" label="Prueba con «pronunciation»" /></p></div>

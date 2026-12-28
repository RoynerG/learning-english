import { ExternalLink } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { article, news, roughLevel, type NewsItem } from '../lib/api'
import { READINGS } from '../lib/content'
import { readingEx } from '../lib/exercises'
import { addAttempt, addCards, addTally, levelOpen, markDone, openLevels, useStore } from '../lib/store'
import { useStudy } from '../lib/study'
import { speak, stopSpeaking } from '../lib/speech'
import { Badge, Head, Tabs, TapText, Translate, go } from '../ui/bits'
import { Locked, MoreLocked } from '../ui/Lock'
import { Player, percent, tally, type Result } from '../ui/Player'
import { Report } from '../ui/Report'

export function ReadingPage({ id }: { id: string }) {
  const r = READINGS.find((x) => x.id === id), s = useStore(), [q, setQ] = useState(false), [res, setRes] = useState<Result[] | null>(null), items = useMemo(() => (r ? readingEx(r) : []), [r])
  useStudy(!!r && levelOpen(s, r.level) && !res)
  if (!r) return <Head title="Esa lectura no existe" back="#/practicar/leer" />
  if (!levelOpen(s, r.level)) return <Locked level={r.level} back="#/practicar/leer" />
  if (res) return <Report results={res} title={r.title}><button className="btn go" onClick={() => go('/practicar/leer')}>Más lecturas</button><button className="btn" onClick={() => { setRes(null); setQ(false) }}>Volver al texto</button></Report>
  if (q) return <Player items={items} title={r.title} onExit={() => setQ(false)} onFinish={(rs) => { setRes(rs); markDone(r.id); addAttempt({ kind: 'reading', ref: r.id, title: r.title, score: percent(rs), sk: tally(rs) }) }} />
  return <div className="stack" style={{ gap: '1.5rem' }}><Head back="#/practicar/leer" title={r.title} sub={<><Badge l={r.level} /> {r.cat}. Toca cualquier palabra para traducirla.</>} />
    <div className="row"><button className="btn" onClick={() => void speak(r.paras.join(' '))}>Escuchar</button><button className="btn" onClick={() => void speak(r.paras.join(' '), true)}>Despacio</button><button className="btn quiet" onClick={stopSpeaking}>Parar</button></div>
    <article className="card"><TapText paras={r.paras} /></article>
    <div className="row"><button className="btn go big" onClick={() => setQ(true)}>Responder {r.quiz.length} preguntas</button><button className="btn big" onClick={() => addCards(r.words)} disabled={r.words.every((w) => s.cards[w.en.toLowerCase()] && !s.cards[w.en.toLowerCase()].del)}>Guardar {r.words.length} palabras clave</button></div></div>
}
export function ReadHub() {
  const s = useStore(), [tab, setTab] = useState<'lib' | 'news'>('lib'), cats = ['Todo', ...new Set(READINGS.map((r) => r.cat))], [cat, setCat] = useState('Todo')
  return <div className="stack"><Head back="#/practicar" title="Leer" /><Tabs value={tab} set={setTab} items={[['lib', 'Lecturas por nivel'], ['news', 'Artículos de tecnología']]} />
    {tab === 'news' ? <News /> : <><Tabs value={cat} set={setCat} items={cats.map((c) => [c, c])} />{openLevels(s).map((l) => { const rs = READINGS.filter((r) => r.level === l && (cat === 'Todo' || r.cat === cat)); return rs.length > 0 && <section key={l} className="grid">{rs.map((r) => <a key={r.id} href={'#/lectura/' + r.id} className="card tile"><span className="row between"><Badge l={r.level} />{s.done[r.id] && <span className="small soft">Leída ✓</span>}</span><h3 lang="en">{r.title}</h3><span className="soft small">{r.cat}</span></a>)}</section> })}<MoreLocked items={READINGS} what="lecturas" /></>}</div>
}
const TAGS: [string, string][] = [['technology', 'Tecnología'], ['programming', 'Programación'], ['webdev', 'Web'], ['datascience', 'Datos'], ['machinelearning', 'Machine learning'], ['llm', 'LLM'], ['ai', 'IA']]
function News() {
  const [tag, setTag] = useState('technology'), [list, setList] = useState<NewsItem[] | null>(null), [err, setErr] = useState(false), [open, setOpen] = useState<NewsItem | null>(null), [n, setN] = useState(0)
  useEffect(() => { let on = true; setList(null); setErr(false); news(tag).then((x) => on && setList(x), () => on && setErr(true)); return () => { on = false } }, [tag, n])
  if (open) return <Article item={open} back={() => setOpen(null)} />
  return <><p className="soft">Lo más leído de la semana en dev.to, escrito por desarrolladores reales. Suele estar entre B1 y C1.</p><Tabs value={tag} set={setTag} items={TAGS} />
    {err ? <div className="note stack tight"><p>No se pudieron cargar los artículos. Necesitas conexión a internet.</p><div><button className="btn" onClick={() => setN(n + 1)}>Reintentar</button></div></div> : !list ? <p className="soft">Cargando…</p> : !list.length ? <p className="soft">No hay artículos esta semana. Prueba otro tema.</p> : <div className="grid">{list.map((a) => <button key={a.id} className="card tile" onClick={() => setOpen(a)}><h3 lang="en">{a.title}</h3><span className="soft small" lang="en">{a.desc}</span><span className="soft small">{a.author} • {a.mins} min</span></button>)}</div>}</>
}
function Article({ item, back }: { item: NewsItem; back: () => void }) {
  useStudy()
  const [ps, setPs] = useState<string[] | null>(null), [err, setErr] = useState(false), [done, setDone] = useState(false), [sum, setSum] = useState('')
  useEffect(() => { article(item.id).then(setPs, () => setErr(true)); return stopSpeaking }, [item.id])
  return <div className="stack"><button className="btn quiet" style={{ justifySelf: 'start' }} onClick={back}>← Todos los artículos</button><h1 lang="en">{item.title}</h1><p className="soft">{item.author} • {item.date}{ps && <> • dificultad aproximada {roughLevel(ps.join(' '))}</>}</p>
    <div className="row"><a className="btn" href={item.url} target="_blank" rel="noreferrer">Original<ExternalLink size={16} /></a>{ps && <><button className="btn" onClick={() => void speak(ps.slice(0, 12).join(' '))}>Escuchar el inicio</button><button className="btn quiet" onClick={stopSpeaking}>Parar</button></>}</div>
    {err ? <p className="note no">No se pudo abrir el artículo. Usa el enlace al original.</p> : !ps ? <p className="soft">Cargando…</p> : <><article className="card"><TapText paras={ps} /></article>
      <section className="card stack"><h2>Resume lo que leíste</h2><p className="soft">Dos o tres frases en inglés, sin mirar el texto.</p><textarea className="field" lang="en" aria-label="Tu resumen" value={sum} onChange={(e) => setSum(e.target.value)} style={{ minHeight: '6rem' }} /><div className="row"><button className="btn go" disabled={done || sum.trim().split(/\s+/).length < 10} onClick={() => { setDone(true); markDone('news-' + item.id); addTally('reading', 1, 1, 15) }}>{done ? 'Guardado: +15 puntos' : 'Marcar como leído'}</button>{done && <Translate text={sum} />}</div></section></>}</div>
}

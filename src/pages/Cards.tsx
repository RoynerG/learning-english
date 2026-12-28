import { useEffect, useState } from 'react'
import { Rating, type Grade } from 'ts-fsrs'
import { DECKS } from '../lib/content'
import { addCards, currentLevel, dueCards, preview, removeCard, review, useStore } from '../lib/store'
import { useStudy } from '../lib/study'
import { speak } from '../lib/speech'
import { LEVELS, type Level } from '../lib/types'
import { Badge, Head, Say } from '../ui/bits'
import { LevelTabs } from '../ui/Lock'
import { sfx } from '../ui/fx'

const RATES: [Grade, string][] = [[Rating.Again, 'Otra vez'], [Rating.Hard, 'Difícil'], [Rating.Good, 'Bien'], [Rating.Easy, 'Fácil']]
function span(ms: number) { const m = ms / 60000; return m < 60 ? `${Math.max(1, Math.round(m))} min` : m < 1440 ? `${Math.round(m / 60)} h` : m < 43200 ? `${Math.round(m / 1440)} d` : `${Math.round(m / 43200)} mes` }

export function Cards() {
  const s = useStore(), d = dueCards(s), [on, setOn] = useState(false), [show, setShow] = useState(false), [q, setQ] = useState(''), [lv, setLv] = useState<Level>(currentLevel(s)), [form, setForm] = useState({ en: '', es: '', ex: '' })
  useStudy(on)
  const c = d.due[0] ?? d.fresh[0]
  // Alterna la dirección: reconocer y producir.
  const toEn = !!c?.card && c.card.reps % 2 === 1
  useEffect(() => { if (on && c && (show || !toEn)) void speak(c.en) }, [on, c?.en, show, toEn])
  const rate = (g: Grade) => { review(c.en, g); setShow(false) }
  useEffect(() => { if (!on || !c) return; const k = (e: KeyboardEvent) => { if (e.key === ' ' && !show) { e.preventDefault(); setShow(true) } else if (show && +e.key >= 1 && +e.key <= 4) rate(RATES[+e.key - 1][0]) }; addEventListener('keydown', k); return () => removeEventListener('keydown', k) })
  if (on && c) { const p = show ? preview(c.en) : null
    return <div className="player"><div className="row between"><button className="btn quiet" onClick={() => setOn(false)}>← Terminar</button><span className="num soft">Quedan {d.due.length + d.fresh.length}</span></div>
      <button key={c.en + c.at} className={`flip3 enter ${show ? 'on' : ''}`} onClick={() => { sfx('pop'); setShow(!show) }} aria-label={show ? 'Ver la pregunta' : 'Girar la tarjeta'}><span>
        <span className="flash"><span className="w" lang={toEn ? 'es' : 'en'}>{toEn ? c.es : c.en}</span><span className="soft">{toEn ? 'Dilo en inglés en voz alta' : '¿Recuerdas qué significa?'}</span></span>
        <span className="flash back">{show && <><span className="w" lang={toEn ? 'en' : 'es'}>{toEn ? c.en : c.es}</span>{c.ex && <span lang="en">{c.ex}</span>}</>}</span></span></button>{show && <div className="row" style={{ justifyContent: 'center' }}><Say text={c.ex ?? c.en} label="Escuchar" /></div>}
      {show ? <div className="rate">{RATES.map(([g, n]) => <button key={g} className={`btn ${g === Rating.Good ? 'go' : ''}`} onClick={() => rate(g)}>{n}<small className="num">{span(+p![g].card.due - Date.now())}</small></button>)}</div> : <button className="btn go big" onClick={() => setShow(true)}>Mostrar respuesta</button>}</div> }
  const has = (en: string) => s.cards[en.toLowerCase()] && !s.cards[en.toLowerCase()].del, fresh = DECKS.filter((k) => LEVELS.indexOf(k.level) <= LEVELS.indexOf(currentLevel(s))).sort((a, b) => LEVELS.indexOf(b.level) - LEVELS.indexOf(a.level)).flatMap((k) => k.words).filter((w) => !has(w.en)).slice(0, 15)
  const list = Object.values(s.cards).filter((x) => !x.del && (!q || (x.en + x.es).toLowerCase().includes(q.toLowerCase()))).sort((a, b) => b.at - a.at)
  return <div className="stack" style={{ gap: '1.5rem' }}><Head back="#/practicar" title="Tarjetas" sub="Cada palabra vuelve justo antes de que la olvides." />
    <section className="card row between"><p>{c ? <><strong className="num">{d.due.length}</strong> por repasar y <strong className="num">{d.fresh.length}</strong> nuevas</> : d.total ? 'Todo al día. Vuelve más tarde o añade un mazo.' : 'Añade un mazo o completa una lección para empezar.'}</p><button className="btn go big" disabled={!c} onClick={() => { setShow(false); setOn(true) }}>Repasar</button>{fresh.length > 0 && !d.fresh.length && <button className="btn" onClick={() => addCards(fresh)}>Traer {fresh.length} palabras nuevas de mi nivel</button>}</section>
    <section className="stack tight"><h2>Mazos</h2><LevelTabs value={lv} set={setLv} /><div className="grid">{DECKS.filter((k) => k.level === lv).map((k) => { const n = k.words.filter((w) => s.cards[w.en.toLowerCase()] && !s.cards[w.en.toLowerCase()].del).length; return <div key={k.id} className="card stack tight"><div className="row between"><h3>{k.name}</h3><Badge l={k.level} /></div><span className="soft small num">{n} de {k.words.length} en tus tarjetas</span><button className="btn" disabled={n === k.words.length} onClick={() => addCards(k.words)}>{n === k.words.length ? 'Añadido' : 'Añadir mazo'}</button></div> })}</div></section>
    <form className="card stack" onSubmit={(e) => { e.preventDefault(); addCards([{ en: form.en.trim(), es: form.es.trim(), ex: form.ex.trim() || undefined, src: 'mía' }]); setForm({ en: '', es: '', ex: '' }) }}><h2>Crear tarjeta</h2><div className="grid"><label>Inglés<input className="field" lang="en" required value={form.en} onChange={(e) => setForm({ ...form, en: e.target.value })} /></label><label>Español<input className="field" required value={form.es} onChange={(e) => setForm({ ...form, es: e.target.value })} /></label><label>Ejemplo (opcional)<input className="field" lang="en" value={form.ex} onChange={(e) => setForm({ ...form, ex: e.target.value })} /></label></div><div><button className="btn">Guardar</button></div></form>
    {d.total > 0 && <section className="card stack"><div className="row between"><h2>Tus {d.total} palabras</h2><input className="field" style={{ maxWidth: '16rem' }} type="search" aria-label="Buscar palabra" placeholder="Buscar" value={q} onChange={(e) => setQ(e.target.value)} /></div><ul className="list">{list.slice(0, 50).map((x) => <li key={x.en} className="row between"><span className="grow"><b lang="en">{x.en}</b> <span className="soft">{x.es}</span></span><button className="btn quiet" onClick={() => removeCard(x.en)}>Quitar</button></li>)}</ul>{list.length > 50 && <p className="soft small">Se muestran 50. Usa el buscador para ver el resto.</p>}</section>}</div>
}

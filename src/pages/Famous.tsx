import { useMemo, useState } from 'react'
import type { Famous } from '../content/famous'
import { words } from '../lib/content'
import { fromMcq, shuffle } from '../lib/exercises'
import { addAttempt, addCards, addTally, markDone, useStore } from '../lib/store'
import { useStudy } from '../lib/study'
import { Badge, Rich, Say } from '../ui/bits'
import { confetti, sfx } from '../ui/fx'
import { Player, percent, tally, type Result } from '../ui/Player'
import { Report } from '../ui/Report'

export const Video = ({ yt, title }: { yt: string; title: string }) => <iframe title={`Video de ${title}`} src={`https://www.youtube-nocookie.com/embed/${yt}`} allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen style={{ width: '100%', aspectRatio: '16 / 9', border: 0, borderRadius: 'var(--r)' }} />

export function FamousSong({ f, back, lyrics }: { f: Famous; back: () => void; lyrics: () => void }) {
  const s = useStore(), ws = useMemo(() => words(f.vocab, 'canciones'), [f]), pool = useMemo(() => shuffle([...f.hear, ...f.trap]), [f]), [sel, setSel] = useState<string[]>([]), [checked, setChecked] = useState(false), [quiz, setQuiz] = useState(false), [res, setRes] = useState<Result[] | null>(null)
  useStudy(!res)
  const items = useMemo(() => f.q.map((l) => { const p = l.split('|').map((x) => x.trim()); return fromMcq({ q: p[0], answer: p[1], options: p.slice(1, -1), why: p[p.length - 1] }, 'song-' + f.id, 'listening') }), [f])
  if (res) return <Report results={res} title={f.title}><button className="btn go" onClick={back}>Más canciones</button><button className="btn" onClick={() => { setRes(null); setQuiz(false) }}>Volver a la canción</button></Report>
  if (quiz) return <Player items={items} title={f.title} onExit={() => setQuiz(false)} onFinish={(rs) => { setRes(rs); markDone('song-' + f.id); addAttempt({ kind: 'song', ref: 'song-' + f.id, title: `Canción: ${f.title}`, score: percent(rs), sk: tally(rs) }) }} />
  const ok = f.hear.filter((w) => sel.includes(w)).length
  return <div className="stack"><button className="btn quiet" style={{ justifySelf: 'start' }} onClick={back}>← Canciones</button><div className="row"><Badge l={f.level} /><span className="soft">{f.artist}</span></div><h1 lang="en">{f.title}</h1><p>{f.about}</p>
    <Video yt={f.yt} title={f.title} /><p className="small soft">¿No se ve? <a href={`https://www.youtube.com/watch?v=${f.yt}`} target="_blank" rel="noreferrer">Ábrela en YouTube</a> y vuelve aquí.</p>
    <section className="card stack"><h2>1. Palabras clave</h2><ul className="list">{ws.map((w) => <li key={w.en} className="row"><Say text={w.en} /><span className="grow"><b lang="en">{w.en}</b>: {w.es}<br /><span className="soft small" lang="en">{w.ex}</span></span></li>)}</ul><div><button className="btn" onClick={() => addCards(ws)} disabled={ws.every((w) => s.cards[w.en.toLowerCase()] && !s.cards[w.en.toLowerCase()].del)}>Guardar en mis tarjetas</button></div></section>
    <section className="card stack"><h2>2. Caza de palabras</h2><p>Pon la canción y toca las cinco palabras que oigas. Las otras cinco no aparecen.</p>
      <div className="chips" lang="en">{pool.map((w) => { const on = sel.includes(w), hit = f.hear.includes(w); return <button key={w} className={`opt ${checked ? (hit ? 'ok' : on ? 'no' : '') : ''}`} aria-pressed={on} disabled={checked || (!on && sel.length >= 5)} onClick={() => { sfx('pop'); setSel(on ? sel.filter((x) => x !== w) : [...sel, w]) }}>{w}</button> })}</div>
      {checked ? <p role="status"><strong className="num">{ok} de 5</strong>. {ok === 5 ? '¡Oído perfecto!' : 'Vuelve a escucharla y busca las verdes.'}</p> : <div><button className="btn go" disabled={sel.length < 5} onClick={() => { setChecked(true); addTally('listening', ok, 5, ok * 2); sfx(ok >= 4 ? 'win' : 'ok'); if (ok >= 4) confetti(40) }}>Comprobar</button></div>}</section>
    <section className="card stack tight"><h2>3. Gramática de la canción</h2><p><Rich t={f.grammar} /></p></section>
    <div className="row"><button className="btn go big" onClick={() => setQuiz(true)}>4. ¿La entendiste?</button><button className="btn big" onClick={lyrics}>Completar la letra</button></div>
    <p className="small soft">Para completar la letra, búscala en internet y pégala. Tiene derechos de autor, por eso no viene en la app.</p></div>
}

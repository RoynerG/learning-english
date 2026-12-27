import { Check, Languages, Plus, Volume2, X } from 'lucide-react'
import { Fragment, useEffect, useState, type ReactNode } from 'react'
import { translate } from '../lib/api'
import { lookup } from '../lib/content'
import { speak } from '../lib/speech'
import { addCards, useStore } from '../lib/store'
import type { Level } from '../lib/types'

export const go = (path: string) => { location.hash = path }
export const Badge = ({ l }: { l: Level | string }) => <span className={`badge l${l}`}>{l}</span>

/** Solo **negrita** y *cursiva*. */
export const Rich = ({ t }: { t: string }) => <>{t.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/).map((p, i) => p.startsWith('**') ? <strong key={i}>{p.slice(2, -2)}</strong> : p.startsWith('*') && p.length > 2 ? <em key={i}>{p.slice(1, -1).replace(/\*/g, '')}</em> : <Fragment key={i}>{p}</Fragment>)}</>

export function Say({ text, slow, label }: { text: string; slow?: boolean; label?: string }) {
  const [bad, setBad] = useState(false)
  return <button type="button" className={label ? 'btn' : 'btn icon'} aria-label={label ? undefined : slow ? 'Escuchar despacio' : 'Escuchar'} title={bad ? 'Este dispositivo no tiene una voz en inglés disponible' : undefined}
    onClick={async (e) => { e.stopPropagation(); setBad(!('speechSynthesis' in window)); await speak(text, slow) }}><Volume2 size={20} />{slow && !label ? <small>½</small> : null}{label}{bad && ' (sin voz)'}</button>
}
export const Meter = ({ v, color, label }: { v: number; color?: string; label: string }) => <div className="meter" role="img" aria-label={`${label}: ${Math.round(v)} %`} title={`${label}: ${Math.round(v)} %`}><i style={{ width: `${Math.max(0, Math.min(100, v))}%`, ['--fill' as string]: color }} /></div>

/** Texto en inglés donde cada palabra se puede tocar para ver su traducción. */
export function TapText({ paras }: { paras: string[] }) {
  const [w, setW] = useState<{ word: string; ctx: string } | null>(null)
  return <>
    <div className="prose" lang="en">{paras.map((p, i) => <p key={i}>{p.split(/([A-Za-z][A-Za-z'’-]*)/).map((t, j) => /^[A-Za-z]/.test(t) ? <span key={j} className="word" onClick={() => setW({ word: t, ctx: (p.match(/[^.!?]+[.!?]*/g) ?? [p]).find((s) => s.includes(t))?.trim().slice(0, 220) ?? '' })}>{t}</span> : t)}</p>)}</div>
    {w && <WordPop key={w.word + w.ctx} {...w} close={() => setW(null)} />}
  </>
}
function WordPop({ word, ctx, close }: { word: string; ctx: string; close: () => void }) {
  const hit = lookup(word), cards = useStore().cards, en = hit?.en ?? word.toLowerCase()
  const [es, setEs] = useState(hit?.es ?? ''), [err, setErr] = useState(false)
  useEffect(() => { let on = true; if (!hit) translate(word.toLowerCase()).then((t) => on && setEs(t), () => on && setErr(true)); return () => { on = false } }, [word, hit])
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === 'Escape' && close(); addEventListener('keydown', k); return () => removeEventListener('keydown', k) }, [close])
  const saved = cards[en.toLowerCase()] && !cards[en.toLowerCase()].del
  return <div className="card pop stack tight" role="dialog" aria-label={`Significado de ${word}`}>
    <div className="row between"><h2 lang="en">{en}</h2><button className="btn icon quiet" aria-label="Cerrar" onClick={close}><X size={20} /></button></div>
    <p>{es || (err ? 'No se pudo traducir. Revisa tu conexión.' : 'Traduciendo…')}</p>
    <div className="row"><Say text={word} /><button className="btn" disabled={!es || !!saved} onClick={() => addCards([hit ?? { en, es, ex: ctx, src: 'lectura' }])}>{saved ? <><Check size={18} />En tus tarjetas</> : <><Plus size={18} />Guardar tarjeta</>}</button></div>
  </div>
}
/** Traducción de una frase bajo demanda. */
export function Translate({ text }: { text: string }) {
  const [t, setT] = useState<string | null>(null)
  return t ? <p className="soft">{t}</p> : <button className="btn quiet" onClick={() => { setT('Traduciendo…'); translate(text.slice(0, 480)).then(setT, () => setT('No se pudo traducir. Revisa tu conexión.')) }}><Languages size={18} />Traducir</button>
}
export const Head = ({ title, sub, back, right }: { title: string; sub?: ReactNode; back?: string; right?: ReactNode }) => <header className="stack tight">
  {back && <a href={back} className="small soft">← Volver</a>}<div className="row between"><h1>{title}</h1>{right}</div>{sub && <p className="soft">{sub}</p>}</header>
export function Tabs<T extends string>({ value, set, items }: { value: T; set: (v: T) => void; items: [T, string][] }) {
  return <div className="tabs">{items.map(([k, n]) => <button key={k} aria-pressed={k === value} onClick={() => set(k)}>{n}</button>)}</div>
}

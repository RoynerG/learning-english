import { Lock } from 'lucide-react'
import { levelOpen, useStore } from '../lib/store'
import { LEVELS, type Level } from '../lib/types'
import { Badge, Head } from './bits'
import { Toto } from './Toto'

const before = (l: Level) => LEVELS[Math.max(0, LEVELS.indexOf(l) - 1)]
/** Pestañas de nivel: las que aún no se abren salen con candado. */
export function LevelTabs({ value, set, all }: { value: Level | 'all'; set: (l: Level) => void; all?: { label: string; pick: () => void } }) {
  const s = useStore()
  return <div className="tabs">{all && <button aria-pressed={value === 'all'} onClick={all.pick}>{all.label}</button>}{LEVELS.map((l) => { const ok = levelOpen(s, l); return <button key={l} aria-pressed={l === value} disabled={!ok} title={ok ? undefined : `Completa ${before(l)} para abrirlo`} aria-label={ok ? l : `${l}, bloqueado`} onClick={() => set(l)}>{!ok && <Lock size={14} aria-hidden="true" />} {l}</button> })}</div>
}
/** «Hay más al subir de nivel»: cuenta lo que sigue cerrado. */
export function MoreLocked({ items, what }: { items: { level: Level }[]; what: string }) {
  const s = useStore(), shut = items.filter((x) => !levelOpen(s, x.level)).length, next = LEVELS.find((l) => !levelOpen(s, l))
  return shut && next ? <p className="note row"><Lock size={20} aria-hidden="true" /><span>{shut} {what} más se abren al subir de nivel. Completa {before(next)} para abrir {next}.</span></p> : null
}
export function Locked({ level, unit, back }: { level: Level; unit?: string; back: string }) {
  return <div className="stack"><Head back={back} title="Todavía está cerrado" /><section className="card stack" style={{ justifyItems: 'center', textAlign: 'center' }}><Toto size={140} mood="sleep" />{unit ? <p>Aprueba antes la lección <b>{unit}</b>.</p> : <p>Completa <Badge l={before(level)} /> para abrir <Badge l={level} />. También se abre si apruebas el examen {before(level)}.</p>}<a className="btn go big" href="#/ruta">Ir a mi ruta</a></section></div>
}

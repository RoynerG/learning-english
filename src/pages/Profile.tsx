import { Check, UserPlus } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { COLORS, EYES, HAIR_COLORS, HAIR_GROUPS, ITEMS, SKINS, SLOT_NAME, cleanAvatar, itemKey, type Avatar, type Item, type Slot } from '../lib/avatar'
import { friends, sync, useSync, type Friend, type FriendList } from '../lib/api'
import { REWARD, coins, owns } from '../lib/coins'
import { streak } from '../lib/state'
import { buy, currentLevel, saveAvatar, useStore } from '../lib/store'
import { AccountCard, ShareCard } from '../ui/Account'
import { AvatarPic } from '../ui/Avatar'
import { Badge, Tabs } from '../ui/bits'
import { confetti, sfx } from '../ui/fx'

export const Coin = ({ n }: { n: number }) => <span className="coin num"><i aria-hidden="true" />{n.toLocaleString('es')}<span className="sr"> monedas</span></span>
const Swatches = ({ name, list, value, set }: { name: string; list: string[]; value: string; set: (v: string) => void }) => <div className="stack tight"><b>{name}</b><div className="chips">{list.map((c, i) => <button key={c} type="button" className="swatch" aria-label={`${name} ${i + 1}`} aria-pressed={c === value} style={{ background: c }} onClick={() => { sfx('pop'); set(c) }}>{c === value && <Check size={20} strokeWidth={4} />}</button>)}</div></div>
const Picks = ({ name, list, a, field, set }: { name?: string; list: [string, string][]; a: Avatar; field: 'hair' | 'eyes'; set: (v: string) => void }) => <div className="stack tight">{name && <b>{name}</b>}<div className="looks">{list.map(([id, n]) => <button key={id} type="button" className="look" aria-pressed={a[field] === id} onClick={() => { sfx('pop'); set(id) }}><AvatarPic a={{ ...a, [field]: id, hat: 'nada', glasses: 'nada', top: ['dino', 'oso', 'abeja'].includes(a.top) ? 'camiseta' : a.top }} size={74} bust /><small>{n}</small></button>)}</div></div>

/** Rasgos gratis: piel, pelo, ojos y color de ropa. */
export function Traits({ a, set }: { a: Avatar; set: (p: Partial<Avatar>) => void }) {
  const [g, setG] = useState(() => Math.max(0, HAIR_GROUPS.findIndex((x) => x[1].some(([id]) => id === a.hair))))
  return <div className="stack"><Swatches name="Piel" list={SKINS} value={a.skin} set={(skin) => set({ skin })} /><div className="stack tight"><b>Peinado</b><div className="wrap-tabs"><Tabs value={String(g)} set={(x) => setG(Number(x))} items={HAIR_GROUPS.map((x, i) => [String(i), x[0]])} /></div><Picks list={HAIR_GROUPS[g][1]} a={a} field="hair" set={(hair) => set({ hair })} /></div><Swatches name="Color de pelo" list={HAIR_COLORS} value={a.hairColor} set={(hairColor) => set({ hairColor })} /><Picks name="Ojos" list={EYES} a={a} field="eyes" set={(eyes) => set({ eyes })} /><Swatches name="Color de la ropa" list={COLORS} value={a.color} set={(color) => set({ color })} /></div>
}
function Shop({ a, set, tryOn }: { a: Avatar; set: (p: Partial<Avatar>) => void; tryOn: (i: Item | null) => void }) {
  const s = useStore(), have = coins(s), [slot, setSlot] = useState<Slot>('top'), [sel, setSel] = useState<Item | null>(null)
  const pick = (i: Item) => { sfx('pop'); if (owns(s, itemKey(i))) { setSel(null); tryOn(null); set({ [i.slot]: i.id }) } else { setSel(i); tryOn(i) } }
  return <div className="stack"><p className="soft">Aprueba lecciones y exámenes para ganar monedas: {REWARD.round} por vuelta nueva y {REWARD.exam} por aprobar un nivel.</p>
    <div className="wrap-tabs"><Tabs value={slot} set={(x) => { setSlot(x); setSel(null); tryOn(null) }} items={(Object.keys(SLOT_NAME) as Slot[]).map((k) => [k, SLOT_NAME[k]])} /></div>
    {sel && <div className="note row between popin" role="status"><span><b>{sel.name}</b>, <Coin n={sel.price} /></span>{have >= sel.price ? <button className="btn go" onClick={() => { buy(itemKey(sel)); set({ [sel.slot]: sel.id }); setSel(null); tryOn(null); sfx('win'); confetti(50) }}>Comprar y ponérmelo</button> : <span>Te faltan {sel.price - have}. ¡Una lección más!</span>}</div>}
    <div className="looks big">{ITEMS.filter((i) => i.slot === slot).sort((x, y) => x.price - y.price).map((i) => { const mine = owns(s, itemKey(i)), on = a[slot] === i.id; return <button key={i.id} className={`look ${mine ? '' : 'locked'}`} aria-pressed={sel ? sel.id === i.id : on} onClick={() => pick(i)}><AvatarPic a={{ ...a, [slot]: i.id }} size={92} bust={slot === 'hat' || slot === 'glasses'} feet={slot === 'pet'} /><b>{i.name}</b><small>{on ? 'Puesto' : mine ? 'Tuyo' : <Coin n={i.price} />}</small></button> })}</div></div>
}
function Card({ f, pos, me, children }: { f: Friend; pos?: number; me?: boolean; children?: React.ReactNode }) {
  return <li className={`friend ${me ? 'mine' : ''}`}>{pos && <b className="num pos">{['🥇', '🥈', '🥉'][pos - 1] ?? pos}</b>}<span className="photo"><AvatarPic a={f.avatar} size={60} bust /></span><span className="grow"><b>{f.name}{me ? ' (tú)' : ''}</b>{f.level && <span className="soft small row" style={{ gap: '0.5rem' }}><Badge l={f.level} />🔥 {f.streak} • {f.lessons} {f.lessons === 1 ? 'lección' : 'lecciones'}</span>}</span>{f.week !== undefined && <span className="num" style={{ textAlign: 'right' }}><b>⭐ {f.week}</b><br /><small className="soft">7 días</small></span>}{children}</li>
}
function Friends() {
  const { me } = useSync(), [d, setD] = useState<FriendList | null>(null), [err, setErr] = useState(''), [name, setName] = useState(''), [busy, setBusy] = useState(false), [msg, setMsg] = useState('')
  const run = useCallback(async (action: 'list' | 'request' | 'accept' | 'remove', data: { name?: string; id?: string } = {}) => { setErr(''); setBusy(true); try { setD(await friends(action, data)); setBusy(false); return true } catch (e) { setErr((e as Error).message); setBusy(false); return false } }, [])
  useEffect(() => { if (me?.session) void sync().then(() => run('list')) }, [me?.session, run])
  if (!me?.session) return <p className="note">{me ? 'La cuenta del dueño no tiene amigos. Crea un usuario normal para ti y úsalo para estudiar.' : 'Entra con tu cuenta para tener amigos.'}</p>
  const rank = d ? [...(d.me ? [d.me] : []), ...d.friends].sort((a, b) => (b.week ?? 0) - (a.week ?? 0)) : []
  return <div className="stack" style={{ gap: '1.5rem' }}>
    <form className="card stack" onSubmit={async (e) => { e.preventDefault(); setMsg(''); const n = name.trim(); if (await run('request', { name: n })) { setMsg(`Listo. Cuando ${n} acepte, aparecerá en tu lista.`); setName(''); sfx('ok') } }}><h2>Agregar amigo</h2><p className="soft">Tu usuario es <b>{me.name}</b>. Díselo a tus amigos o escribe el suyo.</p><div className="row"><input className="field grow" aria-label="Usuario de tu amigo" placeholder="Usuario" required minLength={3} maxLength={20} autoCapitalize="off" autoCorrect="off" spellCheck={false} value={name} onChange={(e) => setName(e.target.value)} /><button className="btn go" disabled={busy}><UserPlus size={19} />Agregar</button></div>{msg && <p className="note ok" role="status">{msg}</p>}{err && <p className="note no" role="alert">{err}</p>}</form>
    {!d && !err && <p className="soft">Cargando…</p>}
    {!!d?.in.length && <section className="card stack"><h2>Quieren ser tus amigos</h2><ul className="stack tight">{d.in.map((f) => <Card key={f.id} f={f}><span className="row"><button className="btn go" disabled={busy} onClick={async () => { if (await run('accept', { id: f.id })) { sfx('win'); confetti(50) } }}>Aceptar</button><button className="btn quiet" disabled={busy} onClick={() => void run('remove', { id: f.id })}>Rechazar</button></span></Card>)}</ul></section>}
    {d && <section className="card stack"><div><h2>Carrera de la semana</h2><p className="soft small">Estrellas de los últimos 7 días.</p></div><ol className="stack tight">{rank.map((f, i) => <Card key={f.id} f={f} pos={i + 1} me={f.id === d.me?.id} />)}</ol>{!d.friends.length && <p className="soft">Aún no tienes amigos aquí. ¡Agrega a alguien y compitan!</p>}</section>}
    {!!d && d.friends.length + d.out.length > 0 && <details className="card"><summary>Administrar amigos</summary><ul className="list" style={{ marginTop: '1rem' }}>{[...d.friends, ...d.out].map((f) => { const wait = d.out.includes(f); return <li key={f.id} className="row between"><span>{f.name}{wait && <span className="soft small"> • pendiente</span>}</span><button className="btn quiet" disabled={busy} onClick={() => { if (confirm(wait ? `¿Cancelar la solicitud a ${f.name}?` : `¿Quitar a ${f.name} de tus amigos?`)) void run('remove', { id: f.id }) }}>{wait ? 'Cancelar' : 'Quitar'}</button></li> })}</ul></details>}</div>
}
type Tab = 'look' | 'shop' | 'friends' | 'account'
export function Profile({ tab: first }: { tab?: string }) {
  const s = useStore(), { me } = useSync(), a = cleanAvatar(s.avatar), [tab, setTab] = useState<Tab>(first === 'amigos' ? 'friends' : first === 'cuenta' ? 'account' : first === 'tienda' ? 'shop' : 'look'), [trial, setTrial] = useState<Item | null>(null), [hop, setHop] = useState(0), st = streak(s)
  const set = (p: Partial<Avatar>) => { saveAvatar({ ...a, ...p }); setHop((n) => n + 1) }
  return <div className="stack" style={{ gap: '1.25rem' }}><section className="card hero"><button className="portrait" onClick={() => { sfx('pop'); setHop(hop + 1) }} aria-label="Saludar a tu personaje"><span key={hop} className={hop ? 'hop' : ''}><AvatarPic a={trial ? { ...a, [trial.slot]: trial.id } : a} size={170} move /></span></button>
      <div className="stack tight"><h1>{me && !me.key ? me.name : 'Tu personaje'}</h1><div className="row"><Badge l={currentLevel(s)} /><b>🔥 {st} {st === 1 ? 'día' : 'días'}</b></div><Coin n={coins(s)} />{trial && <p className="soft small">Te lo estás probando.</p>}</div></section>
    <div className="wrap-tabs"><Tabs value={tab} set={(t) => { setTab(t); setTrial(null) }} items={[['look', 'Personaje'], ['shop', 'Tienda'], ['friends', 'Amigos'], ['account', 'Cuenta']]} /></div>
    {tab === 'look' ? <section className="card"><Traits a={a} set={set} /></section> : tab === 'shop' ? <section className="card"><Shop a={a} set={set} tryOn={setTrial} /></section> : tab === 'friends' ? <Friends /> : <><AccountCard /><ShareCard /></>}</div>
}

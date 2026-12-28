import { Eye, EyeOff, LogIn } from 'lucide-react'
import { useState } from 'react'
import { cleanAvatar } from '../lib/avatar'
import { ApiError, changePassword, enter, enterGuest, enterOwner, hasLocal, leave, removeAccount, resetPassword, sync, useSync } from '../lib/api'
import { useStore } from '../lib/store'
import { AvatarPic } from './Avatar'

const go = async (set: (s: string) => void, busy: (b: boolean) => void, f: () => Promise<unknown>) => { set(''); busy(true); try { await f() } catch (e) { set((e as Error).message) } busy(false) }

/** Acceso siempre visible: nombre de la cuenta o botón para iniciar sesión. */
export function AccountChip({ current }: { current?: boolean }) {
  const { me, kind } = useSync(), s = useStore()
  if (!me) return <a href="#/cuenta" className="btn go chip-me" aria-current={current ? 'page' : undefined}><LogIn size={19} />Iniciar sesión</a>
  return <a href="#/perfil" className="me" aria-current={current ? 'page' : undefined} aria-label={`Mi perfil: ${me.name}`}><span className="photo"><AvatarPic a={cleanAvatar(s.avatar)} size={40} bust /></span><span className="me-name"><b>{me.name}</b><small>{kind === 'error' ? 'Sin sincronizar' : 'Mi perfil'}</small></span></a>
}
/** Contraseña con botón para verla u ocultarla. */
function Pass({ label, value, set, fresh, show, setShow }: { label: string; value: string; set: (v: string) => void; fresh?: boolean; show: boolean; setShow: (v: boolean) => void }) {
  return <label>{label}<span className="pass"><input className="field" type={show ? 'text' : 'password'} required minLength={fresh ? 8 : undefined} maxLength={200} autoComplete={fresh ? 'new-password' : 'current-password'} autoCapitalize="off" autoCorrect="off" spellCheck={false} value={value} onChange={(e) => set(e.target.value)} /><button type="button" aria-label={show ? 'Ocultar contraseña' : 'Ver contraseña'} aria-pressed={show} onClick={() => setShow(!show)}>{show ? <EyeOff size={21} /> : <Eye size={21} />}</button></span></label>
}
function ChangePassword() {
  const [old, setOld] = useState(''), [next, setNext] = useState(''), [show, setShow] = useState(false), [see, setSee] = useState(true), [err, setErr] = useState(''), [ok, setOk] = useState(false), [busy, setBusy] = useState(false)
  return <details onToggle={() => setOk(false)}><summary>Cambiar mi contraseña</summary><form className="stack" style={{ marginTop: '1rem' }} onSubmit={(e) => { e.preventDefault(); setOk(false); setShow(false); setSee(false); void go(setErr, setBusy, async () => { await changePassword(old, next); setOld(''); setNext(''); setOk(true) }) }}>
    <Pass label="Contraseña actual" value={old} set={setOld} show={show} setShow={setShow} /><Pass label="Contraseña nueva" value={next} set={setNext} fresh show={see} setShow={setSee} />
    <p className="small soft">Usa 8 caracteres o más y apúntala. En tus otros dispositivos tendrás que entrar de nuevo.</p>
    {err && <p className="note no" role="alert">{err}</p>}{ok && <p className="note ok" role="status">Listo, tu contraseña cambió.</p>}
    <div><button className="btn go" disabled={busy}>{busy ? 'Un momento…' : 'Guardar contraseña'}</button></div></form></details>
}
/** Entrar o crear cuenta. */
export function AccountForm({ gate }: { gate?: boolean }) {
  const [mode, setMode] = useState<'login' | 'register' | 'owner'>('login'), [name, setName] = useState(''), [pw, setPw] = useState(''), [err, setErr] = useState(''), [busy, setBusy] = useState(false), [down, setDown] = useState(false), [show, setShow] = useState(false)
  const isNew = mode === 'register', owner = mode === 'owner'
  return <form className="stack" onSubmit={(e) => { e.preventDefault(); if (!isNew && hasLocal(true) && !confirm('En este dispositivo hay progreso sin cuenta y se sumará a la cuenta en la que entras. Si es de otra persona, cancela. ¿Continuar?')) return; /* oculta antes de enviar, para que el navegador ofrezca guardarla */ setShow(false); void go(setErr, setBusy, async () => { try { await (owner ? enterOwner(pw.trim()) : enter(isNew ? 'register' : 'login', name, pw)); location.hash = '/' } catch (x) { setDown(!(x instanceof ApiError) || !x.status || (x.status >= 500 && !owner)); throw x } }) }}>
    <div className="tabs"><button type="button" aria-pressed={mode === 'login'} onClick={() => { setMode('login'); setShow(false) }}>Iniciar sesión</button><button type="button" aria-pressed={isNew} onClick={() => { setMode('register'); setShow(true) }}>Crear cuenta</button></div>
    {!owner && <label>Usuario<input className="field" required minLength={3} maxLength={20} autoComplete="username" autoCapitalize="off" autoCorrect="off" spellCheck={false} value={name} onChange={(e) => setName(e.target.value)} /></label>}
    <Pass key={mode} label={owner ? 'Clave del dueño' : isNew ? 'Elige una contraseña' : 'Contraseña'} value={pw} set={setPw} fresh={isNew} show={show} setShow={setShow} />
    {isNew && <p className="small soft">Usa 8 caracteres o más y apúntala. No pedimos correo, así que no se puede recuperar sola.</p>}
    {err && <p className="note no" role="alert">{err}</p>}
    {gate && down && <button type="button" className="btn" onClick={enterGuest}>Seguir sin cuenta por ahora</button>}
    <button className="btn go big" disabled={busy}>{busy ? 'Un momento…' : isNew ? 'Crear mi cuenta' : 'Entrar'}</button>
    <button type="button" className="btn quiet" onClick={() => { setErr(''); setShow(false); setMode(owner ? 'login' : 'owner') }}>{owner ? 'Entrar con usuario' : 'Soy el dueño de la app'}</button></form>
}
/** Bloque de Ajustes: cuenta, sincronización y, para el dueño, ayuda a otras personas. */
export function AccountCard() {
  const sy = useSync(), [msg, setMsg] = useState(''), [busy, setBusy] = useState(false), [del, setDel] = useState(''), [who, setWho] = useState(''), [np, setNp] = useState('')
  if (!sy.me) return <section className="card stack"><h2>Tu cuenta</h2><p>Con una cuenta, tu progreso se guarda y lo tienes igual en el PC y en el móvil. Cada persona usa la suya.</p><AccountForm /></section>
  const owner = !!sy.me.key
  return <section className="card stack"><h2>{owner ? 'Cuenta del dueño' : `Hola, ${sy.me.name}`}</h2>
    <p className={sy.kind === 'error' ? 'note no' : 'soft'} role="status">{sy.kind === 'busy' ? 'Sincronizando…' : sy.kind === 'error' ? sy.msg : sy.at ? `Sincronizado a las ${new Date(sy.at).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })}.${sy.ai ? ' Corrección con IA activada.' : ''}` : 'Conectado.'}</p>
    <div className="row"><button className="btn" onClick={() => void sync()}>Sincronizar ahora</button><button className="btn" disabled={busy} onClick={() => void go(setMsg, setBusy, async () => { if (!(await leave()) && confirm('No se pudo guardar tu último progreso. Si sales ahora, se perderá lo que no esté sincronizado. ¿Salir igualmente?')) await leave(true); location.hash = '/' })}>Cerrar sesión</button></div>
    {msg && <p className="note" role="status">{msg}</p>}
    {owner && <p className="soft small">Tu clave de dueño se cambia en Netlify, en la variable APP_PASSWORD.</p>}
    {owner ? <details><summary>Alguien olvidó su contraseña</summary><form className="stack" style={{ marginTop: '1rem' }} onSubmit={(e) => { e.preventDefault(); void go(setMsg, setBusy, async () => { await resetPassword(who, np); setMsg(`Listo. ${who} ya puede entrar con la contraseña nueva.`); setWho(''); setNp('') }) }}><label>Usuario<input className="field" required autoCapitalize="off" value={who} onChange={(e) => setWho(e.target.value)} /></label><label>Contraseña nueva<input className="field" required minLength={8} autoComplete="off" value={np} onChange={(e) => setNp(e.target.value)} /></label><div><button className="btn" disabled={busy}>Cambiar contraseña</button></div></form></details>
      : <><ChangePassword /><details><summary>Borrar mi cuenta</summary><form className="stack" style={{ marginTop: '1rem' }} onSubmit={(e) => { e.preventDefault(); if (confirm('Se borrarán tu cuenta y todo tu progreso, para siempre. ¿Continuar?')) void go(setMsg, setBusy, () => removeAccount(del)) }}><label>Escribe tu contraseña<input className="field" type="password" required autoComplete="current-password" value={del} onChange={(e) => setDel(e.target.value)} /></label><div><button className="btn" style={{ color: 'var(--no)' }} disabled={busy}>Borrar para siempre</button></div></form></details></>}</section>
}
export function ShareCard() {
  const [msg, setMsg] = useState('')
  return <section className="card stack"><h2>Compartir la app</h2><p>Cada persona crea su propia cuenta y solo ve su progreso.</p><div><button className="btn go" onClick={async () => { const url = location.origin; try { if (navigator.share) await navigator.share({ title: 'Andén', text: 'Aprende inglés con Toto', url }); else { await navigator.clipboard.writeText(url); setMsg('Enlace copiado.') } } catch (e) { if ((e as Error).name !== 'AbortError') setMsg(url) } }}>Compartir enlace</button></div>{msg && <p role="status">{msg}</p>}</section>
}

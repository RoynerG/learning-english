import { ClipboardCheck, Dumbbell, Gauge, House, Route as RouteIcon, Settings as Cog } from 'lucide-react'
import { Component, useEffect, useState, type ReactNode } from 'react'
import { didSaveFail, useSync } from './lib/api'
import { stopSpeaking } from './lib/speech'
import { addMinute, getState, useStore } from './lib/store'
import { Exams } from './pages/Exams'
import { Login } from './pages/Login'
import { Practice } from './pages/Practice'
import { ReadingPage } from './pages/Read'
import { Progress } from './pages/Progress'
import { RoutePage, UnitPage } from './pages/RoutePage'
import { SettingsPage } from './pages/Settings'
import { Today } from './pages/Today'
import { AccountChip, AccountPage } from './ui/Account'
import { Toto } from './ui/Toto'
import { Welcome } from './pages/Welcome'

const NAV = [['', 'Hoy', House], ['ruta', 'Ruta', RouteIcon], ['practicar', 'Practicar', Dumbbell], ['examenes', 'Exámenes', ClipboardCheck], ['progreso', 'Progreso', Gauge]] as const
const read = () => location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent)

export function App() {
  const s = useStore(), sy = useSync(), [path, setPath] = useState(read)
  useEffect(() => { const f = () => { stopSpeaking(); setPath(read()); scrollTo(0, 0) }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, [])
  useEffect(() => {
    const m = matchMedia('(prefers-color-scheme: dark)'), f = () => { const t = s.settings.theme; document.documentElement.dataset.theme = t === 'auto' ? (m.matches ? 'dark' : 'light') : t }
    f(); m.addEventListener('change', f); return () => m.removeEventListener('change', f)
  }, [s.settings.theme])
  useEffect(() => {
    // Suma minutos solo con la app visible y actividad (o audio) en el último minuto y medio.
    let last = Date.now(); const touch = () => { last = Date.now() }
    const evs = ['pointerdown', 'keydown', 'scroll'] as const; evs.forEach((e) => addEventListener(e, touch, { passive: true, capture: true }))
    const t = setInterval(() => { if (getState().settings.level && !document.hidden && (Date.now() - last < 90000 || window.speechSynthesis?.speaking)) addMinute() }, 60000)
    return () => { clearInterval(t); evs.forEach((e) => removeEventListener(e, touch, { capture: true })) }
  }, [])
  const [p = '', a, b] = path
  if (!sy.me && !sy.guest) return <Safe><Login /></Safe>
  if (!s.settings.level && sy.me && (sy.kind === 'busy' || sy.kind === 'idle')) return <main className="player" style={{ justifyItems: 'center', textAlign: 'center', paddingTop: '20vh' }}><Toto size={150} smoke /><p role="status">Cargando tu progreso…</p></main>
  if (!s.settings.level) return <main className="player" style={{ maxWidth: '46rem' }}><Safe><Welcome /></Safe></main>
  const tab = { unidad: 'ruta', lectura: 'practicar' }[p] ?? p
  return <div className="shell">
    <nav className="side" aria-label="Principal"><a href="#/" className="brand"><Toto size={46} />Andén</a>
      {NAV.map(([k, n, I]) => <a key={k} href={'#/' + k} className="nav" aria-current={tab === k ? 'page' : undefined}><I size={22} />{n}</a>)}
      <div className="foot"><a href="#/ajustes" className="nav" aria-current={p === 'ajustes' ? 'page' : undefined}><Cog size={22} />Ajustes</a><AccountChip current={p === 'cuenta'} /></div></nav>
    <main><div className="topbar"><a href="#/" className="brand"><Toto size={40} />Andén</a><AccountChip /></div>{didSaveFail() && <p className="note no" role="alert">Este navegador no deja guardar tu progreso. Exporta una copia en Ajustes.</p>}
      <Safe key={path.join('/')}>{p === 'ruta' ? <RoutePage /> : p === 'unidad' ? <UnitPage id={a} /> : p === 'practicar' ? <Practice section={a} arg={b} /> : p === 'lectura' ? <ReadingPage id={a} /> : p === 'examenes' ? <Exams /> : p === 'progreso' ? <Progress /> : p === 'ajustes' ? <SettingsPage /> : p === 'cuenta' ? <AccountPage /> : <Today />}</Safe></main>
  </div>
}
class Safe extends Component<{ children: ReactNode }, { e: Error | null }> {
  state = { e: null as Error | null }
  static getDerivedStateFromError(e: Error) { return { e } }
  render() { return this.state.e ? <div className="stack"><h1>Esta pantalla falló</h1><p>Tu progreso está guardado. Vuelve al inicio o recarga la app.</p><p className="soft small">{this.state.e.message}</p><button className="btn go" onClick={() => { location.hash = '/'; location.reload() }}>Recargar</button></div> : this.props.children }
}

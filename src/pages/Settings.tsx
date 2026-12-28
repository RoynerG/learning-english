import { useEffect, useRef, useState } from 'react'
import { forget, sync } from '../lib/api'
import { forecast, minutesFor } from '../lib/plan'
import { isState, today, type Settings } from '../lib/state'
import { speak, voices } from '../lib/speech'
import { absorb, getState, update, useStore } from '../lib/store'
import { LEVELS, type Level } from '../lib/types'
import { Head } from '../ui/bits'

export function SettingsPage() {
  const s = useStore().settings, [msg, setMsg] = useState(''), file = useRef<HTMLInputElement>(null), [vs, setVs] = useState(voices)
  useEffect(() => { const f = () => setVs(voices()); window.speechSynthesis?.addEventListener?.('voiceschanged', f); return () => window.speechSynthesis?.removeEventListener?.('voiceschanged', f) }, [])
  const put = (p: Partial<Settings>) => update((x) => { x.settings = { ...x.settings, ...p, at: Date.now() } })
  const f = forecast(s.level!, s.minutes, s.months)
  return <div className="stack" style={{ gap: '1.5rem', maxWidth: '42rem' }}><Head title="Ajustes" />
    <a href="#/cuenta" className="card row between" style={{ textDecoration: 'none' }}><b>Mi cuenta, cerrar sesión y compartir</b><span aria-hidden="true">→</span></a>
    <section className="card stack"><h2>Tu ritmo</h2><label>Minutos al día: {s.minutes}<input type="range" min={15} max={300} step={15} value={s.minutes} onChange={(e) => put({ minutes: +e.target.value })} /></label><label>Meses<select className="field" value={s.months} onChange={(e) => put({ months: +e.target.value })}>{[3, 6, 7, 8, 12, 18, 24].map((m) => <option key={m}>{m}</option>)}</select></label>
      <label>Nivel de partida<select className="field" value={s.level!} onChange={(e) => put({ level: e.target.value as Level })}>{LEVELS.map((l) => <option key={l}>{l}</option>)}</select></label>
      <p>Sumarás unas {f.hours} horas{f.reached ? <>: {f.reached} completo</> : null}. Para completar en {s.months} meses: B1 pide {minutesFor(s.level!, 'B1', s.months)} min al día, B2 pide {minutesFor(s.level!, 'B2', s.months)} y C1 pide {minutesFor(s.level!, 'C1', s.months)}.</p>
      <label>Tarjetas nuevas al día<select className="field" value={s.newPerDay} onChange={(e) => put({ newPerDay: +e.target.value })}>{[5, 10, 15, 20, 30].map((m) => <option key={m}>{m}</option>)}</select></label></section>
    <section className="card stack"><h2>Voz</h2><label>Acento<select className="field" value={s.accent} onChange={(e) => put({ accent: e.target.value as Settings['accent'], voice: '' })}><option value="en-US">Estadounidense</option><option value="en-GB">Británico</option></select></label>
      <label>Voz<select className="field" value={s.voice} onChange={(e) => put({ voice: e.target.value })}><option value="">Automática</option>{vs.map((v) => <option key={v.voiceURI} value={v.voiceURI}>{v.name} ({v.lang})</option>)}</select></label>{!vs.length && <p className="note">No se encontró ninguna voz en inglés. Instálala en los ajustes de texto a voz de tu dispositivo.</p>}
      <label>Velocidad: {s.rate.toFixed(2)}<input type="range" min={0.6} max={1.2} step={0.05} value={s.rate} onChange={(e) => put({ rate: +e.target.value })} /></label><button className="btn" onClick={() => void speak('Hello! This is how I will sound in your lessons.')}>Probar voz</button></section>
    <section className="card stack"><h2>Aspecto y sonidos</h2><label>Tema<select className="field" value={s.theme} onChange={(e) => put({ theme: e.target.value as Settings['theme'] })}><option value="auto">Según el sistema</option><option value="light">Claro</option><option value="dark">Oscuro</option></select></label><label className="row" style={{ display: 'flex' }}><input type="checkbox" style={{ width: '1.4rem', height: '1.4rem' }} checked={s.sound !== false} onChange={(e) => put({ sound: e.target.checked })} />Sonidos divertidos</label></section>
    <section className="card stack"><h2>Copia de seguridad</h2><div className="row"><button className="btn" onClick={() => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(getState())], { type: 'application/json' })); a.download = `anden-${today()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000) }}>Exportar progreso</button><button className="btn" onClick={() => file.current?.click()}>Importar</button></div>
      <input ref={file} hidden type="file" accept="application/json" onChange={async (e) => { const x = e.target.files?.[0]; if (!x) return; try { const d = JSON.parse(await x.text()); if (!isState(d)) throw 0; absorb(d); void sync(); setMsg('Copia importada y unida a tu progreso.') } catch { setMsg('Ese archivo no es una copia de Andén.') } e.target.value = '' }} />{msg && <p role="status">{msg}</p>}
      <button className="btn" style={{ color: 'var(--no)' }} onClick={() => { if (confirm('Se borrará el progreso de este dispositivo y se cerrará la sesión. Lo que ya esté guardado en tu cuenta no se borra. ¿Continuar?')) { forget(); location.hash = '/' } }}>Borrar el progreso de este dispositivo</button></section>
    <section className="card stack tight"><h2>Privacidad y versión</h2><p className="small soft">Versión {__BUILD__}</p><p className="small soft">Si creas una cuenta, el servidor guarda tu usuario, tu contraseña cifrada y tu progreso. No pide correo ni teléfono, y puedes borrarla cuando quieras. Al tocar una palabra que no está en el glosario, se envía a MyMemory para traducirla. Al pulsar «Revisar», tu texto se envía a LanguageTool o, si la IA está activada, a Claude. El reconocimiento de voz lo procesa tu navegador, que puede enviarlo a Google o Apple. Las grabaciones de shadowing no salen del dispositivo.</p></section></div>
}

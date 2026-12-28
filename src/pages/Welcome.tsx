import { useState } from 'react'
import { PLACEMENT_PASS, placementBlock } from '../lib/exercises'
import { addAttempt, update } from '../lib/store'
import { LEVELS, type Level } from '../lib/types'
import { Player, percent, tally, type Result } from '../ui/Player'
import { Badge, go } from '../ui/bits'
import { AccountForm } from '../ui/Account'
import { Scene, Toto } from '../ui/Toto'

export const CAN: Record<Level, string> = { A1: 'Empiezas desde cero: presentarte, rutinas y frases básicas.', A2: 'Te manejas en lo cotidiano. Toca contar el pasado y hacer planes.', B1: 'Conversas con esfuerzo. Toca ganar soltura en trabajo y viajes.', B2: 'Te comunicas bien. Toca argumentar y afinar.', C1: 'Hablas con fluidez. Toca precisión y registro.', C2: 'Nivel muy alto. Toca matices, ironía y naturalidad.' }

/** Prueba escalonada: sube de nivel mientras acierta 4 de 5. */
export function Placement({ onDone, onExit }: { onDone: (l: Level) => void; onExit: () => void }) {
  const [n, setN] = useState(0), [items, setItems] = useState(() => placementBlock('A1')), [all, setAll] = useState<Result[]>([])
  return <Player key={n} exam title={`Prueba de ubicación, tramo ${LEVELS[n]}`} items={items} onExit={onExit} onFinish={(rs) => {
    const total = [...all, ...rs], pass = rs.filter((r) => r.ok).length >= PLACEMENT_PASS
    if (pass && n < 5) { setAll(total); setItems(placementBlock(LEVELS[n + 1])); setN(n + 1); return }
    addAttempt({ kind: 'placement', ref: 'placement', title: `Ubicación: ${LEVELS[n]}`, score: percent(total), sk: tally(total) }); onDone(LEVELS[n])
  }} />
}
export function Welcome() {
  const [step, setStep] = useState<'hi' | 'test' | 'result'>('hi'), [level, setLevel] = useState<Level>('A1'), [login, setLogin] = useState(false)
  const start = (l: Level) => { update((s) => { s.settings = { ...s.settings, level: l, at: Date.now() } }); go('/') }
  if (step === 'test') return <Placement onExit={() => setStep('hi')} onDone={(l) => { setLevel(l); setStep('result') }} />
  if (step === 'result') return <div className={`card stack l${level}`} style={{ justifyItems: 'center', textAlign: 'center' }}><Toto size={150} mood="wow" /><div className="row"><Badge l={level} /><span className="soft">Tu punto de partida</span></div><h1>Empiezas en {level}</h1><p>{CAN[level]}</p><p className="soft">La prueba mide gramática y vocabulario. Los exámenes de nivel miden también escucha, lectura, escritura y habla.</p><div className="row"><button className="btn go big" onClick={() => start(level)}>¡Subir al tren!</button>{level !== 'A1' && <button className="btn big" onClick={() => start('A1')}>Prefiero empezar en A1</button>}</div></div>
  return <div className="stack"><Scene><h1>¡Hola! Soy Toto</h1><p><b>Te llevo de A1 a C2 en inglés, parada a parada.</b></p></Scene>
    <button className="btn go big" onClick={() => start('A1')}>Empiezo desde cero</button><button className="btn big" onClick={() => setStep('test')}>Ya sé algo: probar mi nivel</button>
    {login ? <section className="card enter"><AccountForm start="login" /></section> : <button className="btn big" onClick={() => setLogin(true)}>Iniciar sesión</button>}</div>
}

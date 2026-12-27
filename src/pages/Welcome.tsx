import { useState } from 'react'
import { PLACEMENT_PASS, placementBlock } from '../lib/exercises'
import { addAttempt, update } from '../lib/store'
import { LEVELS, type Level } from '../lib/types'
import { Player, percent, tally, type Result } from '../ui/Player'
import { Badge, go } from '../ui/bits'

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
  const [step, setStep] = useState<'hi' | 'test' | 'result'>('hi'), [level, setLevel] = useState<Level>('A1')
  const start = (l: Level) => { update((s) => { s.settings = { ...s.settings, level: l, at: Date.now() } }); go('/') }
  if (step === 'test') return <Placement onExit={() => setStep('hi')} onDone={(l) => { setLevel(l); setStep('result') }} />
  if (step === 'result') return <div className={`sign l${level}`}><div className="row"><Badge l={level} /><span className="soft">Tu punto de partida</span></div><h1>Empiezas en {level}</h1><p>{CAN[level]}</p><p className="soft">La prueba mide gramática y vocabulario. Los exámenes de nivel miden también escucha, lectura, escritura y habla.</p><div className="row"><button className="btn go big" onClick={() => start(level)}>Subir a la línea</button>{level !== 'A1' && <button className="btn big" style={{ color: 'var(--ink)' }} onClick={() => start('A1')}>Prefiero empezar en A1</button>}</div></div>
  return <div className="stack"><div className="sign lA1"><img src="/icon.svg" alt="" width="56" height="56" /><h1>Andén: tu línea de inglés, de A1 a C2</h1><p>Lecciones, tarjetas, voz, lecturas, canciones y exámenes con nota. Primero veamos en qué estación subes.</p>
    <div className="row"><button className="btn go big" onClick={() => setStep('test')}>Hacer la prueba de ubicación</button><button className="btn big" style={{ color: 'var(--ink)' }} onClick={() => start('A1')}>Empiezo desde cero</button></div><p className="soft small">La prueba dura entre 2 y 8 minutos.</p></div>
    <p className="soft">¿Ya usas Andén en otro dispositivo? Entra con «Empiezo desde cero» y escribe tu clave en Ajustes: tu progreso y tu nivel se recuperan.</p></div>
}

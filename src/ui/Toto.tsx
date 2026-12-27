import { useEffect, useRef, useState } from 'react'
import { speak } from '../lib/speech'
import { sfx } from './fx'

export type Mood = 'happy' | 'wow' | 'sad' | 'sleep'
/** Toto, el trencito. Parpadea, sigue el puntero con la mirada y cambia de cara. */
export function Toto({ mood = 'happy', size = 120, look, smoke }: { mood?: Mood; size?: number; look?: boolean; smoke?: boolean }) {
  const ref = useRef<SVGSVGElement>(null), [eye, setEye] = useState({ x: 0, y: 0 })
  useEffect(() => {
    if (!look) return
    const f = (e: PointerEvent) => { const r = ref.current?.getBoundingClientRect(); if (!r) return; const dx = e.clientX - (r.left + r.width * 0.64), dy = e.clientY - (r.top + r.height / 2), d = Math.hypot(dx, dy) || 1; setEye({ x: (dx / d) * 3, y: (dy / d) * 3 }) }
    addEventListener('pointermove', f, { passive: true }); return () => removeEventListener('pointermove', f)
  }, [look])
  const mouth = { happy: 'M92 86 Q102 97 112 86', wow: 'M95 85 Q102 103 109 85 Z', sad: 'M94 93 Q102 85 110 93', sleep: 'M97 89 Q102 92 107 89' }[mood]
  return <svg ref={ref} className={`toto m-${mood}`} viewBox="0 0 160 134" width={size} height={size * 0.84} aria-hidden="true">
    {smoke && <g className="smoke" fill="#fff"><circle cx="115" cy="8" r="8" /><circle cx="115" cy="8" r="6" /><circle cx="115" cy="8" r="7" /></g>}
    <g className="toto-body">
      <rect x="105" y="24" width="20" height="26" rx="5" fill="#8f6be0" /><rect x="98" y="17" width="34" height="13" rx="6.5" fill="#ffd23f" />
      <rect x="42" y="44" width="106" height="66" rx="31" fill="#ff8a73" /><rect x="52" y="50" width="84" height="12" rx="6" fill="#fff" opacity=".28" />
      <rect x="16" y="22" width="58" height="88" rx="17" fill="#f5705a" /><rect x="8" y="12" width="74" height="17" rx="8.5" fill="#ffd23f" /><rect x="28" y="38" width="33" height="29" rx="10" fill="#d9f1ff" /><path d="M33 60 L46 42" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
      <ellipse cx="78" cy="84" rx="7" ry="4.5" fill="#ffc0b3" /><ellipse cx="127" cy="84" rx="7" ry="4.5" fill="#ffc0b3" />
      {mood === 'sleep' ? <g fill="none" stroke="#3b2f5c" strokeWidth="4" strokeLinecap="round"><path d="M81 72 Q88 78 95 72" /><path d="M109 72 Q116 78 123 72" /></g>
        : <g className="eyes"><ellipse cx="88" cy="71" rx="9" ry="11" fill="#fff" /><ellipse cx="116" cy="71" rx="9" ry="11" fill="#fff" /><g transform={`translate(${eye.x} ${eye.y})`}><circle cx="88" cy="72" r="6" fill="#3b2f5c" /><circle cx="116" cy="72" r="6" fill="#3b2f5c" /><circle cx="90" cy="69.5" r="2.2" fill="#fff" /><circle cx="118" cy="69.5" r="2.2" fill="#fff" /></g></g>}
      <path d={mouth} fill={mood === 'wow' ? '#a8324a' : 'none'} stroke="#3b2f5c" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="22" y="103" width="122" height="10" rx="5" fill="#8f6be0" />
    </g>
    {[42, 82, 122].map((x) => <g key={x} className="wheel" style={{ transformOrigin: `${x}px 116px` }}><circle cx={x} cy="116" r="14" fill="#3b2f5c" /><circle cx={x} cy="116" r="7" fill="#ffd23f" /><path d={`M${x} 105v22M${x - 11} 116h22`} stroke="#ffd23f" strokeWidth="2.5" /></g>)}
  </svg>
}

const CHEERS: [string, string][] = [['You can do it!', '¡Tú puedes!'], ['All aboard!', '¡Todos a bordo!'], ['Nice to see you!', '¡Qué gusto verte!'], ['One step at a time.', 'Paso a paso.'], ["Let's go!", '¡Vamos!'], ['Practice makes perfect.', 'La práctica hace al maestro.'], ['Keep it up!', '¡Sigue así!'], ['Mistakes help you learn.', 'Los errores te ayudan a aprender.']]
/** Paisaje animado. Al tocar a Toto, pita y dice una frase en inglés. */
export function Scene({ children, mood = 'happy' }: { children: React.ReactNode; mood?: Mood }) {
  const h = new Date().getHours(), night = h >= 19 || h < 6, [say, setSay] = useState(-1), [hop, setHop] = useState(0)
  const tap = () => { const n = (say + 1 + Math.floor(Math.random() * (CHEERS.length - 1))) % CHEERS.length; setSay(n); setHop(hop + 1); sfx('toot'); setTimeout(() => void speak(CHEERS[n][0]), 480) }
  return <section className={`scene ${night ? 'night' : ''}`}>
    <div className="sky" aria-hidden="true"><i className="sun" />{[0, 1, 2].map((i) => <i key={i} className={`cloud c${i}`} />)}
      {[1, 2].map((k) => <svg key={k} className={`hills h${k}`} viewBox="0 0 1200 120" preserveAspectRatio="none"><path d={k === 1 ? 'M0 70 Q150 0 300 70 T600 70 T900 70 T1200 70 V120 H0Z' : 'M0 80 Q100 40 200 80 T400 80 T600 80 T800 80 T1000 80 T1200 80 V120 H0Z'} /></svg>)}<i className="rail" /></div>
    <div className="scene-top">{children}</div>
    <button className="rider" onClick={tap} aria-label="Tocar a Toto"><span className="bubble-say" role="status">{say < 0 ? <><b>¡Tócame!</b></> : <><b lang="en">{CHEERS[say][0]}</b><small>{CHEERS[say][1]}</small></>}</span><span key={hop} className={hop ? 'hop' : ''}><Toto mood={say >= 0 && hop % 3 === 0 ? 'wow' : mood} size={148} look smoke /></span></button>
  </section>
}
/** Número que sube hasta su valor. */
export function CountUp({ to }: { to: number }) {
  const [n, setN] = useState(0)
  useEffect(() => { if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setN(to); return } const t0 = performance.now(); let id = 0; const f = (t: number) => { const k = Math.min(1, (t - t0) / 900); setN(Math.round(to * (1 - (1 - k) ** 3))); if (k < 1) id = requestAnimationFrame(f) }; id = requestAnimationFrame(f); return () => cancelAnimationFrame(id) }, [to])
  return <>{n}</>
}
/** Un sello por lección. Las primeras de cada nivel conservan el suyo. */
const FIRST: Record<string, string[]> = { A1: ['👋', '🍎', '🏠', '☕', '❓', '🛋️', '🏊', '⏰', '🎧', '🍕', '🔢', '🦒', '🗺️', '👗', '📸', '💬', '🎨', '🍳', '🎁', '🌦️', '👜', '⚽', '🍨', '💌', '🤒'], A2: ['📅', '🎁', '📖', '🚀', '🏆', '🧮', '🩺', '⛈️', '🌍', '💡', '☂️', '🐢', '✈️', '👶', '📞', '👍', '🕵️', '🪞', '🔗', '🧾', '⏱️', '🌄', '🔌', '🎱', '📆'], B1: ['🧳', '🌱', '🌧️', '🌈', '🏗️', '🧩', '🎯', '🗣️', '🔍', '🧸', '🥱', '🤔', '🏋️', '👥', '🎉', '🛠️', '🍀', '⏪', '🙃', '🏔️', '🙌', '🥗', '♻️', '🛄', '🎞️', '🫂'], B2: ['🔮', '🎬', '✂️', '🌠', '⚖️', '🔭', '🕰️', '🤝', '🎩', '🪝', '🎙️', '🤖', '📧', '🧲', '📈', '⭐', '🧷', '📣', '💥', '🪛', '👮', '📰', '🏃', '🧠', '💊', '😤'], C1: ['🎭', '🔦', '🕊️', '🧵', '📜', '🔬', '🎲', '🌉', '🖋️', '🪢', '⚓', '🎤', '🧬', '🔎', '🖼️', '🎰', '🧱', '💹', '💭', '🛡️', '🗄️', '🧦', '📿', '🌫️', '✒️'], C2: ['🎨', '🪞', '🫖', '💼', '👑', '🪓', '🎓', '🇬🇧', '🃏', '💎', '🌙', '🤫', '🌶️', '⚖️', '🧪', '📢', '🦁', '🎭', '🗞️', '🦉', '📱', '✏️', '🏁'] }
export const stickerOf = (id: string) => FIRST[id.slice(0, 2).toUpperCase()]?.[Number(id.slice(3)) - 1] ?? '🌟'

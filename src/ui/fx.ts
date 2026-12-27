import { getState } from '../lib/store'

/* Sonidos cortos hechos con WebAudio: sin archivos. */
let ctx: AudioContext | null = null
function note(f: number, at: number, len: number, type: OscillatorType = 'triangle', vol = 0.12) {
  if (!ctx) return
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at
  o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.001, t + len)
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + len + 0.02)
}
export function sfx(name: 'ok' | 'no' | 'win' | 'toot' | 'pop') {
  if (getState().settings.sound === false || !('AudioContext' in window)) return
  try {
    ctx ??= new AudioContext(); void ctx.resume()
    if (name === 'ok') { note(660, 0, 0.14); note(990, 0.09, 0.22) }
    if (name === 'no') { note(330, 0, 0.16, 'sine'); note(262, 0.12, 0.24, 'sine') }
    if (name === 'win') [523, 659, 784, 1047].forEach((f, i) => note(f, i * 0.1, 0.32))
    if (name === 'toot') for (const at of [0, 0.24]) { note(466, at, 0.2, 'square', 0.035); note(587, at, 0.2, 'square', 0.035) }
    if (name === 'pop') note(520, 0, 0.07, 'sine', 0.08)
  } catch { /* sin audio */ }
}

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const COLORS = ['#ff8a73', '#ffd23f', '#5cc98f', '#6db8f5', '#b98ae8', '#ff9ec4']
export function confetti(n = 60) {
  if (calm()) return
  const box = document.createElement('div'); box.className = 'confetti'; box.setAttribute('aria-hidden', 'true'); document.body.append(box)
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i'); p.style.background = COLORS[i % COLORS.length]; if (i % 3 === 0) p.style.borderRadius = '50%'; box.append(p)
    const x = (Math.random() - 0.5) * Math.min(innerWidth, 900), up = 180 + Math.random() * 260
    p.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: `translate(${x * 0.7}px,${-up}px) rotate(${Math.random() * 360}deg)`, opacity: 1, offset: 0.35, easing: 'ease-in' }, { transform: `translate(${x}px,${innerHeight * 0.6}px) rotate(${Math.random() * 1080}deg)`, opacity: 0 }], { duration: 1500 + Math.random() * 1100, easing: 'cubic-bezier(.2,.8,.4,1)', fill: 'forwards' })
  }
  setTimeout(() => box.remove(), 2700)
}

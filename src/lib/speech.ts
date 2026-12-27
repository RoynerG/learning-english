import { getState } from './store'

/* ---------- Voz sintética ---------- */
export const voices = () => ('speechSynthesis' in window ? speechSynthesis.getVoices().filter((v) => /^en[-_]/i.test(v.lang)) : [])
const norm = (l: string) => l.replace('_', '-').toLowerCase()
function pickVoice(second = false) {
  const { voice, accent } = getState().settings, vs = voices()
  const best = [...vs].sort((a, b) => score(b) - score(a))
  function score(v: SpeechSynthesisVoice) { return (norm(v.lang) === accent.toLowerCase() ? 4 : 0) + (/natural|neural|premium|enhanced|google/i.test(v.name) ? 2 : 0) }
  const main = vs.find((v) => v.voiceURI === voice) ?? best[0]
  return second ? best.find((v) => v.name !== main?.name) ?? main : main
}
let run = 0
export function stopSpeaking() { run++; if ('speechSynthesis' in window) speechSynthesis.cancel() }
function utter(text: string, rate: number, second: boolean) {
  return new Promise<boolean>((done) => {
    const u = new SpeechSynthesisUtterance(text), v = pickVoice(second)
    if (v) u.voice = v
    u.lang = v?.lang.replace('_', '-') ?? getState().settings.accent; u.rate = rate; if (second) u.pitch = 0.85
    // Algunos navegadores nunca disparan «end»: se corta por tiempo.
    const t = setTimeout(() => done(false), 4000 + text.length * 160 / rate)
    u.onend = () => { clearTimeout(t); done(true) }; u.onerror = () => { clearTimeout(t); done(false) }
    speechSynthesis.speak(u)
  })
}
export async function speak(text: string, slow = false): Promise<boolean> {
  if (!('speechSynthesis' in window)) return false
  text = text.replace(/\s*\([^)]*\)/g, ''); stopSpeaking(); const me = run, rate = getState().settings.rate * (slow ? 0.65 : 1)
  // Por frases: Chrome corta los textos largos a los ~15 s.
  for (const part of text.match(/[^.!?]+[.!?]*["”]?\s*/g) ?? [text]) { if (me !== run) return false; if (!(await utter(part.trim(), rate, false)) && me === run) return false }
  return me === run
}
export async function speakDialogue(lines: { who: 'A' | 'B'; text: string }[], onLine?: (i: number) => void, slow = false) {
  if (!('speechSynthesis' in window)) return false
  stopSpeaking(); const me = run, rate = getState().settings.rate * (slow ? 0.7 : 1)
  for (let i = 0; i < lines.length; i++) { if (me !== run) return false; onLine?.(i); await utter(lines[i].text, rate, lines[i].who === 'B') }
  if (me === run) onLine?.(-1)
  return true
}

/* ---------- Reconocimiento ---------- */
interface Rec { lang: string; interimResults: boolean; maxAlternatives: number; continuous: boolean; start(): void; stop(): void; abort(): void; onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null; onerror: ((e: { error: string }) => void) | null; onend: (() => void) | null }
const Ctor = () => { const w = window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec }; return w.SpeechRecognition ?? w.webkitSpeechRecognition }
export const canRecognize = () => !!Ctor()
const ERR: Record<string, string> = { 'not-allowed': 'El navegador no tiene permiso para usar el micrófono.', 'service-not-allowed': 'El reconocimiento de voz está desactivado en este dispositivo.', 'no-speech': 'No se oyó nada. Acércate al micrófono e inténtalo de nuevo.', network: 'El reconocimiento de voz necesita conexión a internet.', 'audio-capture': 'No se encontró un micrófono.' }

export function listen(onPartial?: (t: string) => void, long = false): { result: Promise<string[]>; stop: () => void } {
  const C = Ctor()
  if (!C) return { result: Promise.reject(new Error('Este navegador no reconoce voz.')), stop: () => {} }
  stopSpeaking()
  const r = new C(); r.lang = getState().settings.accent; r.interimResults = true; r.maxAlternatives = 4; r.continuous = long
  let alts: string[] = [], partial = '', fail = ''
  const result = new Promise<string[]>((ok, no) => {
    // En iOS, como app instalada, a veces arranca y nunca responde.
    let t = setTimeout(() => { fail = 'El reconocimiento no respondió. En iPhone suele funcionar mejor en Safari que como app instalada.'; r.abort(); no(new Error(fail)) }, long ? 90000 : 12000)
    r.onresult = (e) => {
      const rs = Array.from(e.results); partial = rs.map((x) => x[0].transcript).join(' '); onPartial?.(partial)
      if (!long && rs[0]?.isFinal) { alts = Array.from(rs[0]).map((a) => a.transcript); r.stop() }
    }
    r.onerror = (e) => { if (e.error !== 'aborted') fail = ERR[e.error] ?? 'El reconocimiento de voz falló.' }
    r.onend = () => { clearTimeout(t); const got = alts.length ? alts : partial ? [partial] : []; got.length ? ok(got) : no(new Error(fail || ERR['no-speech'])) }
    try { r.start() } catch { clearTimeout(t); no(new Error('El micrófono ya está en uso.')) }
  })
  return { result, stop: () => r.stop() }
}

/* ---------- Grabadora ---------- */
export const canRecord = () => !!navigator.mediaDevices?.getUserMedia && 'MediaRecorder' in window
export async function recorder(): Promise<{ stop: () => Promise<string> }> {
  stopSpeaking()
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true }), m = new MediaRecorder(stream), chunks: Blob[] = []
  m.ondataavailable = (e) => chunks.push(e.data); m.start()
  return { stop: () => new Promise((ok) => { m.onstop = () => { stream.getTracks().forEach((t) => t.stop()); ok(URL.createObjectURL(new Blob(chunks, { type: m.mimeType }))) }; m.stop() }) }
}

import { beforeEach, describe, expect, it, vi } from 'vitest'
import { empty } from '../src/lib/state'

let blob: { data: unknown; etag: string } | null = null, raceOnce = false
vi.mock('@netlify/blobs', () => ({ getStore: () => ({
  getWithMetadata: async () => (blob ? { ...structuredClone(blob), metadata: {} } : null),
  setJSON: async (_k: string, data: unknown, o: { onlyIfMatch?: string; onlyIfNew?: boolean }) => {
    if (raceOnce) { raceOnce = false; const s = empty(); s.done.otro = 5; blob = { data: s, etag: 'x9' } }
    if (o.onlyIfNew ? blob : blob?.etag !== o.onlyIfMatch) return { modified: false }
    blob = { data, etag: 'e' + Math.random() }; return { modified: true }
  } }) }))
const parse = vi.fn()
vi.mock('@anthropic-ai/sdk', async (orig) => { const m = await orig<typeof import('@anthropic-ai/sdk')>(); class Fake { messages = { parse } } return { ...m, default: Object.assign(Fake, { APIError: m.default.APIError, RateLimitError: m.default.RateLimitError, APIConnectionTimeoutError: m.default.APIConnectionTimeoutError }) } })
const { default: sync } = await import('../netlify/functions/sync')
const { default: ai } = await import('../netlify/functions/ai')
const KEY = 'una clave con ñ larga'
const req = (b: unknown, key = KEY) => new Request('https://x/api', { method: 'POST', headers: { 'x-app-key': encodeURIComponent(key) }, body: typeof b === 'string' ? b : JSON.stringify(b) })
beforeEach(() => { blob = null; raceOnce = false; parse.mockReset(); process.env.APP_PASSWORD = KEY; process.env.ANTHROPIC_API_KEY = 'x' })

describe('sync', () => {
  it('rechaza sin clave correcta o sin configurar', async () => { expect((await sync(req({ state: empty() }, 'mala'))).status).toBe(401); process.env.APP_PASSWORD = 'corta'; expect((await sync(req({ state: empty() }, 'corta'))).status).toBe(503); expect(blob).toBeNull() })
  it('une dos dispositivos', async () => { const a = empty(), b = empty(); a.done.pc = 1; b.done.movil = 2; await sync(req({ state: a })); const r = await (await sync(req({ state: b }))).json(); expect(r.state.done).toEqual({ pc: 1, movil: 2 }); expect(r.ai).toBe(true) })
  it('no pierde datos si otro dispositivo escribe a la vez', async () => { const a = empty(); a.done.mio = 1; raceOnce = true; const r = await (await sync(req({ state: a }))).json(); expect(r.state.done).toEqual({ mio: 1, otro: 5 }) })
  it('rechaza basura y no pisa una copia dañada', async () => { expect((await sync(req('{'))).status).toBe(400); expect((await sync(req({ state: { v: 2 } }))).status).toBe(400); blob = { data: 'roto', etag: 'z' }; expect((await sync(req({ state: empty() }))).status).toBe(500); expect(blob.data).toBe('roto') })
})
describe('ia', () => {
  const talk = { mode: 'talk', scene: 's', level: 'A1', turns: [{ role: 'user', content: 'hi' }] }
  it('responde y valida', async () => { parse.mockResolvedValue({ stop_reason: 'end_turn', parsed_output: { reply: 'Hi?', correction: '', tip: '' } }); expect((await (await ai(req(talk))).json()).reply).toBe('Hi?'); expect((await ai(req({ ...talk, level: 'Z' }))).status).toBe(400); expect((await ai(req(talk, 'no'))).status).toBe(401) })
  it('rechazo del modelo y sin IA', async () => { parse.mockResolvedValue({ stop_reason: 'refusal', parsed_output: null }); expect((await ai(req(talk))).status).toBe(502); delete process.env.ANTHROPIC_API_KEY; expect((await ai(req(talk))).status).toBe(503) })
})

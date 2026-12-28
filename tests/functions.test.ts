import { beforeEach, describe, expect, it, vi } from 'vitest'
import { empty } from '../src/lib/state'

type B = { data: unknown; etag: string }
const db = new Map<string, Map<string, B>>()
let race: (() => void) | null = null
const st = (n: string) => db.get(n) ?? db.set(n, new Map()).get(n)!
vi.mock('@netlify/blobs', () => ({ getStore: ({ name }: { name: string }) => ({
  getWithMetadata: async (k: string) => { const b = st(name).get(k); return b ? { ...structuredClone(b), metadata: {} } : null },
  setJSON: async (k: string, data: unknown, o: { onlyIfMatch?: string; onlyIfNew?: boolean }) => { if (race) { const f = race; race = null; f() } const b = st(name).get(k); if (o.onlyIfNew ? b : b?.etag !== o.onlyIfMatch) return { modified: false }; st(name).set(k, { data: structuredClone(data), etag: 'e' + Math.random() }); return { modified: true } },
  delete: async (k: string) => { st(name).delete(k) }, list: async ({ prefix }: { prefix: string }) => ({ blobs: [...st(name).keys()].filter((k) => k.startsWith(prefix)).map((key) => ({ key })) }),
}) }))
const parse = vi.fn()
vi.mock('@anthropic-ai/sdk', async (orig) => { const m = await orig<typeof import('@anthropic-ai/sdk')>(); class Fake { messages = { parse } } return { ...m, default: Object.assign(Fake, { APIError: m.default.APIError, RateLimitError: m.default.RateLimitError, APIConnectionTimeoutError: m.default.APIConnectionTimeoutError }) } })
const { default: sync } = await import('../netlify/functions/sync')
const { default: ai } = await import('../netlify/functions/ai')
const { default: account } = await import('../netlify/functions/account')
const KEY = 'una clave con ñ larga'
const req = (b: unknown, h: Record<string, string> = { 'x-app-key': encodeURIComponent(KEY) }) => new Request('https://x/api', { method: 'POST', headers: h, body: typeof b === 'string' ? b : JSON.stringify(b) })
const acc = async (b: unknown, h: Record<string, string> = {}) => { const r = await account(req(b, h)); return { s: r.status, ...(await r.json()) } }
const st8 = (k: string) => { const s = empty(); s.done[k] = 1; return { state: s } }
beforeEach(() => { db.clear(); race = null; parse.mockReset(); process.env.APP_PASSWORD = KEY; process.env.ANTHROPIC_API_KEY = 'x'; delete process.env.AI_FOR_ALL; delete process.env.MAX_USERS })

describe('sync del dueño', () => {
  it('rechaza sin clave correcta o sin configurar', async () => { expect((await sync(req({ state: empty() }, { 'x-app-key': 'mala' }))).status).toBe(401); expect((await sync(req({ state: empty() }, {}))).status).toBe(401); process.env.APP_PASSWORD = 'corta'; expect((await sync(req({ state: empty() }, { 'x-app-key': 'corta' }))).status).toBe(503); expect(st('progress').size).toBe(0) })
  it('une dos dispositivos y conserva la copia «main» de antes', async () => { await sync(req(st8('pc'))); const r = await (await sync(req(st8('movil')))).json(); expect(r.state.done).toEqual({ pc: 1, movil: 1 }); expect(r.ai).toBe(true); expect([...st('progress').keys()]).toEqual(['main']) })
  it('no pierde datos si otro dispositivo escribe a la vez', async () => { race = () => st('progress').set('main', { data: st8('otro').state, etag: 'z' }); const r = await (await sync(req(st8('mio')))).json(); expect(r.state.done).toEqual({ mio: 1, otro: 1 }) })
  it('rechaza basura y no pisa una copia dañada', async () => { expect((await sync(req('{'))).status).toBe(400); expect((await sync(req({ state: { v: 2 } }))).status).toBe(400); st('progress').set('main', { data: 'roto', etag: 'z' }); expect((await sync(req({ state: empty() }))).status).toBe(500); expect(st('progress').get('main')!.data).toBe('roto') })
})
describe('cuentas', () => {
  const A = { name: 'Ana', password: 'secreto-ana' }, B2 = { name: 'beto', password: 'secreto-beto' }
  it('cada persona ve solo su progreso', async () => {
    const a = await acc({ action: 'register', ...A }), b = await acc({ action: 'register', ...B2 }); expect(a.s).toBe(200)
    await sync(req(st8('de-ana'), { 'x-session': a.session })); await sync(req(st8('de-beto'), { 'x-session': b.session })); await sync(req(st8('del-dueño')))
    const ra = await (await sync(req({ state: empty() }, { 'x-session': a.session }))).json(); expect(ra.state.done).toEqual({ 'de-ana': 1 }); expect(ra.ai).toBe(false)
    const a2 = await acc({ action: 'login', name: ' ANA ', password: A.password }); expect(a2.id).toBe(a.id); expect((await (await sync(req({ state: empty() }, { 'x-session': a2.session }))).json()).state.done).toEqual({ 'de-ana': 1 })
    expect((await sync(req({ state: empty() }, { 'x-session': b.id + '.' + a.session.split('.')[1] }))).status).toBe(401); expect((await sync(req({ state: empty() }, { 'x-session': '../main.x' }))).status).toBe(401)
  })
  it('no guarda la contraseña ni la sesión en claro', async () => { const a = await acc({ action: 'register', ...A }); const raw = JSON.stringify([...st('accounts').values()]); expect(raw).not.toContain(A.password); expect(raw).not.toContain(a.session.split('.')[1]) })
  it('valida nombre, contraseña, duplicados y cupo', async () => { expect((await acc({ action: 'register', name: 'a b', password: '12345678' })).s).toBe(400); expect((await acc({ action: 'register', name: 'ana', password: '123' })).s).toBe(400); await acc({ action: 'register', ...A }); expect((await acc({ action: 'register', ...A, password: 'otra-distinta' })).s).toBe(409); process.env.MAX_USERS = '1'; expect((await acc({ action: 'register', ...B2 })).s).toBe(403); expect((await acc(null)).s).toBe(400); expect((await acc({ action: 'x' })).s).toBe(400) })
  it('bloquea tras muchos intentos', async () => { await acc({ action: 'register', ...A }); for (let i = 0; i < 8; i++) expect((await acc({ action: 'login', name: 'ana', password: 'incorrecta' })).s).toBe(401); expect((await acc({ action: 'login', ...A })).s).toBe(429); expect((await acc({ action: 'login', name: 'nadie', password: 'incorrecta' })).s).toBe(401) })
  it('salir invalida la sesión; borrar elimina todo', async () => { const a = await acc({ action: 'register', ...A }), h = { 'x-session': a.session }; await sync(req(st8('x'), h)); await acc({ action: 'logout' }, h); expect((await sync(req({ state: empty() }, h))).status).toBe(401); expect((await acc({ action: 'delete', name: 'ana', password: 'no-es-esta' })).s).toBe(401); expect((await acc({ action: 'delete', ...A })).s).toBe(200); expect(st('accounts').size + st('progress').size).toBe(0) })
  it('solo el dueño restablece contraseñas', async () => { const a = await acc({ action: 'register', ...A }), n = { action: 'reset', name: 'ana', password: 'nueva-clave' }; expect((await acc(n, { 'x-session': a.session })).s).toBe(401); expect((await acc(n, { 'x-app-key': encodeURIComponent(KEY) })).s).toBe(200); expect((await acc({ action: 'login', ...A })).s).toBe(401); expect((await acc({ action: 'login', name: 'ana', password: 'nueva-clave' })).s).toBe(200); expect((await sync(req({ state: empty() }, { 'x-session': a.session }))).status).toBe(401) })
  it('la IA es solo del dueño salvo que la abra', async () => { const a = await acc({ action: 'register', ...A }), t = { mode: 'talk', scene: 's', level: 'A1', turns: [{ role: 'user', content: 'hi' }] }; parse.mockResolvedValue({ stop_reason: 'end_turn', parsed_output: { reply: 'Hi?', correction: '', tip: '' } }); expect((await ai(req(t, { 'x-session': a.session }))).status).toBe(403); process.env.AI_FOR_ALL = '1'; expect((await ai(req(t, { 'x-session': a.session }))).status).toBe(200) })
})
describe('ia', () => {
  const talk = { mode: 'talk', scene: 's', level: 'A1', turns: [{ role: 'user', content: 'hi' }] }
  it('responde y valida', async () => { parse.mockResolvedValue({ stop_reason: 'end_turn', parsed_output: { reply: 'Hi?', correction: '', tip: '' } }); expect((await (await ai(req(talk))).json()).reply).toBe('Hi?'); expect((await ai(req({ ...talk, level: 'Z' }))).status).toBe(400); expect((await ai(req(talk, { 'x-app-key': 'no' }))).status).toBe(401) })
  it('rechazo del modelo y sin IA', async () => { parse.mockResolvedValue({ stop_reason: 'refusal', parsed_output: null }); expect((await ai(req(talk))).status).toBe(502); delete process.env.ANTHROPIC_API_KEY; expect((await ai(req(talk))).status).toBe(503) })
})

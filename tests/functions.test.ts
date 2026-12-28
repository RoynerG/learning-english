import { beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanAvatar } from '../src/lib/avatar'
import { empty } from '../src/lib/state'

type B = { data: unknown; etag: string }
const db = new Map<string, Map<string, B>>()
let race: (() => void) | null = null
const st = (n: string) => db.get(n) ?? db.set(n, new Map()).get(n)!
vi.mock('@netlify/blobs', () => ({ getStore: ({ name }: { name: string }) => ({
  getWithMetadata: async (k: string) => { const b = st(name).get(k); return b ? { ...structuredClone(b), metadata: {} } : null },
  setJSON: async (k: string, data: unknown, o?: { onlyIfMatch?: string; onlyIfNew?: boolean }) => { if (race) { const f = race; race = null; f() } const b = st(name).get(k); if (o && (o.onlyIfNew ? b : b?.etag !== o.onlyIfMatch)) return { modified: false }; st(name).set(k, { data: structuredClone(data), etag: 'e' + Math.random() }); return { modified: true } },
  delete: async (k: string) => { st(name).delete(k) }, list: async ({ prefix }: { prefix: string }) => ({ blobs: [...st(name).keys()].filter((k) => k.startsWith(prefix)).map((key) => ({ key })) }),
}) }))
const parse = vi.fn()
vi.mock('@anthropic-ai/sdk', async (orig) => { const m = await orig<typeof import('@anthropic-ai/sdk')>(); class Fake { messages = { parse } } return { ...m, default: Object.assign(Fake, { APIError: m.default.APIError, RateLimitError: m.default.RateLimitError, APIConnectionTimeoutError: m.default.APIConnectionTimeoutError }) } })
const { default: sync } = await import('../netlify/functions/sync')
const { default: ai } = await import('../netlify/functions/ai')
const { default: account } = await import('../netlify/functions/account')
const { default: friends } = await import('../netlify/functions/friends')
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
  it('cada persona cambia su contraseña y cierra las demás sesiones', async () => {
    const a = await acc({ action: 'register', ...A }), otra = await acc({ action: 'login', ...A }), h = { 'x-session': a.session }, c = (password: string, next: string, hh: Record<string, string> = h) => acc({ action: 'password', password, next }, hh)
    expect((await c('no-es-esta', 'nueva-clave')).s).toBe(403); expect((await c(A.password, 'corta')).s).toBe(400); expect((await c(A.password, 'nueva-clave', {})).s).toBe(401); expect((await c(KEY, 'nueva-clave', { 'x-app-key': encodeURIComponent(KEY) })).s).toBe(403)
    expect((await c(A.password, 'nueva-clave')).s).toBe(200); expect((await sync(req({ state: empty() }, h))).status).toBe(200); expect((await sync(req({ state: empty() }, { 'x-session': otra.session }))).status).toBe(401)
    expect((await acc({ action: 'login', ...A })).s).toBe(401); expect((await acc({ action: 'login', name: 'ana', password: 'nueva-clave' })).s).toBe(200)
    for (let i = 0; i < 8; i++) await c('no-es-esta', 'otra-clave-1'); expect((await c('nueva-clave', 'otra-clave-1')).s).toBe(429)
  })
  it('solo el dueño restablece contraseñas', async () => { const a = await acc({ action: 'register', ...A }), n = { action: 'reset', name: 'ana', password: 'nueva-clave' }; expect((await acc(n, { 'x-session': a.session })).s).toBe(401); expect((await acc(n, { 'x-app-key': encodeURIComponent(KEY) })).s).toBe(200); expect((await acc({ action: 'login', ...A })).s).toBe(401); expect((await acc({ action: 'login', name: 'ana', password: 'nueva-clave' })).s).toBe(200); expect((await sync(req({ state: empty() }, { 'x-session': a.session }))).status).toBe(401) })
  it('la IA es solo del dueño salvo que la abra', async () => { const a = await acc({ action: 'register', ...A }), t = { mode: 'talk', scene: 's', level: 'A1', turns: [{ role: 'user', content: 'hi' }] }; parse.mockResolvedValue({ stop_reason: 'end_turn', parsed_output: { reply: 'Hi?', correction: '', tip: '' } }); expect((await ai(req(t, { 'x-session': a.session }))).status).toBe(403); process.env.AI_FOR_ALL = '1'; expect((await ai(req(t, { 'x-session': a.session }))).status).toBe(200) })
})
describe('amigos', () => {
  const make = async (name: string) => { const a = await acc({ action: 'register', name, password: 'secreto-' + name }), h = { 'x-session': a.session as string }; return { id: a.id as string, h, f: async (b: unknown) => { const r = await friends(req(b, h)); return { s: r.status, ...(await r.json()) } } } }
  const names = (l: { name: string }[]) => l.map((x) => x.name)
  it('hace falta aceptar; antes solo se ve nombre y dibujo', async () => {
    const a = await make('ana'), b = await make('beto'); await sync(req(st8('x'), a.h))
    expect((await a.f({ action: 'request', name: 'nadie' })).s).toBe(404); expect((await a.f({ action: 'request', name: 'ANA' })).s).toBe(400)
    const r = await a.f({ action: 'request', name: 'Beto' }); expect(names(r.out)).toEqual(['beto']); expect(r.friends).toEqual([]); expect(Object.keys(r.out[0]).sort()).toEqual(['avatar', 'id', 'name'])
    expect((await a.f({ action: 'accept', id: b.id })).s).toBe(404); expect((await a.f({ action: 'list' })).friends).toEqual([])
    const l = await b.f({ action: 'list' }); expect(names(l.in)).toEqual(['ana']); expect(l.in[0].level).toBeUndefined()
    expect(names((await b.f({ action: 'accept', id: a.id })).friends)).toEqual(['ana']); const d = await a.f({ action: 'list' }); expect(names(d.friends)).toEqual(['beto']); expect(d.out).toEqual([])
    await a.f({ action: 'remove', id: b.id }); expect((await b.f({ action: 'list' })).friends).toEqual([])
  })
  it('dos solicitudes cruzadas son amistad; borrar la cuenta limpia todo', async () => {
    const a = await make('ana'), b = await make('beto'); await a.f({ action: 'request', name: 'beto' }); expect(names((await b.f({ action: 'request', name: 'ana' })).friends)).toEqual(['ana'])
    await acc({ action: 'delete', name: 'ana', password: 'secreto-ana' }); const l = await b.f({ action: 'list' }); expect([l.friends, l.in, l.out]).toEqual([[], [], []]); expect([...st('social').keys()].some((k) => k.includes(a.id))).toBe(false)
  })
  it('la tarjeta pública no filtra nada más y limpia el dibujo', async () => {
    const a = await make('ana'), s = empty(); s.units['a2-01'] = { best: 90, tries: 1, at: 1 }; s.done['secreto'] = 1; s.avatar = { ...cleanAvatar(null), hat: '<script>', skin: 'url(x)', at: 5 }
    await sync(req({ state: s }, a.h)); const { me } = await a.f({ action: 'list' }); expect(me).toMatchObject({ level: 'A2', lessons: 1 }); expect(me.avatar.hat).toBe('nada'); expect(JSON.stringify(me)).not.toMatch(/script|url|secreto/); expect(Object.keys(me).sort()).toEqual(['avatar', 'day', 'id', 'lessons', 'level', 'name', 'streak', 'week'])
  })
  it('exige sesión de usuario y datos válidos', async () => { expect((await friends(req({ action: 'list' }, {}))).status).toBe(401); expect((await friends(req({ action: 'list' }))).status).toBe(403); const a = await make('ana'); expect((await a.f({ action: 'accept', id: '../main' })).s).toBe(400); expect((await a.f(null)).s).toBe(400) })
})
describe('ia', () => {
  const talk = { mode: 'talk', scene: 's', level: 'A1', turns: [{ role: 'user', content: 'hi' }] }
  it('responde y valida', async () => { parse.mockResolvedValue({ stop_reason: 'end_turn', parsed_output: { reply: 'Hi?', correction: '', tip: '' } }); expect((await (await ai(req(talk))).json()).reply).toBe('Hi?'); expect((await ai(req({ ...talk, level: 'Z' }))).status).toBe(400); expect((await ai(req(talk, { 'x-app-key': 'no' }))).status).toBe(401) })
  it('rechazo del modelo y sin IA', async () => { parse.mockResolvedValue({ stop_reason: 'refusal', parsed_output: null }); expect((await ai(req(talk))).status).toBe(502); delete process.env.ANTHROPIC_API_KEY; expect((await ai(req(talk))).status).toBe(503) })
})

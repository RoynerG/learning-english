import { describe, expect, it, vi } from 'vitest'
import { ITEMS, cleanAvatar, itemKey, newAvatar } from '../src/lib/avatar'
import { START_COINS, coins, earned, owns, spent } from '../src/lib/coins'
import { UNITS } from '../src/lib/content'
import { dayTotals, empty, merge, type State } from '../src/lib/state'
import { levelExam, skillExam } from '../src/lib/exercises'
import { SKILLS, type Level } from '../src/lib/types'

const mem = new Map<string, string>()
vi.stubGlobal('localStorage', { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v), removeItem: (k: string) => void mem.delete(k) })
vi.stubGlobal('window', { addEventListener() {} })
const { addAttempt, getState, currentLevel, examOpen, examUnits, levelOpen, nextUnit, openLevels, pendingExam, unitOpen } = await import('../src/lib/store')
const { counting } = await import('../src/lib/study')

const at = (level: Level, upTo = 0): State => { const s = empty(); s.settings.level = level; UNITS.filter((u) => u.level === level).slice(0, upTo).forEach((u) => { s.units[u.id] = { best: 80, tries: 1, at: 1 } }); return s }
const A1 = UNITS.filter((u) => u.level === 'A1'), A2 = UNITS.filter((u) => u.level === 'A2')
describe('candados', () => {
  it('las lecciones se abren de una en una', () => { const s = at('A1', 1); expect(A1.map((u) => unitOpen(s, u.id)).filter(Boolean)).toHaveLength(2); s.units[A1[1].id] = { best: 60, tries: 1, at: 1 }; expect(unitOpen(s, A1[2].id)).toBe(false); expect(unitOpen(s, 'no-existe')).toBe(false) })
  it('A2 pide las lecciones y el examen de A1', () => {
    const s = at('A1', A1.length); expect(openLevels(s)).toEqual(['A1']); expect(pendingExam(s)).toBe('A1'); expect(nextUnit(s)).toBeUndefined(); expect(currentLevel(s)).toBe('A1')
    s.done['examen-A1'] = 1; expect(openLevels(s)).toEqual(['A1', 'A2']); expect(nextUnit(s)!.id).toBe(A2[0].id); expect(unitOpen(s, A2[1].id)).toBe(false); s.done['examen-B1'] = 1; expect(levelOpen(s, 'B2')).toBe(false)
  })
  it('aprobar el examen de verdad abre el nivel; suspender no', () => { const x = levelExam('A1'), a = { kind: x.kind, ref: x.id, title: x.title, score: 60, sk: {}, passed: false }; addAttempt(a); expect(levelOpen(getState(), 'A2')).toBe(false); addAttempt({ ...a, score: 80, passed: true }); expect(levelOpen(getState(), 'A2')).toBe(true) })
  it('quien ya avanzó en un nivel no lo pierde', () => { const s = at('A1', A1.length); s.units[A2[0].id] = { best: 80, tries: 1, at: 1 }; expect(levelOpen(s, 'A2')).toBe(true); expect(nextUnit(s)!.id).toBe(A2[1].id) })
  it('el examen pide todas las lecciones del nivel', () => { expect(examOpen(at('A1'), 'A1')).toBe(false); expect(examOpen(at('A1', A1.length - 1), 'A1')).toBe(false); expect(examOpen(at('A1', A1.length), 'A1')).toBe(true); expect(examOpen(at('B1'), 'A2')).toBe(true); expect(examOpen(at('B1'), 'B1')).toBe(false); expect(examOpen(at('B1'), 'B2')).toBe(false) })
  it('las pruebas cortas solo preguntan lo aprendido', () => { const s = at('A1', 3), ids = examUnits(s, 'A1'); expect(ids).toHaveLength(3); for (const k of SKILLS) { const x = skillExam(k, 'A1', ids).items; expect(x.length, k).toBeGreaterThanOrEqual(5); if (k !== 'reading' && k !== 'listening') for (const e of x) expect(ids).toContain(e.ref) } })
  it('la prueba de nivel abre lo anterior y no lo siguiente', () => { const s = at('B1'); expect(openLevels(s)).toEqual(['A1', 'A2', 'B1']); expect(unitOpen(s, A2[5].id)).toBe(true) })
  it('la siguiente lección siempre está abierta, de principio a fin', () => { for (const l of ['A1', 'B1', 'C2'] as Level[]) { const s = at(l); for (let n = 0; n < 400; n++) { const u = nextUnit(s), x = pendingExam(s); if (!u && x) { expect(examOpen(s, x)).toBe(true); s.done['examen-' + x] = 1; continue } if (!u) break; expect(unitOpen(s, u.id), u.id).toBe(true); expect(levelOpen(s, currentLevel(s))).toBe(true); s.units[u.id] = { best: 70, tries: 1, at: 1 } } expect(UNITS.every((u) => s.units[u.id])).toBe(true); expect(openLevels(s)).toHaveLength(6) } })
})
describe('reloj de estudio', () => {
  it('solo cuenta con una actividad abierta y en uso', () => { const x = { open: true, hidden: false, last: 0, speaking: false, video: false }; expect(counting(60_000, x)).toBe(true); expect(counting(60_000, { ...x, open: false })).toBe(false); expect(counting(60_000, { ...x, open: false, speaking: true })).toBe(false); expect(counting(60_000, { ...x, hidden: true })).toBe(false); expect(counting(120_000, x)).toBe(false); expect(counting(120_000, { ...x, video: true })).toBe(true); expect(counting(700_000, { ...x, video: true })).toBe(false) })
  it('descarta los minutos de menú anteriores al cambio', () => { const s = empty(); s.days = { '2026-12-28': { a: { xp: 0, min: 8, sk: {} }, b: { xp: 5, min: 3, sk: {} } }, '2026-12-29': { a: { xp: 0, min: 4, sk: {} } } }; expect(dayTotals(s, '2026-12-28').min).toBe(3); expect(dayTotals(s, '2026-12-29').min).toBe(4) })
})
describe('monedas y ropa', () => {
  it('suben al aprobar y bajan al comprar, sin duplicarse al unir', () => {
    const s = at('A1', 2); expect(earned(s)).toBe(START_COINS + 40); s.done['vuelta-' + A1[0].id] = 3; expect(earned(s)).toBe(START_COINS + 80); s.done['examen-A1'] = 1; expect(earned(s)).toBe(START_COINS + 280)
    const cap = ITEMS.find((i) => i.id === 'gorra')!; expect(owns(s, itemKey(cap))).toBe(false); s.done[itemKey(cap)] = 1; expect(spent(s)).toBe(cap.price); expect(coins(merge(s, structuredClone(s)))).toBe(coins(s)); expect(coins(s)).toBe(START_COINS + 280 - cap.price)
  })
  it('separar los accesorios no pierde lo puesto ni lo comprado', () => {
    const old = (extra: string) => cleanAvatar({ ...newAvatar(), neck: undefined, hand: undefined, back: undefined, extra })
    expect(old('bufanda')).toMatchObject({ neck: 'bufanda', hand: 'nada', back: 'nada' }); expect(old('guitarra')).toMatchObject({ neck: 'nada', hand: 'guitarra', back: 'nada' }); expect(old('angel').back).toBe('angel'); expect(cleanAvatar({ ...newAvatar(), back: 'angel', hand: 'guitarra', neck: 'medalla' })).toMatchObject({ back: 'angel', hand: 'guitarra', neck: 'medalla' })
    expect(itemKey(ITEMS.find((i) => i.id === 'angel')!)).toBe('item-extra-angel'); const s = at('A1'); s.done['item-extra-guitarra'] = 1; expect(owns(s, itemKey(ITEMS.find((i) => i.id === 'guitarra')!))).toBe(true)
  })
  it('catálogo válido y gana el dibujo más nuevo', () => {
    expect(new Set(ITEMS.map(itemKey)).size).toBe(ITEMS.length); expect(ITEMS.every((i) => i.name && Number.isInteger(i.price) && i.price >= 0)).toBe(true); expect(cleanAvatar({ ...newAvatar(), hat: 'corona' }).hat).toBe('corona')
    const a = empty(), b = empty(); a.avatar = { ...newAvatar(), at: 9, hair: 'afro' }; b.avatar = { ...newAvatar(), at: 3 }; expect(merge(a, b).avatar!.hair).toBe('afro'); expect(merge(b, a).avatar!.hair).toBe('afro'); expect('avatar' in merge(empty(), empty())).toBe(false)
  })
})

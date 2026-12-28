import { describe, expect, it, vi } from 'vitest'
import { ITEMS, cleanAvatar, itemKey, newAvatar } from '../src/lib/avatar'
import { START_COINS, coins, earned, owns, spent } from '../src/lib/coins'
import { UNITS } from '../src/lib/content'
import { empty, merge, type State } from '../src/lib/state'
import { skillExam } from '../src/lib/exercises'
import { SKILLS, type Level } from '../src/lib/types'

const mem = new Map<string, string>()
vi.stubGlobal('localStorage', { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v), removeItem: (k: string) => void mem.delete(k) })
vi.stubGlobal('window', { addEventListener() {} })
const { currentLevel, examOpen, examUnits, levelOpen, nextUnit, openLevels, unitOpen } = await import('../src/lib/store')

const at = (level: Level, upTo = 0): State => { const s = empty(); s.settings.level = level; UNITS.filter((u) => u.level === level).slice(0, upTo).forEach((u) => { s.units[u.id] = { best: 80, tries: 1, at: 1 } }); return s }
const A1 = UNITS.filter((u) => u.level === 'A1'), A2 = UNITS.filter((u) => u.level === 'A2')
describe('candados', () => {
  it('las lecciones se abren de una en una', () => { const s = at('A1', 1); expect(A1.map((u) => unitOpen(s, u.id)).filter(Boolean)).toHaveLength(2); s.units[A1[1].id] = { best: 60, tries: 1, at: 1 }; expect(unitOpen(s, A1[2].id)).toBe(false); expect(unitOpen(s, 'no-existe')).toBe(false) })
  it('A2 se abre al terminar A1 o al aprobar su examen', () => {
    expect(openLevels(at('A1', A1.length - 1))).toEqual(['A1']); const s = at('A1', A1.length); expect(openLevels(s)).toEqual(['A1', 'A2']); expect(unitOpen(s, A2[0].id)).toBe(true); expect(unitOpen(s, A2[1].id)).toBe(false)
    const e = at('A1'); e.done['examen-A1'] = 1; expect(openLevels(e)).toEqual(['A1', 'A2']); expect(unitOpen(e, A1[9].id)).toBe(true); e.done['examen-B1'] = 1; expect(levelOpen(e, 'B2')).toBe(false)
  })
  it('el examen pide todas las lecciones del nivel', () => { expect(examOpen(at('A1'), 'A1')).toBe(false); expect(examOpen(at('A1', A1.length - 1), 'A1')).toBe(false); expect(examOpen(at('A1', A1.length), 'A1')).toBe(true); expect(examOpen(at('B1'), 'A2')).toBe(true); expect(examOpen(at('B1'), 'B1')).toBe(false); expect(examOpen(at('B1'), 'B2')).toBe(false) })
  it('las pruebas cortas solo preguntan lo aprendido', () => { const s = at('A1', 3), ids = examUnits(s, 'A1'); expect(ids).toHaveLength(3); for (const k of SKILLS) { const x = skillExam(k, 'A1', ids).items; expect(x.length, k).toBeGreaterThanOrEqual(5); if (k !== 'reading' && k !== 'listening') for (const e of x) expect(ids).toContain(e.ref) } })
  it('la prueba de nivel abre lo anterior y no lo siguiente', () => { const s = at('B1'); expect(openLevels(s)).toEqual(['A1', 'A2', 'B1']); expect(unitOpen(s, A2[5].id)).toBe(true) })
  it('la siguiente lección siempre está abierta, de principio a fin', () => { for (const l of ['A1', 'B1', 'C2'] as Level[]) { const s = at(l); for (let u = nextUnit(s); u; u = nextUnit(s)) { expect(unitOpen(s, u.id), u.id).toBe(true); expect(levelOpen(s, currentLevel(s))).toBe(true); s.units[u.id] = { best: 70, tries: 1, at: 1 } } expect(openLevels(s)).toHaveLength(6) } })
})
describe('monedas y ropa', () => {
  it('suben al aprobar y bajan al comprar, sin duplicarse al unir', () => {
    const s = at('A1', 2); expect(earned(s)).toBe(START_COINS + 40); s.done['vuelta-' + A1[0].id] = 3; expect(earned(s)).toBe(START_COINS + 80); s.done['examen-A1'] = 1; expect(earned(s)).toBe(START_COINS + 280)
    const cap = ITEMS.find((i) => i.id === 'gorra')!; expect(owns(s, itemKey(cap))).toBe(false); s.done[itemKey(cap)] = 1; expect(spent(s)).toBe(cap.price); expect(coins(merge(s, structuredClone(s)))).toBe(coins(s)); expect(coins(s)).toBe(START_COINS + 280 - cap.price)
  })
  it('catálogo válido y gana el dibujo más nuevo', () => {
    expect(new Set(ITEMS.map(itemKey)).size).toBe(ITEMS.length); expect(ITEMS.every((i) => i.name && Number.isInteger(i.price) && i.price >= 0)).toBe(true); expect(cleanAvatar({ ...newAvatar(), hat: 'corona' }).hat).toBe('corona')
    const a = empty(), b = empty(); a.avatar = { ...newAvatar(), at: 9, hair: 'afro' }; b.avatar = { ...newAvatar(), at: 3 }; expect(merge(a, b).avatar!.hair).toBe('afro'); expect(merge(b, a).avatar!.hair).toBe('afro'); expect('avatar' in merge(empty(), empty())).toBe(false)
  })
})

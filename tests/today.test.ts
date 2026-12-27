import { expect, it, vi } from 'vitest'
vi.hoisted(() => { const m = new Map<string, string>(); Object.assign(globalThis, { localStorage: { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => m.set(k, v) }, window: { addEventListener() {} } }) })
const { fit } = await import('../src/lib/today')
const ALL = ([['cards', 10], ['lesson', 20], ['review', 12], ['gym', 8], ['pron', 8], ['listen', 8], ['read', 10], ['song', 6]] as const).map(([id, min]) => ({ id: id as string, min: min as number, e: '', name: '', sub: '', href: '', done: false }))
const at = (d: number) => [...ALL, { ...ALL[0], id: d % 2 ? 'talk' : 'write', min: d % 2 ? 10 : 15 }]
it('la clase cabe en los minutos elegidos y rota por todas las habilidades', () => {
  for (const m of [15, 30, 45, 60, 75]) {
    const seen = new Set<string>()
    for (let d = 0; d < 42; d++) { const x = fit(at(d), m, d), t = x.reduce((n, s) => n + s.min, 0); expect(t, `${m} min, día ${d}`).toBeLessThanOrEqual(Math.max(m + 3, 20)); expect(t).toBeGreaterThanOrEqual(Math.min(10, m)); x.forEach((s) => seen.add(s.id)); if (m >= 45) expect(x.some((s) => ['pron', 'talk'].includes(s.id)) || d % 3 === 2, `${m}/${d}`).toBe(true) }
    if (m >= 45) expect(seen.size, String(m)).toBe(10)
  }
  expect(fit(at(1), 90, 1)).toHaveLength(9)
})

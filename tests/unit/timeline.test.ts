import { describe, expect, it } from 'vitest'
import type { Exhibit } from '@/lib/museum/catalogue'
import { layoutTimeline } from '@/lib/museum/timeline'

const ex = (year: number) => ({ slug: `x-${year}`, year }) as Exhibit
const group = (year: number) => ({ year, exhibits: [ex(year)] })

describe('layoutTimeline', () => {
  it('inserts the today marker after 2026, in order', () => {
    const { entries } = layoutTimeline([group(2034), group(2012), group(2026)])
    expect(entries.map((e) => (e.type === 'today' ? 'today' : e.year))).toEqual([2012, 2026, 'today', 2034])
  })

  it('puts the marker last when there is no future year', () => {
    const { entries } = layoutTimeline([group(2012)])
    expect(entries.at(-1)?.type).toBe('today')
  })

  it('uses one column per year plus one for the marker, true to scale', () => {
    const { entries, columns, from, to } = layoutTimeline([group(2006), group(2027), group(2046)])
    expect([from, to, columns]).toEqual([2006, 2046, 42])
    const col = Object.fromEntries(entries.map((e) => [e.type === 'today' ? 'today' : e.year, e.column]))
    expect(col).toEqual({ 2006: 1, today: 22, 2027: 23, 2046: 42 })
  })

  it('stretches the axis for out-of-range anomalies', () => {
    const { to, columns } = layoutTimeline([group(2051)])
    expect(to).toBe(2051)
    expect(columns).toBe(2051 - 2006 + 2)
  })
})

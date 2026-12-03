import { describe, expect, it } from 'vitest'
import { getTours } from '@/lib/museum/catalogue'
import { parseProgress, recordStep, resumable } from '@/lib/museum/tourProgress'
import { allTourSteps, getTourStep } from '@/lib/museum/tours'

describe('tour content', () => {
  it('has the 3 required tours', () => {
    expect(getTours().map((t) => t.id).sort()).toEqual(['express', 'hasards-heureux', 'heros-anonymes'])
  })

  it('resolves every step, with prev/next links at the right ends', () => {
    for (const { tour, step } of allTourSteps()) {
      const view = getTourStep(tour, Number(step))
      expect(view).toBeDefined()
      expect(Boolean(view!.prevHref)).toBe(view!.step > 1)
      expect(Boolean(view!.nextHref)).toBe(view!.step < view!.total)
    }
  })

  it('rejects unknown tours and out-of-range steps', () => {
    expect(getTourStep('nope', 1)).toBeUndefined()
    expect(getTourStep('express', 0)).toBeUndefined()
    expect(getTourStep('express', 99)).toBeUndefined()
    expect(getTourStep('express', 1.5)).toBeUndefined()
  })
})

describe('tour progress', () => {
  it('keeps the furthest step and marks done at the last step', () => {
    let p = recordStep({}, 'express', 2, 3, 1)
    p = recordStep(p, 'express', 1, 3, 2)
    expect(p.express).toMatchObject({ step: 2, done: false })
    p = recordStep(p, 'express', 3, 3, 3)
    expect(p.express).toMatchObject({ step: 3, done: true })
  })

  it('offers the most recent unfinished tour', () => {
    let p = recordStep({}, 'express', 1, 3, 10)
    p = recordStep(p, 'heros-anonymes', 2, 3, 20)
    p = recordStep(p, 'hasards-heureux', 2, 2, 30)
    expect(resumable(p)).toEqual({ tour: 'heros-anonymes', step: 2, total: 3 })
  })

  it('drops malformed stored data', () => {
    expect(parseProgress('x')).toEqual({})
    expect(parseProgress({ a: { step: 5, total: 3 }, b: { step: 1, total: 2, at: 4 } })).toEqual({
      b: { step: 1, total: 2, done: false, at: 4 },
    })
  })
})

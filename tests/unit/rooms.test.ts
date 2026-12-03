import { describe, expect, it } from 'vitest'
import { getExhibits, getRoomCounts, getRooms } from '@/lib/museum/catalogue'

describe('rooms and floor plan', () => {
  it('counts exhibits per room, including empty rooms', () => {
    const counts = getRoomCounts()
    expect(Object.keys(counts).sort()).toEqual(getRooms().map((r) => r.id).sort())
    const total = Object.values(counts).reduce((a, b) => a + b, 0)
    expect(total).toBe(getExhibits().length)
  })

  it('keeps every room inside the 600 × 400 plan without overlaps', () => {
    const rects = getRooms().map((r) => r.floorPlan)
    for (const { x, y, w, h } of rects) {
      expect(x).toBeGreaterThanOrEqual(0)
      expect(y).toBeGreaterThanOrEqual(0)
      expect(x + w).toBeLessThanOrEqual(600)
      expect(y + h).toBeLessThanOrEqual(400)
    }
    for (let i = 0; i < rects.length; i++) {
      for (let j = i + 1; j < rects.length; j++) {
        const a = rects[i]
        const b = rects[j]
        const overlap = a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h
        expect(overlap, `rooms ${i} and ${j} overlap`).toBe(false)
      }
    }
  })
})

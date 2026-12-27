import { describe, expect, it } from 'vitest'
import { banks, exposureMs, flybyPeriod, meteoroidAt, openingTime, reflectedPoint, reflectionAt } from './solar-reflection'

describe('one sunlit meteoroid reflected in the array', () => {
  it('travels equal world distances in equal times while approaching the observer', () => {
    const step = 250
    for (let t = 0; t < flybyPeriod; t += step) {
      const a = meteoroidAt(t), b = meteoroidAt(t + step), c = meteoroidAt(t + 2 * step)
      for (const axis of ['x', 'y', 'z'] as const) expect(b[axis] - a[axis]).toBeCloseTo(c[axis] - b[axis], 12)
      expect(b.z).toBeLessThan(a.z)
    }
  })
  it('keeps each projected path straight and bases the tail on earlier positions in that same mirror', () => {
    for (const bank of banks) {
      const angle = reflectionAt(0, bank).angle
      for (let t = 0; t <= flybyPeriod; t += 150) {
        const { head, tail, length, angle: bearing } = reflectionAt(t, bank)
        const next = reflectionAt(t + 100, bank)
        expect(tail).toEqual(reflectedPoint(t - exposureMs, bank))
        expect(bearing).toBeCloseTo(angle, 10)
        expect(head.x).toBeGreaterThan(tail.x)
        expect(next.head.scale).toBeGreaterThan(head.scale)
        expect(next.length).toBeGreaterThan(length)
        const mid = reflectedPoint(t + 50, bank)
        expect(Math.hypot(mid.x - (head.x + next.head.x) / 2, mid.y - (head.y + next.head.y) / 2)).toBeLessThan(.12)
      }
    }
  })
  it('places the glints in separate panes at the same instant and clears the glass before repeating', () => {
    const main = reflectionAt(openingTime, 'near'), upper = reflectionAt(openingTime, 'upper')
    expect(main.head.x).toBeGreaterThan(1630)
    expect(main.head.x).toBeLessThan(1700)
    expect(upper.head.x).toBeGreaterThan(1320)
    expect(upper.head.x).toBeLessThan(1460)
    expect(upper.head.y).toBeLessThan(main.head.y - 40)
    expect(main.length).toBeGreaterThan(225)
    for (const [bank, lastEdge] of [['near', 1815], ['upper', 1517], ['far', 1245]] as const) {
      expect(reflectionAt(flybyPeriod, bank).tail.x).toBeGreaterThan(lastEdge + 25)
    }
  })
})

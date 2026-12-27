import { describe, expect, it } from 'vitest'
import { advanceSpring } from './damped-spring'

describe('damped spring', () => {
  it('produces the same pose and velocity at different frame rates', () => {
    const simulate = (fps: number) => {
      const axis = { position: 0, velocity: -1 }
      for (let frame = 0; frame < fps; frame++) advanceSpring(axis, 1, 1 / fps, 12, .62)
      return axis
    }
    const reference = simulate(30)
    for (const fps of [60, 120]) {
      expect(simulate(fps).position).toBeCloseTo(reference.position, 10)
      expect(simulate(fps).velocity).toBeCloseTo(reference.velocity, 10)
    }
  })

  it('keeps momentum through a direction change and settles at the new target', () => {
    const axis = { position: 0, velocity: 0 }
    advanceSpring(axis, 1, .15, 12, .62)
    const before = axis.position
    advanceSpring(axis, -1, .005, 12, .62)
    expect(axis.position).toBeGreaterThan(before)
    advanceSpring(axis, -1, .37, 12, .62)
    expect(axis.position).toBeLessThan(-1)
    advanceSpring(axis, -1, 1.2, 12, .62)
    expect(axis.position).toBeCloseTo(-1, 4)
    expect(axis.velocity).toBeCloseTo(0, 3)
  })
})

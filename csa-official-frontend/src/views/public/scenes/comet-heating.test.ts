import { describe, expect, it } from 'vitest'
import { cometPosition, createTrail, flightPath, flights, rimReflection } from './comet-trail'

describe('meteor heating', () => {
  it.each([1530, 1690, 1920])('ignites at the first rim and follows the accelerating rock to x=%i', right => {
    for (const flight of flights) {
      const track = flightPath(476, right, 0, 600, flight)
      const samples = createTrail(track)
      expect(samples[0].heat).toBe(0)
      expect(samples.at(-1)!.speed).toBeGreaterThan(samples[0].speed * 1.5)
      for (const gate of [496, 575, 699, 911, 1198]) {
        const p = samples.find(point => point.x >= gate)!
        expect(p.heat).toBeGreaterThan(.6)
        expect(p.flare).toBeGreaterThan(.5)
        expect(p.x).toBeCloseTo(cometPosition(p.time, track).x)
        expect(p.y).toBeCloseTo(cometPosition(p.time, track).y)
        const next = cometPosition(p.time + 1, track)
        expect(p.speed).toBeCloseTo(next.x - p.x, 3)
      }
    }
  })

  it('leaves the reflection on the rim, with a brief afterglow as the rock advances', () => {
    const peak = rimReflection(1198)
    const approach = rimReflection(1178)
    const departure = rimReflection(1218)
    expect(departure.x).toBe(peak.x)
    expect(departure.y).toBe(peak.y)
    expect(departure.intensity).toBeGreaterThan(approach.intensity)
    expect(departure.intensity).toBeLessThan(peak.intensity)
    expect(rimReflection(1320).intensity).toBe(0)
  })
})

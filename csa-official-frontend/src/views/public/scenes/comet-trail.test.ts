import { describe, expect, it } from 'vitest'
import { cometPosition, coolingDuration, createTrail, cycleDuration, flightPath, flights } from './comet-trail'

describe('competition meteor shower', () => {
  it('separates two solo flights and gives the trio a shared flight window', () => {
    const [first, second, ...trio] = flights
    expect(trio).toHaveLength(3)
    expect(second.delay - (first.delay + first.duration)).toBeGreaterThan(coolingDuration)
    expect(trio[0].delay - (second.delay + second.duration)).toBeGreaterThan(coolingDuration)
    const arrivals = trio.map(flight => flight.delay + flight.duration)
    expect(Math.min(...arrivals) - Math.max(...trio.map(flight => flight.delay))).toBeGreaterThan(1400)
    expect(cycleDuration - Math.max(...arrivals) - coolingDuration).toBeGreaterThan(1500)
  })

  it.each([[476,1920,82,461],[950,1570,12,412],[476,1920,160,330]])('carries all five full silhouettes across the visible edge %i–%i', (start,right,top,height) => {
    const exits: number[] = []
    for (const flight of flights) {
      const track = flightPath(start,right,top,height,flight)
      const crossing = flight.duration * (Math.sqrt(.77 ** 2 + .92 * (right - start) / (track.finish - start)) - .77) / .46
      const edge = cometPosition(crossing,track), before = cometPosition(crossing - 16,track)
      expect(edge.x).toBeCloseTo(right)
      expect(edge.y).toBeCloseTo(top + height * flight.exitLevel)
      expect(edge.heat).toBe(1)
      expect(edge.scale).toBeGreaterThanOrEqual(before.scale)
      const last = cometPosition(flight.duration - 1,track)
      expect(last.x - 52 * last.scale).toBeGreaterThan(right)
      expect(last.heat).toBe(1)
      expect(cometPosition(flight.duration,track).heat).toBe(0)
      expect(createTrail(track).some(p => p.time > crossing && p.heat === 1)).toBe(true)
      exits.push(edge.y)
    }
    const [high, middle, low] = exits.slice(2)
    expect(middle - high).toBeGreaterThan(height * .1)
    expect(low - middle).toBeGreaterThan(height * .1)
  })
})

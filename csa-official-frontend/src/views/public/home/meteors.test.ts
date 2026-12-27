import { describe, expect, it } from 'vitest'
import { meteorsAt } from './meteors'

describe('homepage meteor showers', () => {
  const noon = 12 * 60

  it('starts during the first second and staggers seven desktop and four mobile passes', () => {
    expect(meteorsAt(0, 1440, 640, noon)).toHaveLength(0)
    expect(meteorsAt(.9, 1440, 640, noon)).toHaveLength(1)
    const moments = [.9, 3.5, 5.8, 6.3, 9, 11.2, 13.2]
    expect(moments.map(t => meteorsAt(t, 1440, 640, noon).length)).toEqual([1, 1, 1, 2, 1, 1, 1])
    expect(moments.map(t => meteorsAt(t, 390, 640, noon).length)).toEqual([1, 0, 1, 1, 1, 0, 1])
  })

  it('adds six desktop and three mobile trails per cycle at midnight', () => {
    const moments = [2.1, 4.5, 7.4, 9.85, 12.1, 13.9]
    const extraCounts = (width: number) => moments.map(t =>
      meteorsAt(t, width, 640, 0).length - meteorsAt(t, width, 640, noon).length)
    expect(extraCounts(1440)).toEqual([1, 1, 1, 1, 1, 1])
    expect(extraCounts(390)).toEqual([1, 0, 1, 0, 1, 0])
  })

  it('ramps the additional trails up and down at the edges of the night', () => {
    const opacity = (hour: number) => meteorsAt(2.1, 1440, 640, hour * 60)[0]?.opacity ?? 0
    expect([22, 22.5, 23, 0, 3, 3.5, 4].map(opacity)).toEqual([0, .5, 1, 1, 1, .5, 0])
  })

  it('moves the head ahead of its tail and shifts the track on the next pass', () => {
    const [start] = meteorsAt(.80, 390, 620, noon)
    const [later] = meteorsAt(1.1, 390, 620, noon)
    expect(later.x).toBeGreaterThan(start.x)
    expect(later.y).toBeGreaterThan(start.y)
    expect(later.tailX).toBeLessThan(later.x)
    expect(later.tailY).toBeLessThan(later.y)
    expect(meteorsAt(15.80, 390, 620, noon)[0].x).not.toBeCloseTo(start.x)
  })

  it('uses two sides of the sky and keeps a continuous tail behind the moving head', () => {
    const [first] = meteorsAt(.90, 1440, 640, noon)
    const [right] = meteorsAt(3.50, 1440, 640, noon)
    const [late] = meteorsAt(1.91, 1440, 640, noon)
    expect(first.x).toBeLessThan(1440 * .4)
    expect(right.x).toBeGreaterThan(1440 * .67)
    expect(Math.hypot(first.x - first.tailX, first.y - first.tailY)).toBeGreaterThan(100)
    expect(late.x).toBeGreaterThan(first.x)
    expect(late.opacity).toBeLessThan(.2)
    expect((late.y - late.tailY) / (late.x - late.tailX)).toBeCloseTo((first.y - first.tailY) / (first.x - first.tailX))
    expect(meteorsAt(2, 1440, 640, noon)).toHaveLength(0)
  })
})
